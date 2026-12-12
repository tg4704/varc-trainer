// The caller's habit numbers (MVP_PLAN.md §3.7–§3.9, §3.20).
//
//   GET  /api/me/summary   streak, this week, freezes, points, badges
//   POST /api/me/freeze    buy a streak freeze (50 points, hold 2 at most)
//   POST /api/me/repair    buy back yesterday (100 points, today only)
//
// Guests have a summary too (their streak and points are real and move to
// the account on sign-in), but spending points needs an account (§3.2).
const express = require("express");
const router = express.Router();
const { identify } = require("../lib/owner");
const streaks = require("../skills/streaks");
const points = require("../skills/points");
const badges = require("../skills/badges");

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
  if (req.owner?.kind !== "user") return res.status(401).json({ error: "Log in to spend points", login: true });
  nextFn();
}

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

module.exports = router;
