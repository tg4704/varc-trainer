// The Weekly Sprint's API (MVP_PLAN.md §3.12).
//
//   GET  /api/sprint/current        what's on, when the next opens, the last one, and where you stand
//   GET  /api/sprint/past           closed Sprints, newest first, with your score
//   POST /api/sprint/:id/start      start (or carry on): the questions, your saved answers, your deadline
//   POST /api/sprint/:id/answer     { i, response } save an answer (response null clears it)
//   POST /api/sprint/:id/submit     hand in
//   GET  /api/sprint/:id/results    once it has closed: scores, ranks, the answers
//
// Entering needs an account. Nothing about right or wrong is shown until
// the Sprint closes at midnight, so nobody can pass answers on.
const { toIntId } = require("../lib/ids");
const express = require("express");
const router = express.Router();
const db = require("../db");
const { identify } = require("../lib/owner");
const { validateBody, z } = require("../lib/validate");
const { check, answerText } = require("../skills/formats");
const sprint = require("../skills/sprint");
const S = require("../skills/sprintMath");

const TOP = 50;

const responseSchema = z
  .object({
    index: z.number().int().optional(),
    value: z.union([z.string().max(40), z.number()]).optional(),
    yes: z.boolean().optional(),
    indices: z.array(z.number().int()).max(8).optional(),
    buckets: z.array(z.number().int()).max(8).optional(),
  })
  .nullable();
const answerSchema = z.object({ i: z.number().int().min(0).max(30), response: responseSchema });

const userOnly = (req, res) => {
  if (req.owner?.kind === "user") return false;
  res.status(401).json({ error: "Log in to enter the Sprint", reason: "login" });
  return true;
};

async function entryFor(sprintId, userId) {
  return db.get("SELECT * FROM sprint_entries WHERE sprint_id = $1 AND user_id = $2", [sprintId, userId]);
}

const isOpen = (s, now = new Date()) => new Date(s.opensAt) <= now && now < new Date(s.closesAt);
const answeredCount = (answers) => Object.values(answers || {}).filter(S.isAnswered).length;

// Where a user stands in a Sprint: not started, running, or handed in
// (which includes running out of time).
function stateOf(entry, now = new Date()) {
  if (!entry) return { state: "none" };
  const handedIn = !!entry.submitted_at || new Date(entry.deadline_at) <= now;
  return {
    state: handedIn ? "submitted" : "running",
    deadline: entry.deadline_at,
    answered: answeredCount(entry.answers_json),
  };
}

const brief = (s, extra = {}) => s && { id: s.id, date: s.date, opensAt: s.opensAt, closesAt: s.closesAt, ...extra };

router.get("/current", identify, async (req, res, next) => {
  try {
    const { open, next: upcoming, last } = await sprint.current();
    if (last && !last.finalized) await sprint.finalize(last);
    const userId = req.owner?.kind === "user" ? req.owner.userId : null;
    let me = null;
    if (open && userId) me = stateOf(await entryFor(open.id, userId));
    let lastMe = null;
    if (last && userId) {
      const e = await entryFor(last.id, userId);
      if (e) lastMe = { score: e.score, rank: e.rank };
    }
    const entrants = open ? (await db.get("SELECT COUNT(*) AS n FROM sprint_entries WHERE sprint_id = $1", [open.id])).n : 0;
    res.json({
      viewer: req.owner?.kind || "guest",
      now: new Date(),
      minutes: S.MINUTES,
      open: brief(open, { entrants }),
      me,
      next: upcoming,
      last: brief(last, { me: lastMe }),
    });
  } catch (e) {
    next(e);
  }
});

