// Admin for the skill gym (MVP_PLAN.md §3.15, §3.21, M13). Mounted inside
// routes/admin.js, after its authenticate + requireAdmin guard.
//
//   GET  /api/admin/funnel?days=14           overview numbers and the guest funnel
//   GET  /api/admin/feedback?kind=&status=&page=
//   POST /api/admin/feedback/:id/read        { read }
//   GET  /api/admin/item-flags?status=&page= problem reports, with the question
//   POST /api/admin/item-flags/:id/resolve   { resolution: fixed | invalid | turned_off }
//   POST /api/admin/item-flags/:id/reopen
//   GET  /api/admin/items/skills             bank skills with their counts
//   GET  /api/admin/items?skill=&q=&status=&page=
//   GET  /api/admin/items/:id
//   POST /api/admin/items/:id/active         { active }
//   GET  /api/admin/daily-schedule           last 7 days, today, next 7 days
//   POST /api/admin/daily-schedule/:date/slot/:slot  { skillId, level?, itemId? }
//   DELETE /api/admin/daily-schedule/:date   a changed future day goes back to automatic
//   GET  /api/admin/sprints
//   GET  /api/admin/sprints/:id
//   POST /api/admin/sprints/:date/swap/:i    a new question in that place
//   GET  /api/admin/generated/skills         skills whose questions come from code
//   POST /api/admin/generated                { skillId, level, count } fresh
//                                            questions with answers, nothing saved
//   POST /api/admin/generated/check          { skillId, level, seed, response }
const express = require("express");
const db = require("../db");
const { SKILLS, getSkill, isRapid, generatorFor, parFor } = require("../skills/registry");
const { check } = require("../skills/formats");
const { generateItem } = require("../skills/itemCache");
const { writtenSets } = require("../skills/dilr/written");
const { answerText } = require("../skills/formats");
const daily = require("../skills/daily");
const sprint = require("../skills/sprint");
const S = require("../skills/sprintMath");
const { istToday, addDays, toDate } = require("../skills/streakMath");
const { newSeed, makeRng } = require("../lib/rng");
const { FLAG_REASONS } = require("../skills/feedbackMath");

const router = express.Router();
const PER = 25;
const IST = "'Asia/Kolkata'";
const istDay = (col) => `(${col} AT TIME ZONE ${IST})::date`;

const page = (req) => Math.max(1, Math.min(10000, parseInt(req.query.page, 10) || 1));
const skillName = (id) => getSkill(id)?.name || id;
const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s) && toDate(new Date(`${s}T00:00:00Z`)) === s;

// A line of text for a question, whatever its format.
function qText(prompt) {
  if (!prompt) return "";
  return String(prompt.text || prompt.lead || prompt.stem || prompt.title || "").slice(0, 600);
}
function safeAnswerText(format, prompt, answer) {
  try {
    return answer ? answerText(format, prompt, answer) : "";
  } catch {
    return "";
  }
}

// The question behind a daily or Sprint place, or a report: built from
// its seed or read from its row, with the answer.
async function describe(ref) {
  return shown(await daily.materialize(ref).catch(() => null));
}
function shown(it) {
  if (!it) return { missing: true };
  return {
    format: it.format,
    text: qText(it.prompt),
    options: it.prompt?.options || null,
    answerText: safeAnswerText(it.format, it.prompt, it.answer),
    explanation: it.explanation || null,
  };
}

