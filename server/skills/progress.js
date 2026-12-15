// Where an owner stands on each skill: level, the last 10 answers, practice
// dates, bank progress. Feeds the room cards, the skill page and the result.
const db = require("../db");
const { ownerWhere } = require("../lib/owner");
const { SKILLS, getSkill, generatorFor, parFor } = require("./registry");
const { countItems } = require("./bank");
const { MAX_LEVEL, median } = require("./levels");
const { freshness } = require("./sharpness");

const RECENT = 15; // enough for the widest mastery window

async function loadRows(owner, skillIds) {
  const w = ownerWhere(owner, 1);
  const only = skillIds ? "AND skill_id = ANY($2::text[])" : "";
  const params = skillIds ? [w.param, skillIds] : [w.param];
  const [levels, recent, totals, days] = await Promise.all([
    db.all(`SELECT skill_id, level, unlocked_level, mastered_at, fresh_at, sharp_at FROM user_skills WHERE ${w.sql} ${only}`, params),
    // newest first, the last 15 practice answers at each level of each skill
    // (daily and Sprint answers count in the totals, not towards levels)
    db.all(
      `SELECT skill_id, level, is_correct, time_ms FROM (
         SELECT skill_id, level, is_correct, time_ms,
                ROW_NUMBER() OVER (PARTITION BY skill_id, COALESCE(level, 0) ORDER BY id DESC) AS rn
         FROM reps WHERE ${w.sql} ${only} AND context = 'practice'
       ) x WHERE rn <= ${RECENT} ORDER BY skill_id, level, rn`,
      params
    ),
    db.all(
      `SELECT skill_id, COUNT(*) AS reps, COUNT(*) FILTER (WHERE is_correct) AS correct,
              COUNT(DISTINCT item_id) FILTER (WHERE is_correct) AS items_right,
              MAX(created_at) AS last_at
       FROM reps WHERE ${w.sql} ${only} GROUP BY skill_id`,
      params
    ),
    // the last few IST days each skill was practised (VARC's date stamps)
    db.all(
      `SELECT skill_id, d FROM (
         SELECT skill_id, d, ROW_NUMBER() OVER (PARTITION BY skill_id ORDER BY d DESC) AS rn
         FROM (SELECT DISTINCT skill_id, (created_at AT TIME ZONE 'Asia/Kolkata')::date AS d
               FROM reps WHERE ${w.sql} ${only}) a
       ) b WHERE rn <= 6 ORDER BY skill_id, d DESC`,
      params
    ),
  ]);
  return { levels, recent, totals, days };
}

const isoDate = (d) => (d instanceof Date ? d.toISOString().slice(0, 10) : String(d).slice(0, 10));

function build(skill, rows, bankSizes) {
  const us = rows.levels.find((r) => r.skill_id === skill.id);
  const tot = rows.totals.find((r) => r.skill_id === skill.id);
  const levelled = skill.kind === "levelled";
  const unlocked = levelled ? us?.unlocked_level || 1 : null;
  // levelled: the answers at the level being worked on; bank: all of them
  const recent = rows.recent
    .filter((r) => r.skill_id === skill.id && (!levelled || r.level === unlocked))
    .map((r) => ({ correct: r.is_correct, timeMs: r.time_ms }));
  const last10 = recent.slice(0, 10).reverse().map((r) => (r.correct ? 1 : 0)); // oldest first
  const bankSize = bankSizes.get(skill.id) || 0;
  const playable = levelled ? !!generatorFor(skill.id) : bankSize > 0;
  const reps = tot?.reps || 0;
  const mastered = levelled ? unlocked >= MAX_LEVEL : !!us?.mastered_at;
  return {
    playable,
    level: levelled ? us?.level || 1 : null,
    unlocked,
    last10,
    medianMs: recent.length ? median(recent.slice(0, 10).map((r) => r.timeMs)) : null,
    reps,
    correct: tot?.correct || 0,
    lastAt: tot?.last_at || null,
    masteredAt: us?.mastered_at || null,
    state: !reps ? "new" : mastered ? "mastered" : "progress",
    // at the top: fresh, due (on the Keep sharp list) or rusty; else null
    fresh: freshness(mastered, us?.fresh_at),
    sharpAt: us?.sharp_at || null,
    bank: levelled ? null : { right: tot?.items_right || 0, total: bankSize },
    days: rows.days.filter((r) => r.skill_id === skill.id).map((r) => isoDate(r.d)),
    par: parFor(skill, levelled ? unlocked : null),
  };
}

const EMPTY = { levels: [], recent: [], totals: [], days: [] };

// Stats for many skills at once (a room, or everything).
async function statsFor(owner, skills = SKILLS) {
  const [rows, bankSizes] = await Promise.all([
    owner ? loadRows(owner, skills.length === SKILLS.length ? null : skills.map((s) => s.id)) : EMPTY,
    countItems(db),
  ]);
  return new Map(skills.map((s) => [s.id, build(s, rows, bankSizes)]));
}

async function statsForOne(owner, skillId) {
  const skill = getSkill(skillId);
  return (await statsFor(owner, [skill])).get(skillId);
}

// The "pick up where you left off" note for each section: the skill this
// owner practised most recently, and how the last few went.
async function resumeNotes(owner) {
  if (!owner) return {};
  const w = ownerWhere(owner);
  const latest = await db.all(
    `SELECT DISTINCT ON (split_part(skill_id, '-', 1)) skill_id, created_at
     FROM reps WHERE ${w.sql}
     ORDER BY split_part(skill_id, '-', 1), id DESC`,
    [w.param]
  );
  const out = {};
  for (const r of latest) {
    const skill = getSkill(r.skill_id);
    if (!skill) continue;
    const recent = await db.all(
      `SELECT is_correct FROM reps WHERE ${w.sql} AND skill_id = $2 ORDER BY id DESC LIMIT 5`,
      [w.param, r.skill_id]
    );
    const right = recent.filter((x) => x.is_correct).length;
    const line =
      recent.length === 1
        ? right ? "You got your last one right." : "You missed your last one."
        : `You got ${right} of your last ${recent.length} right.`;
    out[skill.section] = { skillId: skill.id, name: skill.name, line, at: r.created_at };
  }
  return out;
}

module.exports = { statsFor, statsForOne, resumeNotes };
