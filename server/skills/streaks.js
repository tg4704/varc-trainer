// Streaks, freezes and repairs (MVP_PLAN.md §3.7, §3.8).
//
// A streak is never stored. It's worked out from three kinds of day:
//   done      the Daily Three was finished that IST day (daily_completions),
//             or a Keep sharp check was passed (sharp_checks, sharpness.js)
//   frozen    a missed day covered by a streak freeze (streak_events)
//   repaired  a missed day bought back with points (streak_events)
// Done days add one to the streak. Frozen and repaired days keep it going
// without adding to it. Today never breaks a streak, since it isn't over.
//
// Freezes held = freezes bought (points_ledger, reason 'freeze') minus the
// freeze_used events. A missed day uses one up automatically: settle() does
// that lazily, whenever someone's streak is looked at.
const db = require("../db");
const { ownerCols, ownerWhere } = require("../lib/owner");

const { REPAIR_COST, istToday, addDays, weekday, toDate, compute, gapSince, coversGap, repairable, week } = require("./streakMath");

const FREEZE_COST = 50;
const FREEZE_MAX = 2;
const MILESTONES = [
  { days: 7, points: 30 },
  { days: 30, points: 100 },
  { days: 100, points: 300 },
];

// ── Reading an owner's days ─────────────────────────────────────────────
async function loadDays(owner, q = db) {
  const w = ownerWhere(owner);
  const [done, checks, events, bought] = await Promise.all([
    q.all(`SELECT date FROM daily_completions WHERE ${w.sql}`, [w.param]),
    q.all(`SELECT DISTINCT date FROM sharp_checks WHERE ${w.sql}`, [w.param]),
    q.all(`SELECT date, kind FROM streak_events WHERE ${w.sql}`, [w.param]),
    q.all(
      `SELECT (created_at AT TIME ZONE 'Asia/Kolkata')::date AS d FROM points_ledger
       WHERE ${w.sql} AND reason = 'freeze' ORDER BY created_at`,
      [w.param]
    ),
  ]);
  const days = {
    done: new Set([...done, ...checks].map((r) => toDate(r.date))),
    frozen: new Set(events.filter((r) => r.kind === "freeze_used").map((r) => toDate(r.date))),
    repaired: new Set(events.filter((r) => r.kind === "repair").map((r) => toDate(r.date))),
  };
  days.boughtOn = bought.map((r) => toDate(r.d));
  days.held = Math.max(0, days.boughtOn.length - days.frozen.size);
  return days;
}

// Uses up held freezes on missed days, if there are enough to cover the
// whole gap. If there aren't, the streak is broken and the freezes are kept.
async function settle(owner, today = istToday()) {
  const days = await loadDays(owner);
  const gap = gapSince(days, today);
  if (!coversGap(gap, days)) return days;
  const [u, g] = ownerCols(owner);
  for (const d of gap) {
    await db.run(
      "INSERT INTO streak_events (user_id, guest_id, date, kind) VALUES ($1, $2, $3, 'freeze_used') ON CONFLICT DO NOTHING",
      [u, g, d]
    );
  }
  return loadDays(owner);
}

async function summary(owner, today = istToday()) {
  const days = await settle(owner, today);
  const s = compute(days, today);
  return {
    current: s.current,
    longest: s.longest,
    todayDone: s.todayDone,
    runStart: s.runStart,
    week: week(days, today),
    repair: repairable(days, today),
    freezes: { held: days.held, max: FREEZE_MAX, cost: FREEZE_COST },
  };
}

// ── Spending points (signed-in users only; the routes check that) ────────
// Each runs in a transaction holding a per-owner lock, so two taps can't
// spend the same points twice.
async function withOwnerLock(owner, fn) {
  return db.transaction(async (c) => {
    const key = owner.kind === "user" ? `u:${owner.userId}` : `g:${owner.guestId}`;
    await c.query("SELECT pg_advisory_xact_lock(hashtext($1))", [`points:${key}`]);
    const q = {
      get: async (sql, p) => (await c.query(sql, p)).rows[0],
      all: async (sql, p) => (await c.query(sql, p)).rows,
    };
    return fn(c, q);
  });
}

async function balanceIn(q, owner) {
  const w = ownerWhere(owner);
  return (await q.get(`SELECT COALESCE(SUM(delta), 0)::int AS n FROM points_ledger WHERE ${w.sql}`, [w.param])).n;
}

async function buyFreeze(owner) {
  return withOwnerLock(owner, async (c, q) => {
    const days = await loadDays(owner, q);
    if (days.held >= FREEZE_MAX) return { error: `You can hold ${FREEZE_MAX} freezes at most.` };
    const bal = await balanceIn(q, owner);
    if (bal < FREEZE_COST) return { error: `A freeze costs ${FREEZE_COST} points. You have ${bal}.` };
    const [u, g] = ownerCols(owner);
    await c.query("INSERT INTO points_ledger (user_id, guest_id, delta, reason, ref) VALUES ($1, $2, $3, 'freeze', NULL)", [u, g, -FREEZE_COST]);
    return { ok: true, held: days.held + 1, balance: bal - FREEZE_COST };
  });
}

async function buyRepair(owner, today = istToday()) {
  return withOwnerLock(owner, async (c, q) => {
    const days = await loadDays(owner, q);
    const r = repairable(days, today);
    if (!r) return { error: "There's no missed day to repair right now." };
    const bal = await balanceIn(q, owner);
    if (bal < REPAIR_COST) return { error: `A repair costs ${REPAIR_COST} points. You have ${bal}.` };
    const [u, g] = ownerCols(owner);
    await c.query("INSERT INTO streak_events (user_id, guest_id, date, kind) VALUES ($1, $2, $3, 'repair')", [u, g, r.date]);
    await c.query("INSERT INTO points_ledger (user_id, guest_id, delta, reason, ref) VALUES ($1, $2, $3, 'repair', $4)", [u, g, -REPAIR_COST, r.date]);
    return { ok: true, date: r.date, balance: bal - REPAIR_COST };
  });
}

module.exports = {
  FREEZE_COST,
  FREEZE_MAX,
  REPAIR_COST,
  MILESTONES,
  istToday,
  addDays,
  weekday,
  toDate,
  compute,
  gapSince,
  coversGap,
  repairable,
  week,
  loadDays,
  settle,
  summary,
  buyFreeze,
  buyRepair,
};