// ── Funnel and overview ──────────────────────────────────────────────────────
router.get("/funnel", async (req, res, next) => {
  try {
    const days = [7, 14, 30].includes(Number(req.query.days)) ? Number(req.query.days) : 14;
    const today = istToday();
    const start = addDays(today, -(days - 1));
    const p = [start];

    const [repsByDay, guestsNew, walledByDay, mergedByDay, signups, dailies, fb, cohort, wall, wallWhy, top, fbTotals, flagsOpen, todayOwners] =
      await Promise.all([
        db.all(
          `SELECT ${istDay("created_at")} AS d, COUNT(*) AS reps, COUNT(*) FILTER (WHERE guest_id IS NOT NULL) AS guest_reps,
                  COUNT(DISTINCT user_id) AS users, COUNT(DISTINCT guest_id) AS guests
           FROM reps WHERE ${istDay("created_at")} >= $1::date GROUP BY 1`, p),
        db.all(`SELECT ${istDay("created_at")} AS d, COUNT(*) AS n, COUNT(first_rep_at) AS tried
                FROM guests WHERE ${istDay("created_at")} >= $1::date GROUP BY 1`, p),
        db.all(`SELECT ${istDay("walled_at")} AS d, COUNT(*) AS n FROM guests WHERE walled_at IS NOT NULL AND ${istDay("walled_at")} >= $1::date GROUP BY 1`, p),
        db.all(`SELECT ${istDay("merged_at")} AS d, COUNT(*) AS n FROM guests WHERE merged_at IS NOT NULL AND ${istDay("merged_at")} >= $1::date GROUP BY 1`, p),
        db.all(`SELECT ${istDay("created_at")} AS d, COUNT(*) AS n FROM users WHERE ${istDay("created_at")} >= $1::date GROUP BY 1`, p),
        db.all(`SELECT date AS d, COUNT(*) AS n FROM daily_completions WHERE date >= $1::date GROUP BY 1`, p),
        db.all(`SELECT ${istDay("created_at")} AS d, COUNT(*) AS n FROM feedback WHERE ${istDay("created_at")} >= $1::date GROUP BY 1`, p),
        db.get(
          `SELECT COUNT(*) AS guests, COUNT(first_rep_at) AS tried, COUNT(walled_at) AS walled, COUNT(merged_at) AS signed_in
           FROM guests WHERE ${istDay("created_at")} >= $1::date`, p),
        db.get(
          `SELECT COUNT(*) AS shown, COUNT(merged_at) AS converted FROM guests
           WHERE walled_at IS NOT NULL AND ${istDay("walled_at")} >= $1::date`, p),
        db.all(
          `SELECT wall_why AS why, COUNT(*) AS shown, COUNT(merged_at) AS converted FROM guests
           WHERE walled_at IS NOT NULL AND ${istDay("walled_at")} >= $1::date GROUP BY 1 ORDER BY 2 DESC`, p),
        db.all(
          `SELECT skill_id, COUNT(*) AS reps, COUNT(*) FILTER (WHERE is_correct) AS right_n,
                  COUNT(DISTINCT COALESCE(user_id::text, guest_id::text)) AS people
           FROM reps WHERE ${istDay("created_at")} >= $1::date GROUP BY 1 ORDER BY 2 DESC LIMIT 8`, p),
        db.get(
          `SELECT COUNT(*) FILTER (WHERE read_at IS NULL) AS unread,
                  COUNT(*) FILTER (WHERE ${istDay("created_at")} >= $1::date) AS recent,
                  AVG(rating) FILTER (WHERE ${istDay("created_at")} >= $1::date) AS avg_rating
           FROM feedback`, p),
        db.get("SELECT COUNT(*) AS n FROM item_flags WHERE status = 'open'"),
        db.get(
          `SELECT COUNT(DISTINCT guest_id) AS guests, COUNT(DISTINCT user_id) AS users, COUNT(*) AS reps
           FROM reps WHERE ${istDay("created_at")} = $1::date`, [today]),
      ]);

    const by = (rows, key = "n") => new Map(rows.map((r) => [toDate(r.d), r[key]]));
    const R = new Map(repsByDay.map((r) => [toDate(r.d), r]));
    const G = new Map(guestsNew.map((r) => [toDate(r.d), r]));
    const W = by(walledByDay), M = by(mergedByDay), U = by(signups), D = by(dailies), FB = by(fb);
    const series = [];
    for (let i = 0; i < days; i++) {
      const d = addDays(start, i);
      const r = R.get(d) || {};
      series.push({
        date: d,
        reps: r.reps || 0,
        guestReps: r.guest_reps || 0,
        users: r.users || 0,
        guests: r.guests || 0,
        newGuests: G.get(d)?.n || 0,
        triedGuests: G.get(d)?.tried || 0,
        walled: W.get(d) || 0,
        signedIn: M.get(d) || 0,
        signups: U.get(d) || 0,
        dailies: D.get(d) || 0,
        feedback: FB.get(d) || 0,
      });
    }
    const totalReps = series.reduce((n, s) => n + s.reps, 0);
    res.json({
      days,
      from: start,
      to: today,
      today: { date: today, guests: todayOwners.guests, users: todayOwners.users, reps: todayOwners.reps },
      repsPerDay: Math.round(totalReps / days),
      series,
      cohort: { guests: cohort.guests, tried: cohort.tried, walled: cohort.walled, signedIn: cohort.signed_in },
      wall: {
        shown: wall.shown,
        converted: wall.converted,
        rate: wall.shown ? Math.round((wall.converted / wall.shown) * 100) : null,
        byWhy: wallWhy.map((w) => ({ why: w.why, shown: w.shown, converted: w.converted })),
      },
      topSkills: top.map((t) => {
        const s = getSkill(t.skill_id);
        return { skillId: t.skill_id, name: s?.name || t.skill_id, section: s?.section || null, reps: t.reps, right: t.right_n, people: t.people };
      }),
      feedback: {
        unread: fbTotals.unread,
        recent: fbTotals.recent,
        avgRating: fbTotals.avg_rating == null ? null : Math.round(fbTotals.avg_rating * 10) / 10,
      },
      flagsOpen: flagsOpen.n,
    });
  } catch (e) {
    next(e);
  }
});

