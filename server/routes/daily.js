// The Daily Three's API (MVP_PLAN.md §3.6, §3.20).
//
//   GET  /api/daily/today         today's three items and how you did on each
//   GET  /api/daily/past          the last 60 days' sets, with how you did
//   GET  /api/daily/:date         a past day's set (only if there was one)
//   POST /api/daily/start         { slot } → the question and its rep token
//   POST /api/daily/answer        { token, response, timeMs } → right or
//                                 wrong, how today's solvers did, and for
//                                 signed-in users the answer and working
//
// One try per item. Answers are checked on the server like drills; a guest
// gets right or wrong only (D5). Finishing all three marks the streak day.
const express = require("express");
const router = express.Router();
const db = require("../db");
const funnel = require("../skills/funnel");
const { identify, requireOwner, ownerCols, ownerWhere } = require("../lib/owner");
const { validateBody, z } = require("../lib/validate");
const repToken = require("../lib/repToken");
const { getSkill } = require("../skills/registry");
const { check, answerText } = require("../skills/formats");
const { getDaily, materialize, estimate } = require("../skills/daily");
const streaks = require("../skills/streaks");
const points = require("../skills/points");
const badges = require("../skills/badges");
const { repTime } = require("../lib/repTime");

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const startSchema = z.object({ slot: z.number().int().min(0).max(2) });
const answerSchema = z.object({
  token: z.string().min(10).max(700),
  response: z.object({
    index: z.number().int().optional(),
    value: z.union([z.string().max(40), z.number()]).optional(),
    yes: z.boolean().optional(),
    indices: z.array(z.number().int()).max(6).optional(),
    buckets: z.array(z.number().int()).max(8).optional(),
  }),
  timeMs: z.number().int().min(0).max(24 * 60 * 60 * 1000).optional(),
});

// How everyone who answered this item today did. Only shown once you've
// answered it yourself.
async function slotStats(date, slot) {
  const row = await db.get(
    `SELECT COUNT(*) AS n, COUNT(*) FILTER (WHERE is_correct) AS r,
            percentile_cont(0.5) WITHIN GROUP (ORDER BY time_ms) AS med
     FROM daily_answers WHERE date = $1::date AND slot = $2`,
    [date, slot]
  );
  if (!row.n) return null;
  return { solvers: row.n, pctRight: Math.round((100 * row.r) / row.n), medianMs: Math.round(row.med) };
}

const solution = (item) => ({
  answer: item.answer,
  answerText: answerText(item.format, item.prompt, item.answer),
  explanation: item.explanation || null,
});

async function myAnswers(owner, date) {
  if (!owner) return new Map();
  const w = ownerWhere(owner, 1);
  const rows = await db.all(
    `SELECT slot, is_correct, time_ms, rep_id FROM daily_answers WHERE ${w.sql} AND date = $2::date`,
    [w.param, date]
  );
  return new Map(rows.map((r) => [r.slot, r]));
}

// The set as the client sees it: what each item is, and for the ones you've
// done, how you did and how everyone else did.
async function describeSet(daily, owner, { today }) {
  const mine = await myAnswers(owner, daily.date);
  const items = [];
  for (const ref of daily.items) {
    const skill = getSkill(ref.skillId);
    const item = await materialize(ref);
    const a = mine.get(ref.slot);
    const entry = {
      slot: ref.slot,
      section: ref.section,
      skillId: ref.skillId,
      name: skill ? skill.name : ref.skillId,
      est: item ? estimate(item.par) : null,
      par: item ? item.par : null,
      done: !!a,
      correct: a ? a.is_correct : null,
      timeMs: a ? a.time_ms : null,
    };
    if (a || !today) entry.stats = await slotStats(daily.date, ref.slot);
    // once answered (or once the day is over), signed-in users can look at
    // the question again with its answer
    if (item && owner?.kind === "user" && (a || !today)) {
      entry.question = { format: item.format, prompt: item.prompt, response: null, ...solution(item) };
      if (a?.rep_id) {
        const rep = await db.get("SELECT response_json FROM reps WHERE id = $1", [a.rep_id]);
        entry.question.response = rep?.response_json || null;
      }
    }
    items.push(entry);
  }
  return { date: daily.date, today, items, completed: items.length > 0 && items.every((i) => i.done) };
}

