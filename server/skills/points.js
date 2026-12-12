// Points (MVP_PLAN.md §3.8). The ledger is append-only and the balance is the
// sum. M2 awards the drill points; M5 adds the daily, streak, Sprint and
// spending rows.
const db = require("../db");
const { ownerCols, ownerWhere } = require("../lib/owner");

const REP_POINTS = 1;
const REP_DAILY_CAP = 40; // at most +40 a day from reps
const LEVEL_UP_POINTS = 5;
const TOP_POINTS = 20; // reaching L5, or mastering a bank skill

// Start of today in IST, as a timestamptz.
const IST_DAY_START = "date_trunc('day', NOW() AT TIME ZONE 'Asia/Kolkata') AT TIME ZONE 'Asia/Kolkata'";

async function add(owner, delta, reason, ref) {
  const [u, g] = ownerCols(owner);
  await db.run(
    "INSERT INTO points_ledger (user_id, guest_id, delta, reason, ref) VALUES ($1, $2, $3, $4, $5)",
    [u, g, delta, reason, ref]
  );
  return delta;
}

// +1 for a right answer, until today's rep points reach the cap.
async function awardRep(owner, repId) {
  const w = ownerWhere(owner);
  const row = await db.get(
    `SELECT COALESCE(SUM(delta), 0) AS n FROM points_ledger
     WHERE ${w.sql} AND reason = 'rep' AND created_at >= ${IST_DAY_START}`,
    [w.param]
  );
  if (row.n >= REP_DAILY_CAP) return 0;
  return add(owner, REP_POINTS, "rep", `rep:${repId}`);
}

const DAILY_POINTS = 10;
const DAILY_PERFECT_BONUS = 5;

// +10 for finishing the Daily Three, +5 more if all three were right. The
// completion row is unique per day, so this runs once per day per owner.
function awardDaily(owner, date, correct) {
  return add(owner, DAILY_POINTS + (correct === 3 ? DAILY_PERFECT_BONUS : 0), "daily", date);
}

// +30 / +100 / +300 when a streak reaches 7 / 30 / 100 days, once per run
// of the streak (ref = the length and the run's first day).
async function awardStreakMilestones(owner, streak, runStart, milestones) {
  if (!runStart) return 0;
  const w = ownerWhere(owner, 1);
  let total = 0;
  for (const m of milestones) {
    if (streak < m.days) continue;
    const ref = `${m.days}:${runStart}`;
    const had = await db.get(`SELECT 1 AS ok FROM points_ledger WHERE ${w.sql} AND reason = 'streak' AND ref = $2`, [w.param, ref]);
    if (!had) total += await add(owner, m.points, "streak", ref);
  }
  return total;
}

// Points earned today (IST), for the Today panel.
async function today(owner) {
  const w = ownerWhere(owner);
  const row = await db.get(
    `SELECT COALESCE(SUM(delta), 0) AS n FROM points_ledger WHERE ${w.sql} AND delta > 0 AND created_at >= ${IST_DAY_START}`,
    [w.param]
  );
  return row.n;
}

function awardLevel(owner, skillId, level) {
  return add(owner, level >= 5 ? TOP_POINTS : LEVEL_UP_POINTS, "level_up", `${skillId}:L${level}`);
}

function awardMastered(owner, skillId) {
  return add(owner, TOP_POINTS, "mastered", skillId);
}

async function balance(owner) {
  const w = ownerWhere(owner);
  const row = await db.get(`SELECT COALESCE(SUM(delta), 0) AS n FROM points_ledger WHERE ${w.sql}`, [w.param]);
  return row.n;
}

module.exports = { add, awardRep, awardLevel, awardMastered, awardDaily, awardStreakMilestones, balance, today, REP_DAILY_CAP };
