// The weekly summary: the last full week (Monday to Sunday, IST), what got
// faster, what slipped, and one thing to work on.
const db = require("../db");
const { ownerWhere } = require("../lib/owner");
const { SKILLS, getSkill } = require("./registry");
const { statsFor } = require("./progress");
const { leaks } = require("./progressMath");
const { compare } = require("./weekMath");
const { FIRST_SKILL, read: readGoals } = require("./goals");
const { istToday, addDays } = require("./streakMath");

const at = (date) => `('${date}'::date)::timestamp AT TIME ZONE 'Asia/Kolkata'`;

// The Monday the last full week began on.
function lastMonday(today = istToday()) {
  const dow = (new Date(`${today}T00:00:00Z`).getUTCDay() + 6) % 7; // 0 = Monday
  return addDays(today, -dow - 7);
}

// Is there a summary to read? Cheap enough for every page load.
async function peek(owner) {
  const start = lastMonday();
  const w = ownerWhere(owner, 1);
  const r = await db.get(
    `SELECT EXISTS (SELECT 1 FROM reps WHERE ${w.sql} AND created_at >= ${at(start)} AND created_at < ${at(addDays(start, 7))}) AS has`,
    [w.param]
  );
  return { start, ready: !!r.has };
}

const pct = (x) => Math.round(x * 100);

function focus({ slipped, stats, goals }) {
  const pick = (skill, why) => skill && { id: skill.id, name: skill.name, section: skill.section, why };
  const bad = slipped.find((s) => s.by === "accuracy") || slipped[0];
  if (bad) {
    return pick(getSkill(bad.skillId), bad.by === "accuracy"
      ? `You got ${pct(bad.acc)}% right last week, down from ${pct(bad.accBefore)}%. A couple of slower rounds should bring it back.`
      : "You're still getting it right, but it takes you longer than it did.");
  }
  const leak = leaks(SKILLS.filter((s) => stats.get(s.id).playable), stats)[0];
  if (leak) return pick(getSkill(leak.id), `${leak.right} of your last ${leak.of} right. It's costing you more than any other skill you've tried.`);
  const rusty = SKILLS.find((s) => stats.get(s.id).fresh?.state === "rusty");
  if (rusty) return pick(rusty, "You mastered this one and haven't touched it in over a week. One round brings it back.");
  const fresh = (list) => list.find((s) => stats.get(s.id).playable && stats.get(s.id).state === "new");
  const weak = FIRST_SKILL[goals.weakSection] ? fresh(SKILLS.filter((s) => s.section === goals.weakSection)) : null;
  if (weak) return pick(weak, "You said this section needs the most work, and you haven't tried this skill yet.");
  const next = fresh(SKILLS);
  return next ? pick(next, "Nothing slipped, so try something new.") : null;
}

async function summary(owner) {
  const start = lastMonday();
  const end = addDays(start, 7);
  const w = ownerWhere(owner, 1);
  const [now, before, rows, ups, stats, goals] = await Promise.all([
    totals(w, start, end),
    totals(w, addDays(start, -7), start),
    db.all(
      `SELECT skill_id AS "skillId", level, is_correct AS correct, time_ms AS "timeMs", created_at >= ${at(start)} AS week
       FROM reps WHERE ${w.sql} AND context = 'practice' AND created_at >= ${at(addDays(start, -28))} AND created_at < ${at(end)}`,
      [w.param]
    ),
    db.all(
      `SELECT ref, reason FROM points_ledger WHERE ${w.sql} AND reason IN ('level_up', 'mastered')
         AND created_at >= ${at(start)} AND created_at < ${at(end)} ORDER BY id`,
      [w.param]
    ),
    statsFor(owner),
    readGoals(owner),
  ]);
  const base = { start, end: addDays(start, 6), next: addDays(start, 14) };
  if (!now.answered) return { ...base, ready: false };
  const { faster, slipped } = compare(rows);
  const named = (l) => ({ ...l, name: getSkill(l.skillId)?.name, section: getSkill(l.skillId)?.section });
  // the highest level reached per skill
  const up = new Map();
  for (const u of ups) {
    const [id, lv] = String(u.ref).split(":L");
    const s = getSkill(id);
    if (s) up.set(id, { skillId: id, name: s.name, section: s.section, level: lv ? Number(lv) : null });
  }
  return {
    ...base,
    ready: true,
    now,
    before: before.answered ? before : null,
    moved: [...up.values()],
    faster: faster.filter((l) => getSkill(l.skillId)).map(named),
    slipped: slipped.filter((l) => getSkill(l.skillId)).map(named),
    focus: focus({ slipped, stats, goals }),
  };
}

async function totals(w, from, to) {
  const r = await db.get(
    `SELECT COUNT(*) AS answered, COUNT(*) FILTER (WHERE is_correct) AS correct,
            COUNT(DISTINCT (created_at AT TIME ZONE 'Asia/Kolkata')::date) AS days
     FROM reps WHERE ${w.sql} AND created_at >= ${at(from)} AND created_at < ${at(to)}`,
    [w.param]
  );
  return { answered: r.answered, correct: r.correct, days: r.days };
}

module.exports = { peek, summary, lastMonday };
