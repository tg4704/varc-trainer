// The caller's habit numbers (MVP_PLAN.md §3.7–§3.9, §3.20).
//
//   GET  /api/me/summary   streak, this week, freezes, points, badges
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

router.get("/summary", identify, async (req, res, next) => {
  try {
    const owner = req.owner;
    if (!owner) {
      return res.json({
        viewer: "guest",
        streak: { current: 0, longest: 0, todayDone: false, week: [], repair: null, freezes: { held: 0, max: streaks.FREEZE_MAX, cost: streaks.FREEZE_COST } },
        points: { balance: 0, today: 0 },
        badges: [],
      });
    }
    const [streak, balance, today, earned] = await Promise.all([
      streaks.summary(owner),
      points.balance(owner),
      points.today(owner),
      badges.list(owner),
    ]);
    res.json({ viewer: owner.kind, streak, points: { balance, today }, badges: earned });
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
