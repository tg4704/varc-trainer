// The Daily Three (MVP_PLAN.md §3.6, §7): one QA, one DILR and one VARC item
// each IST day, the same for everyone. The set is made the first time
// someone asks for a date and frozen in daily_challenges, so it never
// changes once anyone has seen it. An admin can set the next days by hand
// (M13); a row that's already there is always used as it is.
//
// How a slot is filled:
//   - the skills of that section that can be played now, apart from
//     rapid-fire levels (a 3-second sum is too slight for the day's one
//     question) and Spot the trick (it's about other questions);
//   - not a skill used in the last 5 days, if there's any choice;
//   - the skill used longest ago comes first, so they all come round;
//   - levelled skills at level 2 or 3, bank skills at a medium item that
//     hasn't been in a daily before.
// A section with nothing playable yet (VARC until M8) is filled from QA
// instead, and the item says so.
const db = require("../db");
const { makeRng } = require("../lib/rng");
const { SKILLS, getSkill, generatorFor, isRapid, parFor } = require("./registry");
const { addDays, toDate } = require("./streakMath");
const { generateItem } = require("./itemCache");

const SLOTS = ["qa", "dilr", "varc"];
const AVOID_DAYS = 5;
// Spot the trick names a trick rather than answering; Set selection reads
// whole sets for 90 seconds. Neither fits a quick daily question.
const NOT_IN_DAILY = new Set(["qa-spot-trick", "dilr-set-select"]);

function hash(str) {
  let h = 2166136261;
  for (const ch of str) h = Math.imul(h ^ ch.codePointAt(0), 16777619);
  return h >>> 0;
}

// The level a levelled skill is set at in the daily: 2 or 3, never a
// rapid-fire one. Null if every candidate level is rapid.
function dailyLevel(skill, rng) {
  const levels = [2, 3].filter((l) => !isRapid(skill, l));
  return levels.length ? rng.pick(levels) : null;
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

function eligible(section, pool) {
  return SKILLS.filter((s) => {
    if (s.section !== section || NOT_IN_DAILY.has(s.id)) return false;
    if (s.kind === "levelled") return !!generatorFor(s.id) && [2, 3].some((l) => !isRapid(s, l));
    return pool.has(s.id);
  });
}

// `planned` is for Admin's preview of the coming days: sets not saved yet,
// [{ date, items_json }], treated as if they were (so day 3 of the preview
// rotates past days 1 and 2 the way it will on the day).
async function compose(date, planned = []) {
  const saved = await db.all(
    "SELECT date, items_json FROM daily_challenges WHERE date < $1::date ORDER BY date DESC LIMIT 90",
    [date]
  );
  const history = [...planned.filter((p) => p.date < date), ...saved].sort((a, b) =>
    toDate(a.date) < toDate(b.date) ? 1 : -1
  );
  const lastUsed = new Map();
  const usedItems = new Set();
  const recent = new Set();
  const cutoff = addDays(date, -AVOID_DAYS);
  for (const h of history) {
    const d = toDate(h.date);
    for (const it of h.items_json) {
      if (!lastUsed.has(it.skillId)) lastUsed.set(it.skillId, d);
      if (it.itemId) usedItems.add(it.itemId);
      if (d >= cutoff) recent.add(it.skillId);
    }
  }
  // a question that's been in a Weekly Sprint never comes back as a daily
  const sprintRows = await db.all("SELECT items_json FROM sprints").catch(() => []);
  for (const r of sprintRows) for (const it of r.items_json) if (it.itemId) usedItems.add(it.itemId);
  const pool = await bankPool();
  const chosen = new Set();
  const items = [];

  SLOTS.forEach((section, slot) => {
    let from = section;
    let cands = eligible(section, pool);
    if (!cands.length) {
      from = "qa";
      cands = eligible("qa", pool);
    }
    cands = cands.filter((s) => !chosen.has(s.id));
    const fresh = cands.filter((s) => !recent.has(s.id));
    if (fresh.length) cands = fresh;
    cands.sort((a, b) => {
      const la = lastUsed.get(a.id) || "";
      const lb = lastUsed.get(b.id) || "";
      if (la !== lb) return la < lb ? -1 : 1;
      return hash(`${date}:${a.id}`) - hash(`${date}:${b.id}`);
    });
    const skill = cands[0];
    if (!skill) return;
    chosen.add(skill.id);
    const rng = makeRng(hash(`${date}:${slot}:${skill.id}`));
    const ref = { slot, section: from, skillId: skill.id };
    if (skill.kind === "levelled") {
      ref.level = dailyLevel(skill, rng);
      ref.seed = rng.int(0, 2 ** 32 - 2);
      // a written DILR skill: one of its sets at that level, unused if it can be
      const written = skill.written ? (pool.get(skill.id) || []).filter((r) => r.difficulty === `L${ref.level}`) : [];
      if (written.length) {
        const unused = written.filter((r) => !usedItems.has(r.id));
        ref.itemId = rng.pick(unused.length ? unused : written).id;
      }
    } else {
      const rows = pool.get(skill.id);
      const unused = rows.filter((r) => !usedItems.has(r.id));
      const pick = (list) => list.find((r) => r.difficulty === "medium") ? rng.pick(list.filter((r) => r.difficulty === "medium")) : list.length ? rng.pick(list) : null;
      ref.itemId = (pick(unused) || pick(rows)).id;
    }
    items.push(ref);
  });
  return items;
}

// The set for a date. Made and frozen if it doesn't exist yet and `create`
// is set (only for today: past days without a set had no daily).
async function getDaily(date, { create = false } = {}) {
  let row = await db.get("SELECT date, items_json FROM daily_challenges WHERE date = $1::date", [date]);
  if (!row && create) {
    const items = await compose(date);
    await db.run("INSERT INTO daily_challenges (date, items_json) VALUES ($1::date, $2) ON CONFLICT (date) DO NOTHING", [
      date,
      JSON.stringify(items),
    ]);
    row = await db.get("SELECT date, items_json FROM daily_challenges WHERE date = $1::date", [date]);
  }
  return row ? { date: toDate(row.date), items: row.items_json } : null;
}

// The question itself, with its answer: built from the seed, or read from
// the item's row.
async function materialize(ref) {
  const skill = getSkill(ref.skillId);
  if (!skill) return null;
  if (ref.itemId) {
    const row = await db.get("SELECT id, format, payload_json, answer_json, explanation_json FROM items WHERE id = $1", [ref.itemId]);
    if (!row) return null;
    return { format: row.format, prompt: row.payload_json, answer: row.answer_json, explanation: row.explanation_json, par: parFor(skill, ref.level || null) };
  }
  const gen = generatorFor(skill.id);
  if (!gen) return null;
  const item = generateItem(gen, ref.level, ref.seed);
  return { ...item, par: parFor(skill, ref.level) };
}

// "About 2 minutes", from the par.
function estimate(par) {
  if (par < 40) return "Under a minute";
  const min = Math.max(1, Math.round((par * 1.3) / 60));
  return `About ${min} minute${min === 1 ? "" : "s"}`;
}

module.exports = { SLOTS, compose, getDaily, materialize, estimate, eligible, dailyLevel, hash };
