// The drill runner's API (MVP_PLAN.md §3.4, §3.5, §3.20).
//
//   POST /api/drill/:skillId/next   a question and its signed rep token,
//                                   or { gated: true } past a guest's limit
//   POST /api/drill/answer          check one answer; users also get the
//                                   answer and the working; guests do too on
//                                   the first skill they try, then only ✓/✗
//   GET  /api/drill/reveal?repIds=  after logging in: the answers and the
//                                   working for reps made as a guest
//
// Answers are always checked here. The client never gets an answer before it
// submits. A guest gets the answers for the first skill they practise, so they
// see what Graspr teaches before it asks them to log in (D5, changed 23 Dec).
const { PG_INT_MAX } = require("../lib/ids");
const express = require("express");
const router = express.Router();
const db = require("../db");
const { identify, requireOwner, ownerCols, ownerWhere } = require("../lib/owner");
const { validateBody, z } = require("../lib/validate");
const repToken = require("../lib/repToken");
const { newSeed } = require("../lib/rng");
const { generateItem } = require("../skills/itemCache");
const { getSkill, generatorFor, parFor, isRapid, guestLimit, guestOpen } = require("../skills/registry");
const { check, answerText } = require("../skills/formats");
const { pickItem } = require("../skills/bank");
const { readyToLevelUp, isMastered, MAX_LEVEL } = require("../skills/levels");
const points = require("../skills/points");
const badges = require("../skills/badges");
const { guestUsage, guestSeesAnswers } = require("./skills");
const { repTime } = require("../lib/repTime");
const { reservedItems } = require("../skills/reserved");
const funnel = require("../skills/funnel");
const streaks = require("../skills/streaks");
const sharpness = require("../skills/sharpness");

const CHECK_POINTS = 5; // a Keep sharp check on a skill that was due or rusty
const SHARP_POINTS = 10; // earning the Sharp mark (once per skill)

const nextSchema = z.object({
  level: z.number().int().min(1).max(MAX_LEVEL).optional(),
  // keys of the generated items already in this drill, so it doesn't repeat
  avoid: z.array(z.string().max(40)).max(30).optional(),
  // ids of the bank items already handed out in this drill
  exclude: z.array(z.number().int().positive().max(PG_INT_MAX)).max(50).optional(),
});

const answerSchema = z.object({
  token: z.string().min(10).max(600),
  response: z.object({
    index: z.number().int().optional(),
    value: z.union([z.string().max(40), z.number()]).optional(),
    yes: z.boolean().optional(),
    // a DILR set's questions, or a statement-sorting item's boxes (M6)
    indices: z.array(z.number().int()).max(6).optional(),
    buckets: z.array(z.number().int()).max(8).optional(),
  }),
  timeMs: z.number().int().min(0).max(24 * 60 * 60 * 1000).optional(),
});

async function skillRow(owner, skillId) {
  const w = ownerWhere(owner, 1);
  return db.get(`SELECT * FROM user_skills WHERE ${w.sql} AND skill_id = $2`, [w.param, skillId]);
}

// Rebuild what a token points at: a generated item from its seed, or a
// written item from its row.
async function rebuild(p) {
  if (p.i) {
    const row = await db.get("SELECT id, format, payload_json, answer_json, explanation_json FROM items WHERE id = $1", [p.i]);
    if (!row) return null;
    return { format: row.format, prompt: row.payload_json, answer: row.answer_json, explanation: row.explanation_json };
  }
  const gen = generatorFor(p.s);
  if (!gen || !p.l || p.r == null) return null;
  return generateItem(gen, p.l, p.r);
}

const solution = (item) => ({
  answer: item.answer,
  answerText: answerText(item.format, item.prompt, item.answer),
  explanation: item.explanation || null,
});