// ── Feedback inbox ───────────────────────────────────────────────────────────
router.get("/feedback", async (req, res, next) => {
  try {
    const kind = ["general", "comeback", "topic"].includes(req.query.kind) ? req.query.kind : null;
    const status = req.query.status === "all" ? "all" : "unread";
    const where = [];
    const params = [];
    if (kind) where.push(`f.kind = $${params.push(kind)}`);
    if (status === "unread") where.push("f.read_at IS NULL");
    const w = where.length ? `WHERE ${where.join(" AND ")}` : "";
    const pg = page(req);
    const [rows, total, counts] = await Promise.all([
      db.all(
        `SELECT f.id, f.kind, f.route, f.skill_id, f.rating, f.body, f.contact, f.read_at, f.created_at,
                u.username, f.guest_id
         FROM feedback f LEFT JOIN users u ON u.id = f.user_id
         ${w} ORDER BY f.created_at DESC LIMIT ${PER} OFFSET ${(pg - 1) * PER}`, params),
      db.get(`SELECT COUNT(*) AS n FROM feedback f ${w}`, params),
      db.get(
        `SELECT COUNT(*) FILTER (WHERE read_at IS NULL) AS unread, COUNT(*) AS all_n,
                COUNT(*) FILTER (WHERE kind = 'comeback') AS comeback, COUNT(*) FILTER (WHERE kind = 'general') AS general
         FROM feedback`),
    ]);
    res.json({
      rows: rows.map((r) => ({
        id: Number(r.id), kind: r.kind, route: r.route, skillId: r.skill_id, skillName: r.skill_id ? skillName(r.skill_id) : null,
        rating: r.rating, body: r.body, contact: r.contact, readAt: r.read_at, createdAt: r.created_at,
        from: r.username || (r.guest_id ? `Guest ${String(r.guest_id).slice(0, 8)}` : "A deleted account"),
        guest: !r.username && !!r.guest_id,
      })),
      total: total.n,
      per: PER,
      counts: { unread: counts.unread, all: counts.all_n, comeback: counts.comeback, general: counts.general },
    });
  } catch (e) {
    next(e);
  }
});

