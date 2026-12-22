// GET /api/progress (MVP_PLAN.md §3.14, §3.20): everything the Progress
// page shows, in one call. Works for guests too: their progress is real and
// moves to the account when they log in; the page tells them so.
//
//   skills     every skill with its stats and status (new, building, solid, ready)
//   leaks      the three weakest skills tried, weighted by the section's share of CAT
//   streak     current and longest
//   calendar   the last 26 weeks: which days were done, frozen or repaired
//   badges     earned, and the fixed ones still to earn
//   points     balance, earned all time, the last 8 weeks, and where they came from
const express = require("express");
const router = express.Router();
const db = require("../db");
const { identify, ownerWhere } = require("../lib/owner");
const { SKILLS, SECTIONS } = require("../skills/registry");
const { statsFor } = require("../skills/progress");
const { statusOf, leaks } = require("../skills/progressMath");
const streaks = require("../skills/streaks");
const badges = require("../skills/badges");

const CALENDAR_DAYS = 26 * 7;
const WEEKS = 8;

const IST_NOW = "(NOW() AT TIME ZONE 'Asia/Kolkata')";

async function pointsFor(owner) {
  const w = ownerWhere(owner, 1);
  const wp = ownerWhere(owner, 1, "p");
  const [weeks, reasons] = await Promise.all([
    db.all(
      `SELECT g.wk::date AS wk, COALESCE(SUM(p.delta) FILTER (WHERE p.delta > 0), 0) AS earned
       FROM generate_series(date_trunc('week', ${IST_NOW}) - INTERVAL '${WEEKS - 1} weeks',
                            date_trunc('week', ${IST_NOW}), INTERVAL '1 week') AS g(wk)
       LEFT JOIN points_ledger p
         ON ${wp.sql} AND date_trunc('week', p.created_at AT TIME ZONE 'Asia/Kolkata') = g.wk
       GROUP BY g.wk ORDER BY g.wk`,
      [w.param]
    ),
    db.all(`SELECT reason, SUM(delta) AS n FROM points_ledger WHERE ${w.sql} GROUP BY reason`, [w.param]),
  ]);
  const by = Object.fromEntries(reasons.map((r) => [r.reason, Number(r.n)]));
  const earned = reasons.filter((r) => r.n > 0).reduce((a, r) => a + Number(r.n), 0);
  const spent = -reasons.filter((r) => r.n < 0).reduce((a, r) => a + Number(r.n), 0);
  return {
    balance: earned - spent,
    earned,
    spent,
    weeks: weeks.map((r) => ({ start: streaks.toDate(r.wk), earned: Number(r.earned) })),
    from: {
      practice: by.rep || 0,
      daily: by.daily || 0,
      streaks: by.streak || 0,
      levels: (by.mixed || 0) + (by.level_up || 0) + (by.mastered || 0) + (by.sharp || 0) + (by.keep_sharp || 0),
      sprints: by.sprint || 0,
      mocks: by.mock || 0,
    },
  };
}

function calendarFrom(days, today) {
  const from = streaks.addDays(today, -(CALENDAR_DAYS - 1));
  const out = [];
  const add = (set, state) => {
    for (const d of set) if (d >= from && d <= today) out.push({ date: d, state });
  };
  add(days.done, "done");
  add(days.frozen, "frozen");
  add(days.repaired, "repaired");
  return out.sort((a, b) => (a.date < b.date ? -1 : 1));
}

// Questions answered per IST day over the calendar's 26 weeks, for the
// activity grid (more questions, a darker square, like GitHub's).
async function activityFor(owner, today) {
  const w = ownerWhere(owner, 1);
  const from = streaks.addDays(today, -(CALENDAR_DAYS - 1));
  const rows = await db.all(
    `SELECT to_char((created_at AT TIME ZONE 'Asia/Kolkata')::date, 'YYYY-MM-DD') AS date, COUNT(*)::int AS n
     FROM reps WHERE ${w.sql} AND created_at >= ($2::date)::timestamp AT TIME ZONE 'Asia/Kolkata'
     GROUP BY 1 ORDER BY 1`,
    [w.param, from]
  );
  return rows.map((r) => ({ date: r.date, n: Number(r.n) }));
}

router.get("/", identify, async (req, res, next) => {
  try {
    const owner = req.owner;
    const today = streaks.istToday();
    const stats = await statsFor(owner);
    const skills = SKILLS.map((s) => {
      const st = stats.get(s.id);
      return {
        id: s.id,
        section: s.section,
        group: s.group,
        name: s.name,
        kind: s.kind,
        noLevels: !!s.noLevels,
        status: statusOf(s, st),
        stats: {
          playable: st.playable,
          level: st.level,
          unlocked: st.unlocked,
          last10: st.last10,
          medianMs: st.medianMs,
          par: st.par,
          reps: st.reps,
          correct: st.correct,
          bank: st.bank,
        },
      };
    });
    const base = {
      viewer: owner?.kind || "guest",
      today,
      sections: SECTIONS,
      skills,
      leaks: leaks(SKILLS.filter((s) => stats.get(s.id).playable), stats),
    };
    if (!owner) {
      return res.json({
        ...base,
        streak: { current: 0, longest: 0 },
        calendar: [],
        activity: [],
        badges: { earned: [], toEarn: badges.FIXED },
        points: { balance: 0, earned: 0, spent: 0, weeks: [], from: { practice: 0, daily: 0, streaks: 0, levels: 0, sprints: 0, mocks: 0 } },
      });
    }
    const summary = await streaks.summary(owner, today); // settles any freezes first
    const [days, earned, points, activity] = await Promise.all([streaks.loadDays(owner), badges.list(owner), pointsFor(owner), activityFor(owner, today)]);
    const have = new Set(earned.map((b) => b.id));
    res.json({
      ...base,
      streak: { current: summary.current, longest: summary.longest },
      calendar: calendarFrom(days, today),
      activity,
      badges: { earned, toEarn: badges.FIXED.filter((b) => !have.has(b.id)) },
      points,
    });
  } catch (e) {
    next(e);
  }
});

module.exports = router;
