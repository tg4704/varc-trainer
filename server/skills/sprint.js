// The Weekly Sprint (MVP_PLAN.md §3.12, §7): the same 12 questions for
// everyone, every Sunday. The set is made the first time anyone asks on
// the day and frozen in `sprints`. The rules (window, marking, ranking,
// points) are in sprintMath.js.
//
// The 12 places, in order:
//   QA    2 Mental Gym at level 4 or 5, 2 shortcut questions
//   DILR  2 small puzzles, 1 Venn or min-max, 1 DI calculation
//   VARC  main point, inference, jumble, near-synonym
// Bank questions are hard ones where there are any, and never one that
// has been in a daily or an earlier Sprint (the daily skips Sprint
// questions too, in daily.js). A place whose skills have nothing to play
// takes another skill from the same section.
const db = require("../db");
const { makeRng } = require("../lib/rng");
const { SKILLS, getSkill, generatorFor, isRapid } = require("./registry");
const { materialize, hash } = require("./daily");
const { istToday, addDays, toDate } = require("./streaks");
const S = require("./sprintMath");

const ids = (f) => SKILLS.filter(f).map((s) => s.id);
const MENTAL = ids((s) => s.section === "qa" && s.group === "Mental Gym");
const SHORTCUTS = ids((s) => s.section === "qa" && s.group === "Shortcuts" && s.id !== "qa-spot-trick");
const PUZZLES = ["dilr-translate", "dilr-anchor", "dilr-grid", "dilr-arrange", "dilr-cases", "dilr-certainty"];
const PLAN = [
  ["qa", MENTAL], ["qa", MENTAL], ["qa", SHORTCUTS], ["qa", SHORTCUTS],
  ["dilr", PUZZLES], ["dilr", PUZZLES], ["dilr", ["dilr-venn", "dilr-minmax"]], ["dilr", ["dilr-di-calc"]],
  ["varc", ["varc-main-point"]], ["varc", ["varc-inference"]], ["varc", ["varc-jumble"]], ["varc", ["varc-synonyms"]],
];
// never in a Sprint: one names a trick rather than answering, the other is
// 90 seconds of reading whole sets
const NEVER = new Set(["qa-spot-trick", "dilr-set-select"]);

const sprintLevels = (skill) => [4, 5].filter((l) => !isRapid(skill, l));

async function usedBankItems() {
  const rows = await db.all(
    `SELECT items_json FROM daily_challenges
     UNION ALL SELECT items_json FROM sprints`
  );
  const used = new Set();
  for (const r of rows) for (const it of r.items_json) if (it.itemId) used.add(it.itemId);
  return used;
}

async function bankPool() {
  const rows = await db.all("SELECT id, skill_id, difficulty FROM items WHERE is_active ORDER BY id");
  const by = new Map();
  for (const r of rows) {
    if (!by.has(r.skill_id)) by.set(r.skill_id, []);
    by.get(r.skill_id).push(r);
  }
  return by;
}

function playable(skill, pool) {
  if (!skill || NEVER.has(skill.id)) return false;
  if (skill.kind === "levelled") return !!generatorFor(skill.id) && sprintLevels(skill).length > 0;
  return pool.has(skill.id);
}

async function compose(date) {
  const pool = await bankPool();
  const used = await usedBankItems();
  const chosen = new Set();
  const items = [];
  PLAN.forEach(([section, wanted], i) => {
    const order = (list) =>
      list
        .map(getSkill)
        .filter((s) => playable(s, pool) && !chosen.has(s.id))
        .sort((a, b) => hash(`${date}:${i}:${a.id}`) - hash(`${date}:${i}:${b.id}`));
    let cands = order(wanted);
    if (!cands.length) cands = order(SKILLS.filter((s) => s.section === section).map((s) => s.id));
    if (!cands.length) cands = order(SKILLS.filter((s) => s.section === "qa").map((s) => s.id));
    const skill = cands[0];
    if (!skill) return;
    chosen.add(skill.id);
    const rng = makeRng(hash(`sprint:${date}:${i}:${skill.id}`));
    const ref = { i: items.length, section: skill.section, skillId: skill.id };
    if (skill.kind === "levelled") {
      ref.level = rng.pick(sprintLevels(skill));
      ref.seed = rng.int(0, 2 ** 32 - 2);
      // a written DILR skill: one of its sets at that level, unused if it can be
      const written = skill.written ? (pool.get(skill.id) || []).filter((r) => r.difficulty === `L${ref.level}`) : [];
      if (written.length) {
        const fresh = written.filter((r) => !used.has(r.id));
        ref.itemId = rng.pick(fresh.length ? fresh : written).id;
        used.add(ref.itemId);
      }
    } else {
      const rows = pool.get(skill.id);
      const fresh = rows.filter((r) => !used.has(r.id));
      const by = (d) => fresh.filter((r) => r.difficulty === d);
      const list = [by("hard"), by("medium"), fresh, rows].find((l) => l.length);
      ref.itemId = rng.pick(list).id;
      used.add(ref.itemId);
    }
    items.push(ref);
  });
  return items;
}

const shape = (row) =>
  row && {
    id: row.id,
    date: toDate(row.sprint_date),
    opensAt: row.opens_at,
    closesAt: row.closes_at,
    items: row.items_json,
    finalized: !!row.finalized_at,
  };

async function byId(id) {
  return shape(await db.get("SELECT * FROM sprints WHERE id = $1", [id]));
}

