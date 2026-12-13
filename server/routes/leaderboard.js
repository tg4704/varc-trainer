// GET /api/leaderboard?tab=week|all|streak (MVP_PLAN.md §3.10, §3.20).
// Anyone can look; only signed-in users who haven't hidden themselves are on
// it. Guests get `me: null`, and the page asks them to log in to appear.
const express = require("express");
const router = express.Router();
const { identify } = require("../lib/owner");
const leaderboard = require("../skills/leaderboard");

router.get("/", identify, async (req, res, next) => {
  try {
    const tab = leaderboard.TABS.includes(req.query.tab) ? req.query.tab : "week";
    const userId = req.owner?.kind === "user" ? req.owner.userId : null;
    res.json({ viewer: req.owner?.kind || "guest", ...(await leaderboard.view(tab, userId)) });
  } catch (e) {
    next(e);
  }
});

module.exports = router;
