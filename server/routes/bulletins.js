const express = require("express");
const router = express.Router();
const db = require("../db");

// GET /api/bulletins - active bulletins, newest first: the newest drops in
// as a note on any page once, and /updates lists them all (release notes,
// new features). Public: they're announcements, and guests see them too.
router.get("/", async (req, res, next) => {
  try {
    const rows = await db.all(
      `SELECT id, title, body, created_at
         FROM bulletins
        WHERE is_active = TRUE
        ORDER BY created_at DESC
        LIMIT 100`
    );
    res.json({ bulletins: rows });
  } catch (e) { next(e); }
});

module.exports = router;