// The Sprint for a Sunday, made on the day if nobody has asked yet.
async function forDate(date, { create = false } = {}) {
  let row = await db.get("SELECT * FROM sprints WHERE sprint_date = $1::date", [date]);
  if (!row && create) {
    const items = await compose(date);
    const { opensAt, closesAt } = S.windowFor(date);
    await db.run(
      `INSERT INTO sprints (sprint_date, opens_at, closes_at, items_json) VALUES ($1::date, $2, $3, $4)
       ON CONFLICT (sprint_date) DO NOTHING`,
      [date, opensAt, closesAt, JSON.stringify(items)]
    );
    row = await db.get("SELECT * FROM sprints WHERE sprint_date = $1::date", [date]);
  }
  return shape(row);
}

// What's on: the open Sprint (if it's Sunday), when the next one opens,
// and the last one that closed.
async function current() {
  const today = istToday();
  let open = shape(
    await db.get("SELECT * FROM sprints WHERE opens_at <= NOW() AND closes_at > NOW() ORDER BY opens_at DESC LIMIT 1")
  );
  if (!open && S.isSunday(today)) open = await forDate(today, { create: true });
  const nextDate = S.isSunday(today) ? addDays(today, 7) : S.nextSunday(today);
  const last = shape(await db.get("SELECT * FROM sprints WHERE closes_at <= NOW() ORDER BY closes_at DESC LIMIT 1"));
  return { open, next: { date: nextDate, opensAt: S.windowFor(nextDate).opensAt }, last };
}

// The questions with their answers, built once per Sprint and kept.
const itemCache = new Map();
async function itemsFor(sprint) {
  if (itemCache.has(sprint.id)) return itemCache.get(sprint.id);
  const out = [];
  for (const ref of sprint.items) {
    const it = await materialize(ref);
    const skill = getSkill(ref.skillId);
    out.push(it && { ...it, i: out.length, section: ref.section, skillId: ref.skillId, name: skill ? skill.name : ref.skillId });
  }
  const items = out.filter(Boolean).map((it, i) => ({ ...it, i }));
  if (itemCache.size > 20) itemCache.clear();
  itemCache.set(sprint.id, items);
  return items;
}

// What the page gets while the Sprint is on: no answers.
const publicItem = (it) => ({
  i: it.i, section: it.section, skillId: it.skillId, name: it.name, format: it.format, prompt: it.prompt, par: it.par,
});

// Marks an entry and stores the result. `at` is when it counts as handed in.
async function closeEntry(q, entry, items, at) {
  const r = S.score(items, entry.answers_json || {});
  const done = new Date(Math.min(new Date(at).getTime(), new Date(entry.deadline_at).getTime()));
  const timeMs = Math.max(0, done.getTime() - new Date(entry.started_at).getTime());
  await q(
    `UPDATE sprint_entries SET submitted_at = $2, score = $3, correct = $4, wrong = $5, skipped = $6,
            time_ms = $7, marks_json = $8 WHERE id = $1`,
    [entry.id, done, r.score, r.correct, r.wrong, r.skipped, timeMs, JSON.stringify(r.per)]
  );
  return { ...r, timeMs };
}

// Once a Sprint has closed: hand in anything still open, rank everyone,
// and award points and badges. Runs once (finalized_at is the claim), in
// one transaction, so a crash halfway leaves it to run again.
async function finalize(sprint) {
  if (sprint.finalized || new Date(sprint.closesAt) > new Date()) return false;
  const items = await itemsFor(sprint);
  const ran = await db.transaction(async (client) => {
    const q = (text, params) => client.query(text, params);
    const claim = await q(
      "UPDATE sprints SET finalized_at = NOW() WHERE id = $1 AND finalized_at IS NULL AND closes_at <= NOW() RETURNING id",
      [sprint.id]
    );
    if (!claim.rowCount) return false;
    const { rows } = await q("SELECT * FROM sprint_entries WHERE sprint_id = $1 FOR UPDATE", [sprint.id]);
    const scored = [];
    for (const e of rows) {
      let s = { score: e.score, timeMs: e.time_ms, per: e.marks_json };
      if (e.score === null) s = await closeEntry(q, e, items, e.deadline_at);
      const answered = (s.per || []).filter((p) => p.answered).length;
      scored.push({ id: e.id, userId: e.user_id, score: s.score, timeMs: s.timeMs, answered });
    }
    for (const e of S.rank(scored)) {
      await q("UPDATE sprint_entries SET rank = $2 WHERE id = $1", [e.id, e.rank]);
      for (const [kind, pts] of S.pointsFor(e)) {
        await q("INSERT INTO points_ledger (user_id, delta, reason, ref) VALUES ($1, $2, 'sprint', $3)", [
          e.userId, pts, `${sprint.id}:${kind}`,
        ]);
      }
      if (e.answered > 0) {
        await q("INSERT INTO user_badges (user_id, badge_id) VALUES ($1, 'sprint-first') ON CONFLICT DO NOTHING", [e.userId]);
        if (e.score > 0 && e.rank <= 10) {
          await q("INSERT INTO user_badges (user_id, badge_id) VALUES ($1, 'sprint-top10') ON CONFLICT DO NOTHING", [e.userId]);
        }
      }
    }
    return true;
  });
  if (ran) require("./leaderboard").clearCache();
  return ran;
}

// After Admin swaps a question in a Sprint that hasn't opened yet.
const forget = (id) => itemCache.delete(id);

module.exports = { PLAN, NEVER, compose, forDate, byId, current, itemsFor, publicItem, closeEntry, finalize, sprintLevels, usedBankItems, forget };
