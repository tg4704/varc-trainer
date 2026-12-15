// The caller's habit numbers (MVP_PLAN.md §3.7–§3.9, §3.20).
//
//   GET  /api/me/summary   streak, this week, freezes, points, badges, and
//                          the Keep sharp list
//   POST /api/me/freeze    buy a streak freeze (50 points, hold 2 at most)
//   POST /api/me/repair    buy back yesterday (100 points, today only)
//   PATCH /api/me/settings hide or show yourself on the leaderboards
//
// Guests have a summary too (their streak and points are real and move to
// the account on sign-in), but spending points needs an account (§3.2).
const express = require("express");
const router = express.Router();
const { identify } = require("../lib/owner");
const streaks = require("../skills/streaks");
const points = require("../skills/points");
const badges = require("../skills/badges");
const leaderboard = require("../skills/leaderboard");
const db = require("../db");
const funnel = require("../skills/funnel");
const { ownerWhere } = require("../lib/owner");
const { getSkill } = require("../skills/registry");
const sharpness = require("../skills/sharpness");
const { MAX_LEVEL } = require("../skills/levels");

// The Today panel's Keep sharp list (skills/sharpness.js): skills at the top
// that are due a check or have gone rusty, the most urgent first, and the
// ones checked today.
async function keepSharp(owner) {
  const w = ownerWhere(owner, 1);
  const [rows, checked] = await Promise.all([
    db.all(
      `SELECT skill_id, unlocked_level, mastered_at, fresh_at FROM user_skills
       WHERE ${w.sql} AND (unlocked_level >= ${MAX_LEVEL} OR mastered_at IS NOT NULL)`,
      [w.param]
    ),
    db.all(
      `SELECT skill_id, was FROM sharp_checks WHERE ${w.sql} AND date = (NOW() AT TIME ZONE 'Asia/Kolkata')::date ORDER BY id`,
      [w.param]
    ),
  ]);
  const entries = [];
  for (const r of rows) {
    const skill = getSkill(r.skill_id);
    if (!skill) continue;
    const top = skill.kind === "levelled" ? r.unlocked_level >= MAX_LEVEL : !!r.mastered_at;
    if (top) entries.push({ id: skill.id, name: skill.name, section: skill.section, fresh: sharpness.freshness(true, r.fresh_at) });
  }
  const label = (id) => getSkill(id);
  return {
    atTop: entries.length,
    due: sharpness.keepSharpList(entries, 3).map((e) => ({ id: e.id, name: e.name, section: e.section, ...e.fresh })),
    dueCount: entries.filter((e) => e.fresh.state !== "fresh").length,
    checkedToday: checked
      .filter((c) => label(c.skill_id))
      .map((c) => ({ id: c.skill_id, name: label(c.skill_id).name, section: label(c.skill_id).section, was: c.was })),
  };
}

router.get("/summary", identify, async (req, res, next) => {
  try {
    const owner = req.owner;
    if (!owner) {
      return res.json({
        viewer: "guest",
        streak: { current: 0, longest: 0, todayDone: false, week: [], repair: null, freezes: { held: 0, max: streaks.FREEZE_MAX, cost: streaks.FREEZE_COST } },
        points: { balance: 0, today: 0 },
        badges: [],
        keepSharp: { atTop: 0, due: [], dueCount: 0, checkedToday: [] },
      });
    }
    const [streak, balance, today, earned, sharp] = await Promise.all([
      streaks.summary(owner),
      points.balance(owner),
      points.today(owner),
      badges.list(owner),
      keepSharp(owner),
    ]);
    res.json({ viewer: owner.kind, streak, points: { balance, today }, badges: earned, keepSharp: sharp });
  } catch (e) {
    next(e);
  }
});

function userOnly(req, res, nextFn) {
  if (req.owner?.kind !== "user") {
    const what = req.path === "/settings" ? "change your settings" : "spend points";
    return res.status(401).json({ error: `Log in to ${what}`, login: true });
  }
  nextFn();
}

// POST /api/me/wall { why }: a guest was shown a login wall (Admin, then
// Funnel). Only the first wall is kept. Signed-in callers are ignored.
router.post("/wall", identify, async (req, res, next) => {
  try {
    const why = String(req.body?.why || "");
    res.json({ ok: true, noted: await funnel.noteWall(req.owner, why) });
  } catch (e) {
    next(e);
  }
});

router.post("/freeze", identify, userOnly, async (req, res, next) => {
  try {
    const r = await streaks.buyFreeze(req.owner);
    if (r.error) return res.status(400).json({ error: r.error });
    res.json(r);
  } catch (e) {
    next(e);
  }
});

router.post("/repair", identify, userOnly, async (req, res, next) => {
  try {
    const r = await streaks.buyRepair(req.owner);
    if (r.error) return res.status(400).json({ error: r.error });
    res.json(r);
  } catch (e) {
    next(e);
  }
});

router.patch("/settings", identify, userOnly, async (req, res, next) => {
  try {
    const hide = req.body?.hideFromLeaderboards;
    if (typeof hide !== "boolean") return res.status(400).json({ error: "hideFromLeaderboards must be true or false" });
    await db.run("UPDATE users SET hide_from_leaderboards = $1 WHERE id = $2", [hide, req.owner.userId]);
    leaderboard.clearCache();
    res.json({ hideFromLeaderboards: hide });
  } catch (e) {
    next(e);
  }
});

module.exports = router;