// ── POST /api/drill/:skillId/next ────────────────────────────────────────────
router.post("/:skillId/next", identify, requireOwner, validateBody(nextSchema), async (req, res, next) => {
  try {
    const skill = getSkill(req.params.skillId);
    if (!skill) return res.status(404).json({ error: "No such skill" });
    const owner = req.owner;
    const levelled = skill.kind === "levelled";
    const us = levelled ? await skillRow(owner, skill.id) : null;
    const unlocked = us?.unlocked_level || 1;
    const level = levelled ? Math.min(req.body.level || unlocked, unlocked) : null;

    // past a guest's first 3 skills in a section: log in first (R0)
    if (owner.kind === "guest" && !guestOpen(skill)) {
      funnel.noteWall(owner, "locked");
      return res.json({ gated: true, locked: true });
    }

    const usage = await guestUsage(owner, skill, level);
    if (usage && usage.left <= 0) {
      funnel.noteWall(owner, "limit");
      return res.json({ gated: true, limit: usage.limit });
    }

    let item;
    let payload;
    // a written DILR level: the student's unseen sets at that level first
    if (levelled && skill.written) {
      const row = await pickItem(db, skill.id, owner, req.body.exclude || [], `L${level}`, await reservedItems());
      if (row) {
        item = { format: row.format, prompt: row.payload_json, itemId: row.id };
        payload = { s: skill.id, l: level, r: null, i: row.id, c: "practice" };
      }
    }
    if (item) {
      // picked above
    } else if (levelled) {
      const gen = generatorFor(skill.id);
      if (!gen) return res.status(409).json({ error: "This skill's questions aren't written yet", notReady: true });
      const avoid = new Set(req.body.avoid || []);
      let seed;
      for (let tries = 0; tries < 12; tries++) {
        seed = newSeed();
        item = generateItem(gen, level, seed);
        if (!avoid.has(item.key)) break;
      }
      payload = { s: skill.id, l: level, r: seed, i: null, c: "practice" };
    } else {
      const row = await pickItem(db, skill.id, owner, req.body.exclude || [], null, await reservedItems());
      if (!row) return res.status(409).json({ error: "This skill's questions aren't written yet", notReady: true });
      item = { format: row.format, prompt: row.payload_json, itemId: row.id };
      payload = { s: skill.id, l: null, r: null, i: row.id, c: "practice" };
    }

    const { token } = repToken.issue(payload);
    res.json({
      token,
      skillId: skill.id,
      format: item.format,
      prompt: item.prompt,
      key: item.key || null,
      itemId: item.itemId || null,
      level,
      par: parFor(skill, level),
      rapid: isRapid(skill, level),
      guestLeft: usage ? usage.left : null,
    });
  } catch (e) {
    next(e);
  }
});

// ── POST /api/drill/answer ───────────────────────────────────────────────────
router.post("/answer", identify, requireOwner, validateBody(answerSchema), async (req, res, next) => {
  try {
    const p = repToken.verify(req.body.token);
    // Only practice questions are answered here. A daily one would come back
    // with its answer and without using up the day's one try.
    if (!p || p.c !== "practice") return res.status(400).json({ error: "This question has expired. Load a new one.", expired: true });
    const skill = getSkill(p.s);
    if (!skill) return res.status(400).json({ error: "No such skill" });
    const owner = req.owner;

    const item = await rebuild(p);
    if (!item) return res.status(400).json({ error: "That question can't be found any more", expired: true });

    const result = check(item.format, item.answer, req.body.response);
    if (result.error) return res.status(400).json({ error: result.error });

    // the guest limit, enforced here as well as in /next (D6)
    if (owner.kind === "guest") {
      const usage = await guestUsage(owner, skill, p.l);
      if (usage.left <= 0) {
        funnel.noteWall(owner, "limit");
        return res.status(403).json({ gated: true, error: "Log in to keep practising" });
      }
    }

    // The client times the question from when it showed it; it can't claim
    // longer than the token has existed (the next question is prefetched, so
    // the token can be older than what's on screen).
    const elapsed = Math.max(0, Date.now() - p.t);
    const timeMs = repTime(req.body.timeMs, elapsed);

    const [u, g] = ownerCols(owner);
    const ins = await db.get(
      `INSERT INTO reps (user_id, guest_id, skill_id, level, item_id, seed, context, response_json, is_correct, time_ms, token_nonce)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       ON CONFLICT (token_nonce) DO NOTHING
       RETURNING id`,
      [u, g, skill.id, p.l, p.i, p.r, "practice", JSON.stringify(result.response), result.ok, timeMs, p.n]
    );
    if (!ins) {
      // Answered already (a retry after a dropped reply, or a double click):
      // send back what was saved so the screen can carry on, instead of an
      // error the person can't get past.
      const w = ownerWhere(owner, 2);
      const prev = await db.get(
        `SELECT id, is_correct, time_ms FROM reps WHERE token_nonce = $1 AND ${w.sql}`,
        [p.n, w.param]
      );
      if (!prev) return res.status(409).json({ error: "That question was already answered" });
      const again = { repId: Number(prev.id), correct: prev.is_correct, timeMs: prev.time_ms, level: null, levelUp: null, mastered: false, kept: null, sharp: false, points: 0, badges: [], repeat: true };
      if (result.parts) again.parts = result.parts;
      if (await guestSeesAnswers(owner, skill.id)) Object.assign(again, solution(item));
      return res.json(again);
    }
    const repId = Number(ins.id);
    funnel.noteFirstRep(owner);

    // The rep is saved now. If the bookkeeping after it fails, still send the
    // answer back: a 500 here makes the client retry, and the retry can only
    // say "already answered", which leaves the person stuck on the question.
    let earned = 0;
    let progress = { level: null, levelUp: null, mastered: false, points: 0 };
    let newBadges = [];
    try {
      earned = result.ok ? await points.awardRep(owner, repId) : 0;
      progress = await afterRep(owner, skill, p.l);
      earned += progress.points;
      newBadges = await badges.award(owner, ["rep"], { section: skill.section });
    } catch (err) {
      console.error("[drill] after-answer step failed", { repId, skill: skill.id, level: p.l }, err);
    }

    const body = {
      repId,
      correct: result.ok,
      timeMs,
      level: progress.level,
      levelUp: progress.levelUp,
      mastered: progress.mastered,
      kept: progress.kept || null,
      sharp: progress.sharp || false,
      points: earned,
      badges: newBadges,
    };
    // which parts of a several-part item were right: guests get this too,
    // it's right or wrong per part, not the answer
    if (result.parts) body.parts = result.parts;
    if (await guestSeesAnswers(owner, skill.id)) Object.assign(body, solution(item));
    res.json(body);
  } catch (e) {
    next(e);
  }
});