router.get("/past", identify, async (req, res, next) => {
  try {
    const userId = req.owner?.kind === "user" ? req.owner.userId : null;
    const rows = await db.all(
      `SELECT s.id, s.sprint_date::text AS date,
              (SELECT COUNT(*) FROM sprint_entries e WHERE e.sprint_id = s.id) AS entrants,
              me.score, me.rank
         FROM sprints s
         LEFT JOIN sprint_entries me ON me.sprint_id = s.id AND me.user_id = $1
        WHERE s.closes_at <= NOW()
        ORDER BY s.closes_at DESC LIMIT 20`,
      [userId]
    );
    res.json({ sprints: rows.map((r) => ({ id: r.id, date: r.date, entrants: r.entrants, me: r.score === null ? null : { score: r.score, rank: r.rank } })) });
  } catch (e) {
    next(e);
  }
});

async function load(req, res) {
  const id = toIntId(req.params.id);
  const s = id ? await sprint.byId(id) : null;
  if (!s) {
    res.status(404).json({ error: "There's no Sprint with that number" });
    return null;
  }
  return s;
}

router.post("/:id/start", identify, async (req, res, next) => {
  try {
    if (userOnly(req, res)) return;
    const s = await load(req, res);
    if (!s) return;
    const now = new Date();
    let entry = await entryFor(s.id, req.owner.userId);
    if (!entry) {
      if (!isOpen(s, now)) {
        return res.status(409).json({ error: now < new Date(s.opensAt) ? "This Sprint hasn't opened yet" : "This Sprint has closed", reason: "closed" });
      }
      await db.run(
        `INSERT INTO sprint_entries (sprint_id, user_id, started_at, deadline_at) VALUES ($1, $2, $3, $4)
         ON CONFLICT (sprint_id, user_id) DO NOTHING`,
        [s.id, req.owner.userId, now, S.deadlineFor(now, s.closesAt)]
      );
      entry = await entryFor(s.id, req.owner.userId);
    }
    const st = stateOf(entry, now);
    if (st.state === "submitted") return res.status(409).json({ error: "You've handed this one in", reason: "submitted" });
    const items = await sprint.itemsFor(s);
    res.json({
      sprint: brief(s),
      now,
      startedAt: entry.started_at,
      deadline: entry.deadline_at,
      items: items.map(sprint.publicItem),
      answers: entry.answers_json || {},
    });
  } catch (e) {
    next(e);
  }
});

router.post("/:id/answer", identify, validateBody(answerSchema), async (req, res, next) => {
  try {
    if (userOnly(req, res)) return;
    const s = await load(req, res);
    if (!s) return;
    const entry = await entryFor(s.id, req.owner.userId);
    if (!entry) return res.status(409).json({ error: "Start the Sprint first", reason: "none" });
    if (entry.submitted_at) return res.status(409).json({ error: "You've handed this one in", reason: "submitted" });
    if (Date.now() > new Date(entry.deadline_at).getTime() + S.GRACE_MS) {
      return res.status(409).json({ error: "Time's up. Your saved answers are in.", reason: "time" });
    }
    const items = await sprint.itemsFor(s);
    const { i, response } = req.body;
    const item = items[i];
    if (!item) return res.status(400).json({ error: "There's no question with that number" });

    if (response === null || !S.isAnswered(response)) {
      await db.run("UPDATE sprint_entries SET answers_json = answers_json - $2 WHERE id = $1", [entry.id, String(i)]);
      return res.json({ ok: true, cleared: true });
    }
    // checks the answer fits the question (a 4-digit order, a number); says
    // nothing about whether it's right
    const r = check(item.format, item.answer, response);
    if (r.error) return res.status(400).json({ error: r.error });
    await db.run(
      "UPDATE sprint_entries SET answers_json = jsonb_set(answers_json, ARRAY[$2], $3::jsonb) WHERE id = $1",
      [entry.id, String(i), JSON.stringify(r.response)]
    );
    res.json({ ok: true, saved: r.response });
  } catch (e) {
    next(e);
  }
});