router.post("/feedback/:id/read", async (req, res, next) => {
  try {
    const read = req.body?.read !== false;
    const r = await db.run(`UPDATE feedback SET read_at = ${read ? "COALESCE(read_at, NOW())" : "NULL"} WHERE id = $1`, [
      parseInt(req.params.id, 10) || 0,
    ]);
    if (!r.changes && !r.rowCount) return res.status(404).json({ error: "No such feedback" });
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

// ── Problem reports ──────────────────────────────────────────────────────────
// Reports on the same question: the same bank item, or the same skill,
// level and seed for a made-up one.
const SAME_Q = `((f.item_id IS NOT NULL AND g.item_id = f.item_id)
  OR (f.item_id IS NULL AND g.item_id IS NULL AND g.skill_id = f.skill_id
      AND g.level IS NOT DISTINCT FROM f.level AND g.seed IS NOT DISTINCT FROM f.seed))`;

router.get("/item-flags", async (req, res, next) => {
  try {
    const status = ["open", "resolved", "all"].includes(req.query.status) ? req.query.status : "open";
    const w = status === "all" ? "" : `WHERE f.status = '${status}'`;
    const pg = page(req);
    const [rows, counts] = await Promise.all([
      db.all(
        `SELECT f.*, u.username, rb.username AS resolved_by_name, r.response_json, r.is_correct, i.is_active AS item_active,
                (SELECT COUNT(*) FROM item_flags g WHERE g.id <> f.id AND ${SAME_Q}) AS others
         FROM item_flags f
         LEFT JOIN users u ON u.id = f.user_id
         LEFT JOIN users rb ON rb.id = f.resolved_by
         LEFT JOIN reps r ON r.id = f.rep_id
         LEFT JOIN items i ON i.id = f.item_id
         ${w} ORDER BY f.created_at DESC LIMIT ${PER} OFFSET ${(pg - 1) * PER}`),
      db.get(
        `SELECT COUNT(*) FILTER (WHERE status = 'open') AS open, COUNT(*) FILTER (WHERE status = 'resolved') AS resolved, COUNT(*) AS all_n
         FROM item_flags`),
    ]);
    const out = [];
    for (const f of rows) {
      const it = await daily.materialize({ skillId: f.skill_id, level: f.level, seed: f.seed, itemId: f.item_id }).catch(() => null);
      const q = shown(it);
      out.push({
        id: Number(f.id),
        repId: f.rep_id == null ? null : Number(f.rep_id),
        skillId: f.skill_id,
        skillName: skillName(f.skill_id),
        section: getSkill(f.skill_id)?.section || null,
        level: f.level,
        itemId: f.item_id,
        itemActive: f.item_active,
        context: f.context,
        reason: f.reason,
        reasonLabel: FLAG_REASONS[f.reason] || f.reason,
        note: f.note,
        status: f.status,
        resolution: f.resolution,
        resolvedBy: f.resolved_by_name,
        resolvedAt: f.resolved_at,
        createdAt: f.created_at,
        from: f.username || (f.guest_id ? `Guest ${String(f.guest_id).slice(0, 8)}` : "A deleted account"),
        others: f.others,
        question: q,
        theirAnswer: it && f.response_json ? safeAnswerText(it.format, it.prompt, f.response_json) : null,
        theyWereRight: f.is_correct,
      });
    }
    res.json({ rows: out, per: PER, counts: { open: counts.open, resolved: counts.resolved, all: counts.all_n } });
  } catch (e) {
    next(e);
  }
});

router.post("/item-flags/:id/resolve", async (req, res, next) => {
  try {
    const resolution = req.body?.resolution;
    if (!["fixed", "invalid", "turned_off"].includes(resolution)) return res.status(400).json({ error: "Pick how it was dealt with" });
    const f = await db.get("SELECT * FROM item_flags WHERE id = $1", [parseInt(req.params.id, 10) || 0]);
    if (!f) return res.status(404).json({ error: "No such report" });
    if (resolution === "turned_off" && !f.item_id) {
      return res.status(400).json({ error: "This question is made up from a seed, so it can't be switched off on its own. Fix the generator instead." });
    }
    const n = await db.transaction(async (c) => {
      if (resolution === "turned_off") {
        await c.query(
          "UPDATE items SET is_active = FALSE, turned_off_at = COALESCE(turned_off_at, NOW()), turned_off_by = $2 WHERE id = $1",
          [f.item_id, req.userId]
        );
      }
      // every open report on the same question is dealt with together
      const r = await c.query(
        `UPDATE item_flags g SET status = 'resolved', resolution = $2, resolved_by = $3, resolved_at = NOW()
         FROM item_flags f WHERE f.id = $1 AND (g.id = f.id OR (g.status = 'open' AND ${SAME_Q}))`,
        [f.id, resolution, req.userId]
      );
      return r.rowCount;
    });
    res.json({ ok: true, resolved: n });
  } catch (e) {
    next(e);
  }
});

router.post("/item-flags/:id/reopen", async (req, res, next) => {
  try {
    const r = await db.run(
      "UPDATE item_flags SET status = 'open', resolution = NULL, resolved_by = NULL, resolved_at = NULL WHERE id = $1",
      [parseInt(req.params.id, 10) || 0]
    );
    if (!r.changes && !r.rowCount) return res.status(404).json({ error: "No such report" });
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

// ── Bank items ───────────────────────────────────────────────────────────────
router.get("/items/skills", async (req, res, next) => {
  try {
    const rows = await db.all(
      `SELECT skill_id, COUNT(*) FILTER (WHERE is_active) AS active, COUNT(*) FILTER (WHERE NOT is_active) AS off
       FROM items GROUP BY skill_id`
    );
    const by = new Map(rows.map((r) => [r.skill_id, r]));
    res.json({
      skills: SKILLS.filter((s) => (s.kind === "bank" || s.written) && by.has(s.id)).map((s) => ({
        id: s.id, name: s.name, section: s.section, active: by.get(s.id).active, off: by.get(s.id).off,
      })),
    });
  } catch (e) {
    next(e);
  }
});

router.get("/items", async (req, res, next) => {
  try {
    const where = [];
    const params = [];
    if (req.query.skill) where.push(`i.skill_id = $${params.push(String(req.query.skill))}`);
    if (req.query.status === "active") where.push("i.is_active");
    if (req.query.status === "off") where.push("NOT i.is_active");
    const q = String(req.query.q || "").trim().slice(0, 100);
    if (q) {
      const n = Number(q);
      if (Number.isInteger(n) && n > 0) where.push(`(i.id = $${params.push(n)} OR i.payload_json::text ILIKE $${params.push(`%${q}%`)})`);
      else where.push(`i.payload_json::text ILIKE $${params.push(`%${q}%`)}`);
    }
    const w = where.length ? `WHERE ${where.join(" AND ")}` : "";
    const pg = page(req);
    const [rows, total] = await Promise.all([
      db.all(
        `SELECT i.id, i.skill_id, i.difficulty, i.format, i.source, i.pyq_ref, i.is_active, i.turned_off_at,
                i.payload_json, i.seed_key,
                (SELECT COUNT(*) FROM reps r WHERE r.item_id = i.id) AS reps,
                (SELECT COUNT(*) FROM reps r WHERE r.item_id = i.id AND r.is_correct) AS right_n,
                (SELECT COUNT(*) FROM item_flags f WHERE f.item_id = i.id AND f.status = 'open') AS flags
         FROM items i ${w} ORDER BY i.skill_id, i.id LIMIT ${PER} OFFSET ${(pg - 1) * PER}`, params),
      db.get(`SELECT COUNT(*) AS n FROM items i ${w}`, params),
    ]);
    res.json({
      rows: rows.map((r) => ({
        id: r.id, skillId: r.skill_id, skillName: skillName(r.skill_id), difficulty: r.difficulty, format: r.format,
        source: r.source, pyqRef: r.pyq_ref, active: r.is_active, turnedOffAt: r.turned_off_at,
        text: qText(r.payload_json), reps: r.reps, right: r.right_n, flags: r.flags,
      })),
      total: total.n,
      per: PER,
    });
  } catch (e) {
    next(e);
  }
});

router.get("/items/:id", async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10) || 0;
    const i = await db.get(
      `SELECT i.*, u.username AS turned_off_by_name FROM items i LEFT JOIN users u ON u.id = i.turned_off_by WHERE i.id = $1`, [id]);
    if (!i) return res.status(404).json({ error: "No such question" });
    const [stats, flags] = await Promise.all([
      db.get(
        `SELECT COUNT(*) AS reps, COUNT(*) FILTER (WHERE is_correct) AS right_n,
                percentile_cont(0.5) WITHIN GROUP (ORDER BY time_ms) AS median_ms
         FROM reps WHERE item_id = $1`, [id]),
      db.all(
        `SELECT f.id, f.reason, f.note, f.status, f.resolution, f.created_at, u.username
         FROM item_flags f LEFT JOIN users u ON u.id = f.user_id WHERE f.item_id = $1 ORDER BY f.created_at DESC LIMIT 50`, [id]),
    ]);
    res.json({
      item: {
        id: i.id, skillId: i.skill_id, skillName: skillName(i.skill_id), difficulty: i.difficulty, format: i.format,
        source: i.source, pyqRef: i.pyq_ref, seedKey: i.seed_key, active: i.is_active,
        turnedOffAt: i.turned_off_at, turnedOffBy: i.turned_off_by_name,
        prompt: i.payload_json, answer: i.answer_json, explanation: i.explanation_json,
        text: qText(i.payload_json), answerText: safeAnswerText(i.format, i.payload_json, i.answer_json),
      },
      stats: { reps: stats.reps, right: stats.right_n, medianMs: stats.median_ms == null ? null : Math.round(stats.median_ms) },
      flags: flags.map((f) => ({
        id: Number(f.id), reason: FLAG_REASONS[f.reason] || f.reason, note: f.note, status: f.status,
        resolution: f.resolution, createdAt: f.created_at, from: f.username || "A guest",
      })),
    });
  } catch (e) {
    next(e);
  }
});

router.post("/items/:id/active", async (req, res, next) => {
  try {
    const on = req.body?.active === true;
    const r = await db.run(
      on
        ? "UPDATE items SET is_active = TRUE, turned_off_at = NULL, turned_off_by = NULL WHERE id = $1"
        : "UPDATE items SET is_active = FALSE, turned_off_at = NOW(), turned_off_by = $2 WHERE id = $1",
      on ? [parseInt(req.params.id, 10) || 0] : [parseInt(req.params.id, 10) || 0, req.userId]
    );
    if (!r.changes && !r.rowCount) return res.status(404).json({ error: "No such question" });
    res.json({ ok: true, active: on });
  } catch (e) {
    next(e);
  }
});

// ── Daily schedule ───────────────────────────────────────────────────────────
const AHEAD = 7;

async function bankPool() {
  const rows = await db.all("SELECT id, skill_id, difficulty FROM items WHERE is_active ORDER BY id");
  const by = new Map();
  for (const r of rows) {
    if (!by.has(r.skill_id)) by.set(r.skill_id, []);
    by.get(r.skill_id).push(r);
  }
  return by;
}

// The skills a daily place can take: its section's, or QA's if the section
// has none (the same fallback compose uses).
function slotChoices(slot, pool) {
  let list = daily.eligible(daily.SLOTS[slot], pool);
  if (!list.length) list = daily.eligible("qa", pool);
  return list;
}
const dailyLevels = (skill) => [1, 2, 3, 4, 5].filter((l) => !isRapid(skill, l));

// The coming days as they'll be made: saved ones as they are, the rest
// composed in order, each seeing the days before it.
async function upcoming(today) {
  const saved = await db.all(
    "SELECT date, items_json, created_by FROM daily_challenges WHERE date > $1::date AND date <= $2::date",
    [today, addDays(today, AHEAD)]
  );
  const by = new Map(saved.map((r) => [toDate(r.date), r]));
  const planned = [];
  const out = [];
  for (let i = 1; i <= AHEAD; i++) {
    const date = addDays(today, i);
    const row = by.get(date);
    const items = row ? row.items_json : await daily.compose(date, planned);
    planned.push({ date, items_json: items });
    out.push({ date, items, saved: !!row, changed: !!row?.created_by });
  }
  return out;
}

async function scheduleView() {
  const today = istToday();
  await daily.getDaily(today, { create: true });
  const past = await db.all(
    "SELECT date, items_json, created_by FROM daily_challenges WHERE date >= $1::date AND date <= $2::date ORDER BY date",
    [addDays(today, -7), today]
  );
  const stats = await db.all(
    `SELECT date, slot, COUNT(*) AS answered, COUNT(*) FILTER (WHERE is_correct) AS right_n,
            percentile_cont(0.5) WITHIN GROUP (ORDER BY time_ms) AS median_ms
     FROM daily_answers WHERE date >= $1::date AND date <= $2::date GROUP BY date, slot`,
    [addDays(today, -7), today]
  );
  const completions = await db.all(
    "SELECT date, COUNT(*) AS n FROM daily_completions WHERE date >= $1::date AND date <= $2::date GROUP BY date",
    [addDays(today, -7), today]
  );
  const st = new Map(stats.map((s) => [`${toDate(s.date)}:${s.slot}`, s]));
  const done = new Map(completions.map((c) => [toDate(c.date), c.n]));
  const days = [
    ...past.map((r) => ({ date: toDate(r.date), items: r.items_json, saved: true, changed: !!r.created_by })),
    ...(await upcoming(today)),
  ];
  const out = [];
  for (const d of days) {
    const items = [];
    for (const ref of d.items) {
      const s = st.get(`${d.date}:${ref.slot}`);
      items.push({
        slot: ref.slot,
        section: ref.section,
        skillId: ref.skillId,
        name: skillName(ref.skillId),
        level: ref.level || null,
        itemId: ref.itemId || null,
        ...(await describe(ref)),
        stats: s ? { answered: s.answered, right: s.right_n, medianMs: Math.round(s.median_ms) } : null,
      });
    }
    out.push({
      date: d.date,
      when: d.date < today ? "past" : d.date === today ? "today" : "future",
      saved: d.saved,
      changed: d.changed,
      completed: done.get(d.date) || 0,
      items,
    });
  }
  const pool = await bankPool();
  const choices = daily.SLOTS.map((_, slot) =>
    slotChoices(slot, pool).map((s) => ({
      id: s.id, name: s.name, section: s.section, kind: s.kind,
      levels: s.kind === "levelled" ? dailyLevels(s) : null,
      items: s.kind === "bank" ? (pool.get(s.id) || []).length : null,
    }))
  );
  return { today, days: out, choices };
}

router.get("/daily-schedule", async (req, res, next) => {
  try {
    res.json(await scheduleView());
  } catch (e) {
    next(e);
  }
});

router.post("/daily-schedule/:date/slot/:slot", async (req, res, next) => {
  try {
    const { date } = req.params;
    const slot = Number(req.params.slot);
    const today = istToday();
    if (!isDate(date) || date <= today || date > addDays(today, AHEAD)) {
      return res.status(400).json({ error: `You can change the next ${AHEAD} days. Today's set is already out.` });
    }
    if (![0, 1, 2].includes(slot)) return res.status(400).json({ error: "No such place in the set" });
    const pool = await bankPool();
    const skill = getSkill(req.body?.skillId);
    if (!skill || !slotChoices(slot, pool).some((s) => s.id === skill.id)) {
      return res.status(400).json({ error: "That skill can't go in this place" });
    }
    const ref = { slot, section: daily.SLOTS[slot], skillId: skill.id };
    if (skill.kind === "levelled") {
      const level = Number(req.body.level);
      if (!dailyLevels(skill).includes(level)) return res.status(400).json({ error: "Pick a level this skill has (not a rapid-fire one)" });
      ref.level = level;
      ref.seed = newSeed();
    } else {
      const rows = pool.get(skill.id) || [];
      const wanted = req.body.itemId == null ? null : Number(req.body.itemId);
      const row = wanted == null ? makeRng(newSeed()).pick(rows) : rows.find((r) => r.id === wanted);
      if (!row) return res.status(400).json({ error: "That question isn't in this skill's bank, or it's switched off" });
      ref.itemId = row.id;
    }
    // the section is the skill's (a QA skill standing in for an empty section)
    ref.section = skill.section;

    const days = await upcoming(today);
    const day = days.find((d) => d.date === date);
    const items = day.items.map((it) => ({ ...it }));
    if (items.some((it) => it.slot !== slot && it.skillId === skill.id)) {
      return res.status(400).json({ error: "That skill is already in this day's set" });
    }
    const at = items.findIndex((it) => it.slot === slot);
    if (at === -1) items.push(ref);
    else items[at] = ref;
    items.sort((a, b) => a.slot - b.slot);
    await db.run(
      `INSERT INTO daily_challenges (date, items_json, created_by) VALUES ($1::date, $2, $3)
       ON CONFLICT (date) DO UPDATE SET items_json = EXCLUDED.items_json, created_by = EXCLUDED.created_by`,
      [date, JSON.stringify(items), req.userId]
    );
    res.json(await scheduleView());
  } catch (e) {
    next(e);
  }
});

router.delete("/daily-schedule/:date", async (req, res, next) => {
  try {
    const { date } = req.params;
    if (!isDate(date) || date <= istToday()) return res.status(400).json({ error: "Only a day that hasn't come yet can go back to automatic" });
    await db.run("DELETE FROM daily_challenges WHERE date = $1::date", [date]);
    res.json(await scheduleView());
  } catch (e) {
    next(e);
  }
});

// ── Sprints ──────────────────────────────────────────────────────────────────
function sprintState(s) {
  const now = Date.now();
  if (new Date(s.opensAt).getTime() > now) return "upcoming";
  if (new Date(s.closesAt).getTime() > now) return "open";
  return "closed";
}

router.get("/sprints", async (req, res, next) => {
  try {
    const today = istToday();
    const nextDate = S.isSunday(today) && new Date(S.windowFor(today).closesAt) > new Date() ? today : S.nextSunday(addDays(today, 1));
    const rows = await db.all(
      `SELECT s.*, COUNT(e.id) AS entries, COUNT(e.submitted_at) AS submitted,
              AVG(e.score) FILTER (WHERE e.score IS NOT NULL) AS avg_score, MAX(e.score) AS top_score
       FROM sprints s LEFT JOIN sprint_entries e ON e.sprint_id = s.id
       GROUP BY s.id ORDER BY s.sprint_date DESC LIMIT 30`
    );
    const list = rows.map((r) => {
      const s = { id: r.id, date: toDate(r.sprint_date), opensAt: r.opens_at, closesAt: r.closes_at, finalized: !!r.finalized_at };
      return {
        ...s,
        state: sprintState(s),
        entries: r.entries,
        submitted: r.submitted,
        avgScore: r.avg_score == null ? null : Math.round(r.avg_score * 10) / 10,
        topScore: r.top_score,
        items: r.items_json.map((it) => ({ i: it.i, section: it.section, skillId: it.skillId, name: skillName(it.skillId) })),
      };
    });
    const saved = list.find((s) => s.date === nextDate);
    let upcomingSet = null;
    if (!saved) {
      const items = await sprint.compose(nextDate);
      upcomingSet = { date: nextDate, saved: false, items: items.map((it) => ({ i: it.i, section: it.section, skillId: it.skillId, name: skillName(it.skillId) })) };
    }
    res.json({ next: nextDate, upcoming: upcomingSet, list });
  } catch (e) {
    next(e);
  }
});

async function sprintDetail(id) {
  const s = await sprint.byId(id);
  if (!s) return null;
  const entries = await db.all(
    `SELECT e.score, e.correct, e.wrong, e.skipped, e.time_ms, e.rank, e.started_at, e.submitted_at, e.marks_json, u.username
     FROM sprint_entries e LEFT JOIN users u ON u.id = e.user_id WHERE e.sprint_id = $1
     ORDER BY e.rank NULLS LAST, e.score DESC NULLS LAST, e.time_ms`, [id]);
  const items = [];
  for (const ref of s.items) {
    const marks = entries.map((e) => (e.marks_json || [])[ref.i]).filter(Boolean);
    items.push({
      i: ref.i, section: ref.section, skillId: ref.skillId, name: skillName(ref.skillId),
      level: ref.level || null, itemId: ref.itemId || null,
      ...(await describe(ref)),
      stats: { answered: marks.filter((m) => m.answered).length, right: marks.filter((m) => m.correct).length },
    });
  }
  return {
    sprint: { ...s, state: sprintState(s) },
    items,
    entries: entries.map((e) => ({
      username: e.username || "A deleted account", score: e.score, correct: e.correct, wrong: e.wrong, skipped: e.skipped,
      timeMs: e.time_ms, rank: e.rank, startedAt: e.started_at, submittedAt: e.submitted_at,
    })),
  };
}

router.get("/sprints/:id", async (req, res, next) => {
  try {
    const d = await sprintDetail(parseInt(req.params.id, 10) || 0);
    if (!d) return res.status(404).json({ error: "No such Sprint" });
    res.json(d);
  } catch (e) {
    next(e);
  }
});

// A new question in place i of a Sprint that hasn't opened: the same
// skill, a new seed or another bank question nobody has had in a daily
// or a Sprint. Saving the set early is fine: it's what would be made on
// the day, and dailies already skip Sprint questions.
router.post("/sprints/:date/swap/:i", async (req, res, next) => {
  try {
    const { date } = req.params;
    const i = Number(req.params.i);
    if (!isDate(date) || !S.isSunday(date)) return res.status(400).json({ error: "Sprints are on Sundays" });
    if (new Date(S.windowFor(date).opensAt) <= new Date()) {
      return res.status(400).json({ error: "This Sprint has opened, so its questions can't change now" });
    }
    const s = await sprint.forDate(date, { create: true });
    const items = s.items.map((it) => ({ ...it }));
    const ref = items.find((it) => it.i === i);
    if (!ref) return res.status(400).json({ error: "No such place in this Sprint" });
    const skill = getSkill(ref.skillId);
    if (skill.kind === "levelled") {
      ref.seed = newSeed();
    } else {
      const used = await sprint.usedBankItems();
      const rows = (await bankPool()).get(skill.id) || [];
      const fresh = rows.filter((r) => !used.has(r.id) && r.id !== ref.itemId);
      if (!fresh.length) return res.status(400).json({ error: "This skill has no other question left that hasn't been used" });
      ref.itemId = makeRng(newSeed()).pick(fresh).id;
    }
    await db.run("UPDATE sprints SET items_json = $2 WHERE id = $1 AND opens_at > NOW()", [s.id, JSON.stringify(items)]);
    sprint.forget(s.id);
    res.json(await sprintDetail(s.id));
  } catch (e) {
    next(e);
  }
});

// ── Generated questions (the admin's "try a level") ─────────────────────────
// Questions made by code, any skill and any level, shown as students see
// them. Nothing here writes a rep, points or progress.
const MAX_LEVEL = 5;
const SEED_MAX = 2 ** 32 - 1;

router.get("/generated/skills", (req, res) => {
  res.json({
    skills: SKILLS.filter((s) => s.kind === "levelled" && generatorFor(s.id)).map((s) => ({
      id: s.id, name: s.name, section: s.section, group: s.group,
      pars: [1, 2, 3, 4, 5].map((l) => parFor(s, l)),
      written: !!s.written,
      writtenCounts: s.written ? [1, 2, 3, 4, 5].map((l) => writtenSets(s.id).filter((w) => w.level === l).length) : null,
    })),
  });
});

function genArgs(body) {
  const skill = getSkill(String(body?.skillId || ""));
  const gen = skill && skill.kind === "levelled" ? generatorFor(skill.id) : null;
  const level = Number(body?.level);
  if (!gen) return { error: "That skill's questions don't come from code" };
  if (!Number.isInteger(level) || level < 1 || level > MAX_LEVEL) return { error: "Level is 1 to 5" };
  return { skill, gen, level };
}

router.post("/generated", (req, res, next) => {
  try {
    const a = genArgs(req.body);
    if (a.error) return res.status(400).json({ error: a.error });
    // a written skill: every written set at that level, in order
    const written = a.skill.written ? writtenSets(a.skill.id).filter((w) => w.level === a.level) : [];
    if (written.length) {
      return res.json({
        skillId: a.skill.id, level: a.level, par: parFor(a.skill, a.level), rapid: false, written: true,
        items: written.map((w) => ({
          seed: null, key: w.key, format: w.format, prompt: w.prompt, answer: w.answer,
          answerText: safeAnswerText(w.format, w.prompt, w.answer), explanation: w.explanation || null,
        })),
      });
    }
    const count = Math.min(10, Math.max(1, parseInt(req.body.count, 10) || 1));
    const seen = new Set();
    const items = [];
    for (let tries = 0; items.length < count && tries < count * 4; tries++) {
      const seed = newSeed();
      const it = generateItem(a.gen, a.level, seed);
      if (it.key && seen.has(it.key)) continue;
      seen.add(it.key);
      items.push({
        seed, key: it.key || null, format: it.format, prompt: it.prompt,
        answer: it.answer, answerText: safeAnswerText(it.format, it.prompt, it.answer), explanation: it.explanation || null,
      });
    }
    res.json({ skillId: a.skill.id, level: a.level, par: parFor(a.skill, a.level), rapid: isRapid(a.skill, a.level), items });
  } catch (e) {
    next(e);
  }
});

router.post("/generated/check", (req, res, next) => {
  try {
    const a = genArgs(req.body);
    if (a.error) return res.status(400).json({ error: a.error });
    let it;
    if (typeof req.body.key === "string" && a.skill.written) {
      it = writtenSets(a.skill.id).find((w) => w.key === req.body.key && w.level === a.level);
      if (!it) return res.status(400).json({ error: "No such set" });
    } else {
      const seed = Number(req.body.seed);
      if (!Number.isInteger(seed) || seed < 0 || seed > SEED_MAX) return res.status(400).json({ error: "Bad seed" });
      it = generateItem(a.gen, a.level, seed);
    }
    const result = check(it.format, it.answer, req.body.response);
    if (result.error) return res.status(400).json({ error: result.error });
    const body = {
      correct: result.ok, answer: it.answer, answerText: safeAnswerText(it.format, it.prompt, it.answer), explanation: it.explanation || null,
    };
    if (result.parts) body.parts = result.parts;
    res.json(body);
  } catch (e) {
    next(e);
  }
});

module.exports = router;