// Levels and mastery after a rep (§3.3). Levelled skills move up when the
// last 10 at the unlocked level are good enough; replaying a lower level
// never moves anything. Bank skills get marked mastered once. Only practice
// reps count: a daily or Sprint item is set by the day, not by your level.
async function afterRep(owner, skill, repLevel) {
  const [u, g] = ownerCols(owner);
  const w = ownerWhere(owner, 1);
  await db.run(
    `INSERT INTO user_skills (user_id, guest_id, skill_id) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING`,
    [u, g, skill.id]
  );
  const us = await skillRow(owner, skill.id);
  const out = { level: skill.kind === "levelled" ? us.unlocked_level : null, levelUp: null, mastered: false, points: 0 };

  if (skill.kind === "levelled") {
    if (us.unlocked_level >= MAX_LEVEL) {
      if (repLevel === MAX_LEVEL) await keepUp(owner, skill, us, MAX_LEVEL, out);
      return out;
    }
    if (repLevel !== us.unlocked_level) return out;
    const recent = await db.all(
      `SELECT is_correct AS correct, time_ms AS "timeMs" FROM reps
       WHERE ${w.sql} AND skill_id = $2 AND level = $3 AND context = 'practice' ORDER BY id DESC LIMIT 10`,
      [w.param, skill.id, repLevel]
    );
    if (!readyToLevelUp(recent, parFor(skill, repLevel))) return out;
    const to = repLevel + 1;
    // guarded so two answers landing together can't both level up
    const up = await db.run(
      `UPDATE user_skills SET unlocked_level = $3::smallint, level = $3::smallint, updated_at = NOW(),
         fresh_at = CASE WHEN $3::smallint >= ${MAX_LEVEL} THEN NOW() ELSE fresh_at END
       WHERE ${w.sql} AND skill_id = $2 AND unlocked_level = $4::smallint`,
      [w.param, skill.id, to, repLevel]
    );
    if (up.rowCount) {
      out.level = to;
      out.levelUp = { from: repLevel, to };
      out.points = await points.awardLevel(owner, skill.id, to);
    }
    return out;
  }

  if (us.mastered_at) {
    out.mastered = true;
    await keepUp(owner, skill, us, null, out);
    return out;
  }
  const rule = skill.mastery || { window: 15, need: 12 };
  const recent = await db.all(
    `SELECT is_correct AS correct, time_ms AS "timeMs" FROM reps
     WHERE ${w.sql} AND skill_id = $2 AND context = 'practice' ORDER BY id DESC LIMIT ${rule.window}`,
    [w.param, skill.id]
  );
  if (!isMastered(recent, skill.par, rule)) return out;
  const m = await db.run(
    `UPDATE user_skills SET mastered_at = NOW(), fresh_at = NOW(), updated_at = NOW()
     WHERE ${w.sql} AND skill_id = $2 AND mastered_at IS NULL`,
    [w.param, skill.id]
  );
  if (m.rowCount) {
    out.mastered = true;
    out.points = await points.awardMastered(owner, skill.id);
  }
  return out;
}