router.post("/:id/submit", identify, async (req, res, next) => {
  try {
    if (userOnly(req, res)) return;
    const s = await load(req, res);
    if (!s) return;
    const entry = await entryFor(s.id, req.owner.userId);
    if (!entry) return res.status(409).json({ error: "Start the Sprint first", reason: "none" });
    if (entry.submitted_at) return res.json({ ok: true, already: true, answered: answeredCount(entry.answers_json) });
    const items = await sprint.itemsFor(s);
    await sprint.closeEntry((t, p) => db.run(t, p), entry, items, new Date());
    res.json({ ok: true, answered: answeredCount(entry.answers_json), closesAt: s.closesAt });
  } catch (e) {
    next(e);
  }
});

router.get("/:id/results", identify, async (req, res, next) => {
  try {
    const s = await load(req, res);
    if (!s) return;
    if (new Date(s.closesAt) > new Date()) {
      return res.status(403).json({ error: "Results open when the Sprint closes, at midnight.", reason: "open", closesAt: s.closesAt });
    }
    if (!s.finalized) await sprint.finalize(s);
    const items = await sprint.itemsFor(s);
    const user = req.owner?.kind === "user" ? req.owner.userId : null;

    const entries = await db.all(
      `SELECT e.user_id, e.score, e.correct, e.wrong, e.skipped, e.time_ms, e.rank, e.marks_json,
              u.username, u.hide_from_leaderboards AS hidden
         FROM sprint_entries e JOIN users u ON u.id = e.user_id
        WHERE e.sprint_id = $1 AND e.score IS NOT NULL
        ORDER BY e.rank, u.username`,
      [s.id]
    );
    const took = entries.filter((e) => (e.marks_json || []).some((p) => p.answered));
    const pct = items.map((_, i) => {
      const n = took.length;
      const right = took.filter((e) => e.marks_json?.[i]?.correct).length;
      return n ? Math.round((100 * right) / n) : null;
    });
    const visible = entries.filter((e) => !e.hidden);
    const row = (e) => ({ rank: e.rank, username: e.username, score: e.score, correct: e.correct, wrong: e.wrong, timeMs: e.time_ms, me: e.user_id === user });

    let me = null;
    if (user) {
      const e = await entryFor(s.id, user);
      if (e && e.score !== null) {
        const pts = await db.all("SELECT delta, ref FROM points_ledger WHERE user_id = $1 AND reason = 'sprint' AND ref LIKE $2", [user, `${s.id}:%`]);
        me = {
          score: e.score, rank: e.rank, correct: e.correct, wrong: e.wrong, skipped: e.skipped, timeMs: e.time_ms,
          of: entries.length, hidden: !!entries.find((x) => x.user_id === user)?.hidden,
          points: pts.reduce((a, p) => a + p.delta, 0),
          per: items.map((it, i) => {
            const r = e.answers_json?.[i];
            const m = e.marks_json?.[i] || { answered: false, correct: false, marks: 0 };
            // per-part ticks for the sets (which statements you sorted right)
            let parts = null;
            if (m.answered) {
              try {
                parts = check(it.format, it.answer, r).parts || null;
              } catch { /* no parts */ }
            }
            return { ...m, parts, response: r || null, responseText: S.isAnswered(r) ? safeText(it, r) : null };
          }),
        };
      }
    }

    res.json({
      viewer: req.owner?.kind || "guest",
      sprint: brief(s, { entrants: entries.length }),
      items: items.map((it, i) => ({
        i, section: it.section, skillId: it.skillId, name: it.name, format: it.format, pctRight: pct[i],
        // the questions and answers are for signed-in users (D5)
        ...(user ? { prompt: it.prompt, answer: it.answer, answerText: answerText(it.format, it.prompt, it.answer), explanation: it.explanation || null } : {}),
      })),
      me,
      board: { total: visible.length, rows: visible.slice(0, TOP).map(row) },
    });
  } catch (e) {
    next(e);
  }
});

// A saved answer in words. Typed answers are stored as { value }, which
// answerText reads differently for numbers and orders.
function safeText(item, response) {
  try {
    if (item.format === "tita-number") return String(response.value);
    if (item.format === "sequence") return String(response.value);
    return answerText(item.format, item.prompt, response);
  } catch {
    return null;
  }
}

module.exports = router;