router.get("/today", identify, async (req, res, next) => {
  try {
    const date = streaks.istToday();
    const daily = await getDaily(date, { create: true });
    if (!daily) return res.status(503).json({ error: "Today's set isn't ready. Try again in a minute." });
    res.json(await describeSet(daily, req.owner, { today: true }));
  } catch (e) {
    next(e);
  }
});

// Past sets, newest first, with how you did on each (for "Earlier sets").
router.get("/past", identify, async (req, res, next) => {
  try {
    const today = streaks.istToday();
    await getDaily(today, { create: true });
    const days = await db.all(
      `SELECT date::text AS date, items_json FROM daily_challenges WHERE date <= $1::date ORDER BY date DESC LIMIT 60`,
      [today]
    );
    let mine = [];
    if (req.owner) {
      const w = ownerWhere(req.owner, 1);
      mine = await db.all(
        `SELECT date::text AS date, COUNT(*) AS done, COUNT(*) FILTER (WHERE is_correct) AS right_
           FROM daily_answers WHERE ${w.sql} AND date >= $2::date GROUP BY date`,
        [w.param, days.length ? days[days.length - 1].date : today]
      );
    }
    const by = new Map(mine.map((m) => [m.date, m]));
    res.json({
      today,
      days: days.map((d) => ({
        date: d.date,
        today: d.date === today,
        items: (d.items_json || []).map((ref) => ({ slot: ref.slot, section: ref.section, name: getSkill(ref.skillId)?.name || ref.skillId })),
        done: by.get(d.date)?.done || 0,
        right: by.get(d.date)?.right_ || 0,
      })),
    });
  } catch (e) {
    next(e);
  }
});

router.get("/:date", identify, async (req, res, next) => {
  try {
    const date = req.params.date;
    if (!DATE_RE.test(date)) return res.status(400).json({ error: "That isn't a date" });
    const today = streaks.istToday();
    if (date > today) return res.status(404).json({ error: "That day's set isn't out yet" });
    const daily = await getDaily(date, { create: date === today });
    if (!daily) return res.status(404).json({ error: "There was no daily set that day" });
    res.json(await describeSet(daily, req.owner, { today: date === today }));
  } catch (e) {
    next(e);
  }
});

router.post("/start", identify, requireOwner, validateBody(startSchema), async (req, res, next) => {
  try {
    const date = streaks.istToday();
    const daily = await getDaily(date, { create: true });
    const ref = daily?.items.find((i) => i.slot === req.body.slot);
    if (!ref) return res.status(404).json({ error: "No such item in today's set" });
    const mine = await myAnswers(req.owner, date);
    if (mine.has(ref.slot)) return res.status(409).json({ error: "You've already answered this one today", answered: true });
    const item = await materialize(ref);
    if (!item) return res.status(409).json({ error: "This question can't be loaded right now" });
    const { token } = repToken.issue({
      s: ref.skillId,
      l: ref.level || null,
      r: ref.seed ?? null,
      i: ref.itemId || null,
      c: "daily",
      d: date,
      k: ref.slot,
    });
    res.json({ token, slot: ref.slot, section: ref.section, skillId: ref.skillId, format: item.format, prompt: item.prompt, par: item.par });
  } catch (e) {
    next(e);
  }
});