// A practice answer on a skill already at the top (skills/sharpness.js):
// five good answers in one sitting count as a check and reset its rust
// clock; ten fast ones earn Sharp. level is 5 for levelled skills, null for
// bank skills. Fills in out.kept, out.sharp and out.points.
async function keepUp(owner, skill, us, level, out) {
  const w = ownerWhere(owner, 1);
  const recent = await db.all(
    `SELECT is_correct AS correct, time_ms AS "timeMs", created_at AS at FROM reps
     WHERE ${w.sql} AND skill_id = $2 AND context = 'practice' ${level ? "AND level = $3" : ""}
     ORDER BY id DESC LIMIT ${sharpness.SHARP_SIZE}`,
    level ? [w.param, skill.id, level] : [w.param, skill.id]
  );
  const par = parFor(skill, level);

  if (sharpness.passesCheck(recent, par)) {
    const before = sharpness.freshness(true, us.fresh_at);
    // two answers landing together: only the first moves the date (and the
    // check is one row per skill per day anyway)
    const upd = await db.run(
      `UPDATE user_skills SET fresh_at = NOW(), updated_at = NOW()
       WHERE ${w.sql} AND skill_id = $2 AND (fresh_at IS NULL OR fresh_at < NOW() - INTERVAL '2 seconds')`,
      [w.param, skill.id]
    );
    if (upd.rowCount && before.state !== "fresh") {
      const [u, g] = ownerCols(owner);
      const ins = await db.run(
        `INSERT INTO sharp_checks (user_id, guest_id, skill_id, date, was)
         VALUES ($1, $2, $3, (NOW() AT TIME ZONE 'Asia/Kolkata')::date, $4) ON CONFLICT DO NOTHING`,
        [u, g, skill.id, before.state]
      );
      out.kept = { was: before.state };
      if (ins.rowCount) {
        out.points += await points.add(owner, CHECK_POINTS, "keep_sharp", skill.id);
        const s = await streaks.summary(owner);
        out.kept.streak = s.current;
        out.points += await points.awardStreakMilestones(owner, s.current, s.runStart, streaks.MILESTONES);
      }
    }
  }

  if (!us.sharp_at && sharpness.isSharp(recent, par)) {
    const upd = await db.run(
      `UPDATE user_skills SET sharp_at = NOW(), updated_at = NOW() WHERE ${w.sql} AND skill_id = $2 AND sharp_at IS NULL`,
      [w.param, skill.id]
    );
    if (upd.rowCount) {
      out.sharp = true;
      out.points += await points.add(owner, SHARP_POINTS, "sharp", skill.id);
    }
  }
}

// ── GET /api/drill/reveal?repIds=1,2,3 ───────────────────────────────────────
// Only for signed-in users, and only their own reps. Guest reps become the
// user's when they sign in (skills/merge.js), so this is how the result page
// shows the answers after the login wall.
router.get("/reveal", identify, async (req, res, next) => {
  try {
    if (req.owner?.kind !== "user") return res.status(401).json({ error: "Log in to see the answers" });
    const ids = String(req.query.repIds || "")
      .split(",")
      .map((x) => Number(x))
      .filter((x) => Number.isSafeInteger(x) && x > 0)
      .slice(0, 20);
    if (!ids.length) return res.json({ reps: [] });
    const rows = await db.all(
      "SELECT id, skill_id, level, item_id, seed FROM reps WHERE user_id = $1 AND id = ANY($2::bigint[])",
      [req.owner.userId, ids]
    );
    const reps = [];
    for (const r of rows) {
      const item = await rebuild({ s: r.skill_id, l: r.level, r: r.seed == null ? null : Number(r.seed), i: r.item_id });
      if (item) reps.push({ repId: Number(r.id), prompt: item.prompt, format: item.format, ...solution(item) });
    }
    res.json({ reps });
  } catch (e) {
    next(e);
  }
});

module.exports = router;
