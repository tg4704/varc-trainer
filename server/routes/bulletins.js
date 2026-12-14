const express = require("express");
const router = express.Router();
const db = require("../db");

// GET /api/bulletins - active bulletins, newest first, for the "what's new"
// strip on the home page (MVP_PLAN.md §3.21). Public: they're announcements,
// and guests see the home page too.
router.get("/", async (req, res, next) => {
  try {
    const rows = await db.all(
      `SELECT id, title, body, created_at
         FROM bulletins
        WHERE is_active = TRUE
        ORDER BY created_at DESC
        LIMIT 5`
    );
    res.json({ bulletins: rows });
  } catch (e) { next(e); }
});

module.exports = router;
