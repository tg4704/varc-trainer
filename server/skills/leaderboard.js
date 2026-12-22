// The leaderboard (MVP_PLAN.md §3.10): three tabs, signed-in users only,
// usernames only, and nobody who has switched on "hide me".
//
//   week    points earned since Monday 00:00 IST
//   all     points earned, all time
//   streak  the current streak, worked out the same way as the Today panel
//
// "Earned" counts only what came in: spending points on a freeze or a
// repair doesn't move anyone down the board.
//
// Each board is built in full and kept for a minute, so the top 50 and
// "your rank" come from the same list. clearCache() runs when someone hides
// or shows themselves, so that takes effect straight away.
const db = require("../db");
const { istToday, addDays, toDate } = require("./streakMath");
const { ranked, currentStreak } = require("./boardMath");
const { FREEZE_MAX } = require("./streaks");

const TABS = ["week", "all", "streak"];
const TOP = 50;
// With fewer people than this so far this week, the page shows last week's
// board under it, so a Monday morning isn't an empty page.
const THIN = 5;
const TTL_MS = 60 * 1000;

const WEEK_START = "date_trunc('week', NOW() AT TIME ZONE 'Asia/Kolkata') AT TIME ZONE 'Asia/Kolkata'";

// since: "all", "week" (this Monday on) or "last" (the week before it)
const SINCE = {
  all: "",
  week: `AND p.created_at >= ${WEEK_START}`,
  last: `AND p.created_at < ${WEEK_START} AND p.created_at >= ${WEEK_START} - INTERVAL '7 days'`,
};

async function pointsBoard(since) {
  const rows = await db.all(
    `SELECT u.id, u.username, SUM(p.delta) AS value
     FROM points_ledger p JOIN users u ON u.id = p.user_id
     WHERE p.delta > 0 AND NOT u.hide_from_leaderboards
       ${SINCE[since]}
     GROUP BY u.id, u.username
     ORDER BY value DESC, u.username`
  );
  return ranked(rows.map((r) => ({ id: r.id, username: r.username, value: Number(r.value) })));
}

async function streakBoard(today = istToday()) {
  // Nobody whose last counted day is older than this can still have a streak:
  // a gap needs a freeze for every day of it.
  const since = addDays(today, -(FREEZE_MAX + 2));
  const people = await db.all(
    `SELECT u.id, u.username FROM users u
     WHERE NOT u.hide_from_leaderboards AND (
       EXISTS (SELECT 1 FROM daily_completions c WHERE c.user_id = u.id AND c.date >= $1::date)
       OR EXISTS (SELECT 1 FROM sharp_checks k WHERE k.user_id = u.id AND k.date >= $1::date)
       OR EXISTS (SELECT 1 FROM streak_events e WHERE e.user_id = u.id AND e.date >= $1::date))`,
    [since]
  );
  if (!people.length) return [];
  const ids = people.map((p) => p.id);
  const [done, checks, events, bought] = await Promise.all([
    db.all("SELECT user_id, date FROM daily_completions WHERE user_id = ANY($1::int[])", [ids]),
    db.all("SELECT DISTINCT user_id, date FROM sharp_checks WHERE user_id = ANY($1::int[])", [ids]),
    db.all("SELECT user_id, date, kind FROM streak_events WHERE user_id = ANY($1::int[])", [ids]),
    db.all(
      `SELECT user_id, (created_at AT TIME ZONE 'Asia/Kolkata')::date AS d FROM points_ledger
       WHERE user_id = ANY($1::int[]) AND reason = 'freeze' ORDER BY created_at`,
      [ids]
    ),
  ]);
  const byUser = new Map(ids.map((id) => [id, { done: new Set(), frozen: new Set(), repaired: new Set(), boughtOn: [] }]));
  for (const r of [...done, ...checks]) byUser.get(r.user_id).done.add(toDate(r.date));
  for (const r of events) {
    const d = byUser.get(r.user_id);
    if (r.kind === "freeze_used") d.frozen.add(toDate(r.date));
    if (r.kind === "repair") d.repaired.add(toDate(r.date));
  }
  for (const r of bought) byUser.get(r.user_id).boughtOn.push(toDate(r.d));
  const rows = people
    .map((p) => ({ id: p.id, username: p.username, value: currentStreak(byUser.get(p.id), today) }))
    .filter((r) => r.value > 0)
    .sort((a, b) => b.value - a.value || a.username.localeCompare(b.username));
  return ranked(rows);
}

const cache = new Map();

async function board(tab) {
  const hit = cache.get(tab);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.rows;
  const rows = tab === "streak" ? await streakBoard() : await pointsBoard(tab);
  cache.set(tab, { at: Date.now(), rows });
  return rows;
}

function clearCache() {
  cache.clear();
}

// The top 50 and where the viewer stands. `me` is null for guests;
// { hidden: true } if they've hidden themselves; { rank: null } if they
// aren't on this board yet.
async function view(tab, userId) {
  const rows = await board(tab);
  let me = null;
  if (userId) {
    const u = await db.get("SELECT hide_from_leaderboards FROM users WHERE id = $1", [userId]);
    if (u?.hide_from_leaderboards) me = { hidden: true };
    else {
      const mine = rows.find((r) => r.id === userId);
      me = mine ? { rank: mine.rank, value: mine.value } : { rank: null, value: 0 };
    }
  }
  const shown = (list, n) => list.slice(0, n).map((r) => ({ rank: r.rank, username: r.username, value: r.value, me: r.id === userId }));
  const last = tab === "week" && rows.length < THIN ? await board("last") : [];
  return { tab, total: rows.length, rows: shown(rows, TOP), me, lastWeek: last.length ? shown(last, 10) : null };
}

module.exports = { TABS, TOP, view, clearCache };
