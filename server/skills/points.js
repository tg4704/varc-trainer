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

module.exports = { awardRep, awardLevel, awardMastered, balance, REP_DAILY_CAP };
