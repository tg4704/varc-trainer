// Mixed sets (skills/mixed.js): ten questions across the skills someone has
// mastered, against one clock. For signed-in users.
//
//   GET  /api/mixed              where you stand: steps, the set that's running, past sets
//   POST /api/mixed/start        { step? } start one, or carry on with the one running
//   POST /api/mixed/:id/answer   { i, response } save an answer (null clears it)
//   POST /api/mixed/:id/submit   hand in
//   GET  /api/mixed/:id          the questions while it runs, the marked set after
const express = require("express");
const router = express.Router();
const db = require("../db");
const { toIntId } = require("../lib/ids");
const { identify } = require("../lib/owner");
const { validateBody, z } = require("../lib/validate");
const { check, answerText, saidText } = require("../skills/formats");
const mixed = require("../skills/mixed");
const M = require("../skills/mixedMath");
const S = require("../skills/sprintMath");

const answerSchema = z.object({
  i: z.number().int().min(0).max(30),
  response: z
    .object({
      index: z.number().int().optional(),
      value: z.union([z.string().max(40), z.number()]).optional(),
      yes: z.boolean().optional(),
      indices: z.array(z.number().int()).max(8).optional(),
      buckets: z.array(z.number().int()).max(8).optional(),
    })
    .nullable(),
});
const startSchema = z.object({ step: z.number().int().min(1).max(M.STEPS).optional() });

router.use(identify, (req, res, next) => {
  if (req.owner?.kind === "user") return next();
  res.status(401).json({ error: "Log in to try a mixed set", reason: "login" });
});

const answeredCount = (a) => Object.values(a || {}).filter(S.isAnswered).length;

router.get("/", async (req, res, next) => {
  try {
    const userId = req.owner.userId;
    const running = await mixed.running(userId);
    const [skills, step, past] = await Promise.all([
      mixed.topSkills(userId),
      mixed.openStep(userId),
      db.all(
        `SELECT id, step, submitted_at AS at, correct, wrong, skipped, time_ms AS "timeMs", passed
         FROM mixed_sets WHERE user_id = $1 AND submitted_at IS NOT NULL ORDER BY id DESC LIMIT 10`,
        [userId]
      ),
    ]);
    res.json({
      size: M.SIZE,
      need: M.NEED,
      minSkills: M.MIN_SKILLS,
      pace: M.PACE,
      points: M.STEP_POINTS,
      skills: skills.map((s) => ({ id: s.id, name: s.name, section: s.section })),
      cleared: step.cleared,
      open: step.open,
      running: running && { id: running.id, step: running.step, deadline: running.deadline_at, answered: answeredCount(running.answers_json) },
      past,
    });
  } catch (e) {
    next(e);
  }
});

router.post("/start", validateBody(startSchema), async (req, res, next) => {
  try {
    const r = await mixed.start(req.owner.userId, req.body.step);
    if (r.error || !r.set) return res.status(409).json({ error: r.error || "That didn't start. Try again." });
    res.json({ id: r.set.id });
  } catch (e) {
    next(e);
  }
});

async function load(req, res) {
  const id = toIntId(req.params.id);
  const set = id ? await mixed.byId(id, req.owner.userId) : null;
  if (!set) res.status(404).json({ error: "There's no set with that number" });
  return set;
}

router.post("/:id/answer", validateBody(answerSchema), async (req, res, next) => {
  try {
    const set = await load(req, res);
    if (!set) return;
    if (set.submitted_at) return res.status(409).json({ error: "You've handed this one in", reason: "submitted" });
    if (Date.now() > new Date(set.deadline_at).getTime() + S.GRACE_MS) {
      return res.status(409).json({ error: "Time's up. Your saved answers are in.", reason: "time" });
    }
    const { i, response } = req.body;
    const item = (await mixed.itemsFor(set))[i];
    if (!item) return res.status(400).json({ error: "There's no question with that number" });
    if (!S.isAnswered(response)) {
      await db.run("UPDATE mixed_sets SET answers_json = answers_json - $2 WHERE id = $1 AND submitted_at IS NULL", [set.id, String(i)]);
      return res.json({ ok: true, cleared: true });
    }
    const r = check(item.format, item.answer, response);
    if (r.error) return res.status(400).json({ error: r.error });
    await db.run(
      "UPDATE mixed_sets SET answers_json = jsonb_set(answers_json, ARRAY[$2], $3::jsonb) WHERE id = $1 AND submitted_at IS NULL",
      [set.id, String(i), JSON.stringify(r.response)]
    );
    res.json({ ok: true, saved: r.response });
  } catch (e) {
    next(e);
  }
});

router.post("/:id/submit", async (req, res, next) => {
  try {
    const set = await load(req, res);
    if (!set) return;
    const done = set.submitted_at ? set : await mixed.close(set);
    res.json({ ok: true, answered: answeredCount(done.answers_json) });
  } catch (e) {
    next(e);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    let set = await load(req, res);
    if (!set) return;
    const items = await mixed.itemsFor(set);
    if (!set.submitted_at) {
      if (Date.now() <= new Date(set.deadline_at).getTime() + S.GRACE_MS) {
        return res.json({
          state: "running",
          id: set.id,
          step: set.step,
          now: new Date(),
          deadline: set.deadline_at,
          items: items.map(({ i, section, skillId, name, format, prompt, par }) => ({ i, section, skillId, name, format, prompt, par })),
          answers: set.answers_json || {},
        });
      }
      set = await mixed.close(set, set.deadline_at);
    }
    // points came with it if this was the first set to clear the step
    const first = set.passed
      ? await db.get("SELECT id FROM mixed_sets WHERE user_id = $1 AND step = $2 AND passed ORDER BY id LIMIT 1", [set.user_id, set.step])
      : null;
    res.json({
      state: "done",
      id: set.id,
      step: set.step,
      steps: M.STEPS,
      need: M.NEED,
      passed: set.passed,
      correct: set.correct,
      wrong: set.wrong,
      skipped: set.skipped,
      timeMs: set.time_ms,
      clockMs: new Date(set.deadline_at) - new Date(set.started_at),
      points: first?.id === set.id ? M.STEP_POINTS : 0,
      items: items.map((it, i) => {
        const r = set.answers_json?.[i];
        const m = set.marks_json?.[i] || { answered: false, correct: false };
        let parts = null;
        if (m.answered) {
          try { parts = check(it.format, it.answer, r).parts || null; } catch { /* no parts */ }
        }
        return {
          i, section: it.section, skillId: it.skillId, name: it.name, format: it.format, prompt: it.prompt,
          answer: it.answer, answerText: it.answer?.index === -1 ? "" : answerText(it.format, it.prompt, it.answer), explanation: it.explanation || null,
          mine: { ...m, parts, response: r || null, responseText: S.isAnswered(r) ? saidText(it, r) : null },
        };
      }),
    });
  } catch (e) {
    next(e);
  }
});

module.exports = router;