router.post("/answer", identify, requireOwner, validateBody(answerSchema), async (req, res, next) => {
  try {
    const p = repToken.verify(req.body.token);
    if (!p || p.c !== "daily" || !DATE_RE.test(p.d || "")) {
      return res.status(400).json({ error: "This question has expired. Open it again.", expired: true });
    }
    const owner = req.owner;
    const today = streaks.istToday();
    if (p.d !== today) return res.status(410).json({ error: "That daily closed at midnight. Today's set is ready.", closed: true });

    const daily = await getDaily(today);
    const ref = daily?.items.find((i) => i.slot === p.k);
    if (!ref || ref.skillId !== p.s) return res.status(400).json({ error: "That question isn't in today's set" });
    const item = await materialize(ref);
    if (!item) return res.status(400).json({ error: "That question can't be found any more" });

    const result = check(item.format, item.answer, req.body.response);
    if (result.error) return res.status(400).json({ error: result.error });

    const elapsed = Math.max(0, Date.now() - p.t);
    // the question goes on screen as soon as it's handed out, so the browser's
    // time has to be close to ours
    const timeMs = repTime(req.body.timeMs, elapsed, { maxGapMs: 10000 });
    const [u, g] = ownerCols(owner);

    // The rep, the daily answer and, on the last one, the finished day go in
    // together or not at all, so a failure can't cost anyone a streak day.
    // The lock is for two answers arriving at once: without it each could
    // miss the other and neither would finish the day.
    let finished = null; // { correct } when this answer completes the day
    const saved = await db.transaction(async (c) => {
      await c.query("SELECT pg_advisory_xact_lock(hashtext($1))", [`daily:${u ?? g}:${today}`]);
      const rep = await c.query(
        `INSERT INTO reps (user_id, guest_id, skill_id, level, item_id, seed, context, response_json, is_correct, time_ms, token_nonce)
         VALUES ($1, $2, $3, $4, $5, $6, 'daily', $7, $8, $9, $10)
         ON CONFLICT (token_nonce) DO NOTHING RETURNING id`,
        [u, g, ref.skillId, ref.level || null, ref.itemId || null, ref.seed ?? null, JSON.stringify(result.response), result.ok, timeMs, p.n]
      );
      if (!rep.rowCount) return null;
      const ans = await c.query(
        `INSERT INTO daily_answers (user_id, guest_id, date, slot, rep_id, is_correct, time_ms)
         VALUES ($1, $2, $3::date, $4, $5, $6, $7) ON CONFLICT DO NOTHING RETURNING id`,
        [u, g, today, ref.slot, rep.rows[0].id, result.ok, timeMs]
      );
      if (!ans.rowCount) throw Object.assign(new Error("already answered"), { status: 409 });
      const w = ownerWhere(owner, 1);
      const done = (await c.query(`SELECT is_correct FROM daily_answers WHERE ${w.sql} AND date = $2::date`, [w.param, today])).rows;
      if (done.length >= daily.items.length) {
        const correct = done.filter((r) => r.is_correct).length;
        const day = await c.query(
          `INSERT INTO daily_completions (user_id, guest_id, date, correct_count) VALUES ($1, $2, $3::date, $4) ON CONFLICT DO NOTHING`,
          [u, g, today, correct]
        );
        if (day.rowCount) finished = { correct };
      }
      return Number(rep.rows[0].id);
    }).catch((e) => {
      if (e.status === 409) return null;
      throw e;
    });
    if (!saved) return res.status(409).json({ error: "You've already answered this one today", answered: true });
    funnel.noteFirstRep(owner);

    // It's all saved. Points and badges come after, and if they fail the
    // answer still goes back: an error here would send the person round to
    // "you've already answered this".
    let earned = 0;
    const newBadges = [];
    let completed = null;
    let stats = null;
    try {
      if (result.ok) earned += await points.awardRep(owner, saved);
      newBadges.push(...(await badges.award(owner, ["rep"], {})));
      if (finished) {
        earned += await points.awardDaily(owner, today, finished.correct);
        const s = await streaks.summary(owner, today);
        completed = { correct: finished.correct, of: daily.items.length, streak: s.current };
        earned += await points.awardStreakMilestones(owner, s.current, s.runStart, streaks.MILESTONES);
        newBadges.push(...(await badges.award(owner, ["daily"], { streak: s.current, date: today })));
      }
      stats = await slotStats(today, ref.slot);
    } catch (err) {
      console.error("[daily] after-answer step failed", { repId: saved, slot: ref.slot }, err);
    }

    const body = {
      repId: saved,
      slot: ref.slot,
      correct: result.ok,
      timeMs,
      points: earned,
      stats,
      completed,
      badges: newBadges,
    };
    if (result.parts) body.parts = result.parts;
    if (owner.kind === "user") Object.assign(body, solution(item));
    res.json(body);
  } catch (e) {
    next(e);
  }
});

module.exports = router;
