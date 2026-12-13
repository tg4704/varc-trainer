// Feedback and problem reports (MVP_PLAN.md §3.15, §3.20). Guests can use
// both; what a guest sends follows them into their account on sign-in.
//
//   POST /api/feedback            { kind?, route, rating?, body?, contact? }
//   GET  /api/feedback/comeback   { answered }: has this person answered the
//                                 one-time "come back tomorrow" question?
//   POST /api/items/flag          { repId, reason, note? } report a problem
//                                 with a question you answered
//
// The skill is worked out from the route, so the client can't attach a
// made-up one. Rules are in skills/feedbackMath.js.
const express = require("express");
const db = require("../db");
const { identify, requireOwner, ownerCols, ownerWhere } = require("../lib/owner");
const { feedbackLimiter } = require("../lib/rateLimiters");
const { getSkill } = require("../skills/registry");
const F = require("../skills/feedbackMath");

const isSkill = (id) => !!getSkill(id);

const feedback = express.Router();

feedback.post("/", identify, requireOwner, feedbackLimiter, async (req, res, next) => {
  try {
    const r = F.cleanFeedback(req.body || {}, isSkill);
    if (r.error) return res.status(400).json({ error: r.error });
    const v = r.value;
    const owner = req.owner;
    if (v.kind === "comeback") {
      const w = ownerWhere(owner, 1);
      const had = await db.get(`SELECT 1 AS ok FROM feedback WHERE kind = 'comeback' AND ${w.sql} LIMIT 1`, [w.param]);
      if (had) return res.json({ ok: true, already: true });
    }
    const [u, g] = ownerCols(owner);
    const row = await db.get(
      `INSERT INTO feedback (user_id, guest_id, kind, route, skill_id, rating, body, contact)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`,
      [u, g, v.kind, v.route, v.skillId, v.rating, v.body, v.contact]
    );
    res.status(201).json({ ok: true, id: Number(row.id) });
  } catch (e) {
    next(e);
  }
});

feedback.get("/comeback", identify, async (req, res, next) => {
  try {
    if (!req.owner) return res.json({ answered: false });
    const w = ownerWhere(req.owner, 1);
    const had = await db.get(`SELECT 1 AS ok FROM feedback WHERE kind = 'comeback' AND ${w.sql} LIMIT 1`, [w.param]);
    res.json({ answered: !!had });
  } catch (e) {
    next(e);
  }
});

const items = express.Router();

items.post("/flag", identify, requireOwner, feedbackLimiter, async (req, res, next) => {
  try {
    const r = F.cleanFlag(req.body || {});
    if (r.error) return res.status(400).json({ error: r.error });
    const { repId, reason, note } = r.value;
    const w = ownerWhere(req.owner, 2);
    const rep = await db.get(
      `SELECT id, skill_id, level, item_id, seed, context FROM reps WHERE id = $1 AND ${w.sql}`,
      [repId, w.param]
    );
    if (!rep) return res.status(404).json({ error: "That isn't a question you answered" });
    const [u, g] = ownerCols(req.owner);
    // One report per question answered: sending again changes the reason
    // and note, and opens it again if it had been dealt with.
    const row = await db.get(
      `INSERT INTO item_flags (rep_id, item_id, skill_id, level, seed, context, user_id, guest_id, reason, note)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       ON CONFLICT (rep_id) DO UPDATE SET
         reason = EXCLUDED.reason, note = EXCLUDED.note, status = 'open',
         resolution = NULL, resolved_by = NULL, resolved_at = NULL, created_at = NOW()
       RETURNING id, (xmax = 0) AS inserted`,
      [rep.id, rep.item_id, rep.skill_id, rep.level, rep.seed, rep.context, u, g, reason, note]
    );
    res.status(row.inserted ? 201 : 200).json({ ok: true, id: Number(row.id), updated: !row.inserted });
  } catch (e) {
    next(e);
  }
});

module.exports = { feedback, items };
