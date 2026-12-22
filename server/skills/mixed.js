// Mixed sets: something harder for people who've mastered a few skills
// (added 23 Dec). The rules are in mixedMath.js; marking and the 15-second
// grace at the end are the Sprint's.
const db = require("../db");
const { newSeed } = require("../lib/rng");
const { shuffle } = require("../lib/shuffle");
const { SKILLS, getSkill, generatorFor } = require("./registry");
const { MAX_LEVEL } = require("./levels");
const { pickItem } = require("./bank");
const { reservedItems } = require("./reserved");
const { materialize } = require("./daily");
const points = require("./points");
const S = require("./sprintMath");
const M = require("./mixedMath");

// one names a trick instead of answering, the other hides its set after 90
// seconds: neither works inside a set you can move around in
const NEVER = new Set(["qa-spot-trick", "dilr-set-select"]);

// The skills this person has at the top and can be asked about.
async function topSkills(userId) {
  const rows = await db.all(
    `SELECT skill_id, unlocked_level, mastered_at FROM user_skills
     WHERE user_id = $1 AND (unlocked_level >= ${MAX_LEVEL} OR mastered_at IS NOT NULL)`,
    [userId]
  );
  const by = new Map(rows.map((r) => [r.skill_id, r]));
  return SKILLS.filter((s) => {
    const r = by.get(s.id);
    if (!r || NEVER.has(s.id)) return false;
    return s.kind === "levelled" ? r.unlocked_level >= MAX_LEVEL && !!generatorFor(s.id) : !!r.mastered_at;
  });
}

async function compose(userId, skills) {
  const owner = { kind: "user", userId };
  const reserved = await reservedItems();
  // bank questions from recent sets don't come straight back
  const recent = await db.all("SELECT items_json FROM mixed_sets WHERE user_id = $1 ORDER BY id DESC LIMIT 5", [userId]);
  const taken = [];
  const old = recent.flatMap((r) => r.items_json).map((i) => i.itemId).filter(Boolean);
  const items = [];
  // when a skill has nothing left outside the recent sets, pickItem starts
  // over from all of it, which could repeat a question within this set
  const pick = async (id, tag) => {
    const row = await pickItem(db, id, owner, [...taken, ...old].slice(0, 50), tag, reserved);
    return row && taken.includes(row.id) ? pickItem(db, id, owner, taken, tag, reserved) : row;
  };
  for (const skill of shuffle(M.choose(shuffle([...skills])))) {
    const ref = { section: skill.section, skillId: skill.id };
    if (skill.kind === "levelled") {
      ref.level = MAX_LEVEL;
      const row = skill.written ? await pick(skill.id, `L${MAX_LEVEL}`) : null;
      if (row) ref.itemId = row.id;
      else ref.seed = newSeed();
    } else {
      const row = await pick(skill.id, null);
      if (!row) continue;
      ref.itemId = row.id;
    }
    if (ref.itemId) taken.push(ref.itemId);
    items.push(ref);
  }
  return items;
}

const cache = new Map();
async function itemsFor(set) {
  if (cache.has(set.id)) return cache.get(set.id);
  const out = [];
  for (const [i, ref] of set.items_json.entries()) {
    const it = await materialize(ref);
    const skill = getSkill(ref.skillId);
    // a question that has gone since keeps its place, so saved answers
    // still line up; it can only be left blank
    out.push({ ...(it || { format: "mcq", prompt: { text: "This question has been removed. Skip it.", options: [] }, answer: { index: -1 }, par: 0 }), i, section: ref.section, skillId: ref.skillId, name: skill?.name || ref.skillId });
  }
  if (cache.size > 200) cache.clear();
  cache.set(set.id, out);
  return out;
}

const byId = (id, userId) => db.get("SELECT * FROM mixed_sets WHERE id = $1 AND user_id = $2", [id, userId]);
const latestOpen = (userId) => db.get("SELECT * FROM mixed_sets WHERE user_id = $1 AND submitted_at IS NULL", [userId]);

// Marks a set and closes it. Only the first caller's marks count, so handing
// in twice (or as the clock runs out) can't pay twice.
async function close(set, at = new Date()) {
  const items = await itemsFor(set);
  // the latest saved answers, not the ones read when the request came in
  const row = await db.get("SELECT answers_json FROM mixed_sets WHERE id = $1", [set.id]);
  const r = S.score(items, row.answers_json || {});
  const done = new Date(Math.min(new Date(at).getTime(), new Date(set.deadline_at).getTime()));
  const passed = r.correct >= M.NEED;
  const upd = await db.get(
    `UPDATE mixed_sets SET submitted_at = $2, correct = $3, wrong = $4, skipped = $5, time_ms = $6, marks_json = $7, passed = $8
     WHERE id = $1 AND submitted_at IS NULL RETURNING *`,
    [set.id, done, r.correct, r.wrong, r.skipped, Math.max(0, done - new Date(set.started_at)), JSON.stringify(r.per), passed]
  );
  if (upd && passed) {
    const owner = { kind: "user", userId: set.user_id };
    const ref = `step:${set.step}`;
    const had = await db.get("SELECT 1 AS ok FROM points_ledger WHERE user_id = $1 AND reason = 'mixed' AND ref = $2", [set.user_id, ref]);
    if (!had) await points.add(owner, M.STEP_POINTS, "mixed", ref);
  }
  return upd || byId(set.id, set.user_id);
}

// The set that's running, if there is one. One whose time ran out while
// nobody was looking is closed here.
async function running(userId) {
  const set = await latestOpen(userId);
  if (!set) return null;
  if (Date.now() > new Date(set.deadline_at).getTime() + S.GRACE_MS) {
    await close(set, set.deadline_at);
    return null;
  }
  return set;
}

// The highest step open: one past the highest cleared.
async function openStep(userId) {
  const r = await db.get("SELECT COALESCE(MAX(step), 0) AS n FROM mixed_sets WHERE user_id = $1 AND passed", [userId]);
  return { cleared: r.n, open: Math.min(M.STEPS, r.n + 1) };
}

async function start(userId, step) {
  const now = await running(userId);
  if (now) return { set: now };
  const skills = await topSkills(userId);
  if (skills.length < M.MIN_SKILLS) return { error: `Mixed sets open once you've mastered ${M.MIN_SKILLS} skills` };
  const { open } = await openStep(userId);
  const at = Math.min(Math.max(1, step || open), open);
  const items = await compose(userId, skills);
  if (items.length < M.NEED) return { error: "There aren't any questions for this right now" };
  const pars = [];
  for (const ref of items) pars.push((await materialize(ref))?.par || 0);
  const sec = M.clockSec(pars, at);
  await db.run(
    `INSERT INTO mixed_sets (user_id, step, items_json, started_at, deadline_at)
     VALUES ($1, $2, $3, NOW(), NOW() + ($4 || ' seconds')::interval) ON CONFLICT DO NOTHING`,
    [userId, at, JSON.stringify(items), String(sec)]
  );
  return { set: await latestOpen(userId) };
}

module.exports = { topSkills, itemsFor, byId, close, running, openStep, start };
