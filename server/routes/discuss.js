// Discussions (MVP_PLAN.md §3.11, widened in R1 to Sprints).
//
//   GET    /api/discuss                     every thread: recent days and Sprints, with counts and locks
//   GET    /api/discuss/:date/count         a day's post count, and whether you can open it
//   GET    /api/discuss/:date               a day's thread
//   POST   /api/discuss/:date               { body, parentId?, slot? } a post or a reply
//   GET    /api/discuss/sprint/:date/count  the same for the Sprint on that Sunday
//   GET    /api/discuss/sprint/:date
//   POST   /api/discuss/sprint/:date
//   POST   /api/discuss/posts/:id/report    { reason }
//   DELETE /api/discuss/posts/:id           your own post
//
// Signed-in users only. A thread is locked while its event is still running
// and you haven't done it yet: today's set until you've answered all three,
// an open Sprint until you've handed it in. Once the day or the Sprint is
// over, its thread is open to everyone signed in, since the answers are out.
const express = require("express");
const router = express.Router();
const db = require("../db");
const { identify } = require("../lib/owner");
const { getDaily } = require("../skills/daily");
const { getSkill } = require("../skills/registry");
const sprints = require("../skills/sprint");
const streaks = require("../skills/streaks");
const D = require("../skills/discussMath");

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const HUB_DAYS = 60;
const HUB_SPRINTS = 26;

const itemName = (ref) => {
  const s = getSkill(ref.skillId);
  return s ? s.name : ref.skillId;
};
const itemsOf = (refs) => refs.map((ref, i) => ({ slot: ref.slot ?? i, section: ref.section, name: itemName(ref) }));

// Whether this owner can read and post in a thread.
// `t` is { kind: "daily" | "sprint", date }.
// Returns { ok, col, val, ... } or { status, error, reason, ... }.
async function access(owner, t) {
  if (!DATE_RE.test(t.date || "")) return { status: 400, error: "That isn't a date" };
  const today = streaks.istToday();

  if (t.kind === "sprint") {
    const sp = await sprints.forDate(t.date);
    if (!sp || new Date(sp.opensAt) > new Date()) return { status: 404, error: "There's no Sprint on that day" };
    const running = new Date(sp.closesAt) > new Date();
    const base = { col: "sprint_id", val: sp.id, running, items: itemsOf(sp.items), sprint: sp };
    if (owner?.kind !== "user") return { ...base, status: 401, reason: "login", error: "Log in to read and join the discussion" };
    if (running) {
      const done = await db.get(
        `SELECT 1 FROM sprint_entries
          WHERE sprint_id = $1 AND user_id = $2 AND (submitted_at IS NOT NULL OR deadline_at <= NOW())`,
        [sp.id, owner.userId]
      );
      if (!done) {
        return { ...base, status: 403, reason: "unfinished", error: "Hand in this Sprint to open its discussion" };
      }
    }
    return { ...base, ok: true };
  }

  if (t.date > today) return { status: 404, error: "That day's set isn't out yet" };
  const daily = await getDaily(t.date, { create: t.date === today });
  if (!daily) return { status: 404, error: "There was no daily set that day" };
  const base = { col: "daily_date", val: t.date, running: t.date === today, today: t.date === today, items: itemsOf(daily.items) };
  if (owner?.kind !== "user") return { ...base, status: 401, reason: "login", error: "Log in to read and join the discussion" };
  if (t.date === today) {
    const done = await db.get("SELECT 1 FROM daily_completions WHERE user_id = $1 AND date = $2::date", [owner.userId, t.date]);
    if (!done) return { ...base, status: 403, reason: "unfinished", error: "Finish today's three to open the discussion" };
  }
  return { ...base, ok: true };
}

const castOf = (col) => (col === "daily_date" ? "::date" : "");

async function loadThread(a, userId) {
  const rows = await db.all(
    `SELECT p.id, p.parent_id, p.slot, p.body, p.created_at, p.hidden_at, p.deleted_at, p.user_id, u.username
       FROM discussion_posts p JOIN users u ON u.id = p.user_id
      WHERE p.${a.col} = $1${castOf(a.col)}
      ORDER BY p.created_at, p.id`,
    [a.val]
  );
  const mine = await db.all(
    `SELECT r.post_id FROM post_reports r JOIN discussion_posts p ON p.id = r.post_id
      WHERE r.user_id = $1 AND p.${a.col} = $2${castOf(a.col)}`,
    [userId, a.val]
  );
  return D.buildThread(rows, userId, new Set(mine.map((r) => Number(r.post_id))));
}

async function recentPosts(userId) {
  const rows = await db.all(
    "SELECT created_at FROM discussion_posts WHERE user_id = $1 AND created_at > NOW() - INTERVAL '1 hour' ORDER BY created_at",
    [userId]
  );
  return rows.map((r) => r.created_at);
}

// ── Every thread, for the Discussions page ──────────────────────────────
router.get("/", identify, async (req, res, next) => {
  try {
    const owner = req.owner;
    const user = owner?.kind === "user" ? owner.userId : null;
    const today = streaks.istToday();
    await getDaily(today, { create: true });
    await sprints.current(); // makes today's Sprint if it's Sunday

    const days = await db.all(
      `SELECT d.date::text AS date, d.items_json,
              (SELECT COUNT(*) FROM discussion_posts p WHERE p.daily_date = d.date AND p.deleted_at IS NULL AND p.hidden_at IS NULL) AS n,
              (SELECT MAX(created_at) FROM discussion_posts p WHERE p.daily_date = d.date AND p.deleted_at IS NULL AND p.hidden_at IS NULL) AS last_at
         FROM daily_challenges d
        WHERE d.date <= $1::date
        ORDER BY d.date DESC LIMIT ${HUB_DAYS}`,
      [today]
    );
    const doneToday = user
      ? !!(await db.get("SELECT 1 FROM daily_completions WHERE user_id = $1 AND date = $2::date", [user, today]))
      : false;

    const sps = await db.all(
      `SELECT s.id, s.sprint_date::text AS date, s.items_json, s.opens_at, s.closes_at,
              (s.closes_at > NOW()) AS running,
              (SELECT COUNT(*) FROM discussion_posts p WHERE p.sprint_id = s.id AND p.deleted_at IS NULL AND p.hidden_at IS NULL) AS n,
              (SELECT MAX(created_at) FROM discussion_posts p WHERE p.sprint_id = s.id AND p.deleted_at IS NULL AND p.hidden_at IS NULL) AS last_at,
              (SELECT COUNT(*) FROM sprint_entries e WHERE e.sprint_id = s.id) AS entrants,
              ${user ? `EXISTS (SELECT 1 FROM sprint_entries e WHERE e.sprint_id = s.id AND e.user_id = $1 AND (e.submitted_at IS NOT NULL OR e.deadline_at <= NOW()))` : "FALSE"} AS handed
         FROM sprints s
        WHERE s.opens_at <= NOW()
        ORDER BY s.sprint_date DESC LIMIT ${HUB_SPRINTS}`,
      user ? [user] : []
    );

    const lockOf = (running, done) => (!user ? "login" : running && !done ? "unfinished" : null);
    res.json({
      loggedIn: !!user,
      today,
      days: days.map((d) => ({
        kind: "daily",
        date: d.date,
        today: d.date === today,
        names: (d.items_json || []).map(itemName),
        count: d.n,
        lastAt: d.last_at,
        lock: lockOf(d.date === today, doneToday),
      })),
      sprints: sps.map((s) => ({
        kind: "sprint",
        id: s.id,
        date: s.date,
        running: !!s.running,
        questions: (s.items_json || []).length,
        entrants: s.entrants,
        count: s.n,
        lastAt: s.last_at,
        lock: lockOf(!!s.running, !!s.handed),
      })),
    });
  } catch (e) {
    next(e);
  }
});

// ── One thread: the same handlers for a day and for a Sprint ─────────────
function countHandler(kind) {
  return async (req, res, next) => {
    try {
      const a = await access(req.owner, { kind, date: req.params.date });
      if (a.status && a.status !== 401 && a.status !== 403) return res.status(a.status).json({ error: a.error });
      const row = await db.get(
        `SELECT COUNT(*) AS n FROM discussion_posts
          WHERE ${a.col} = $1${castOf(a.col)} AND deleted_at IS NULL AND hidden_at IS NULL`,
        [a.val]
      );
      res.json({ count: row.n, open: !!a.ok, reason: a.reason || null });
    } catch (e) {
      next(e);
    }
  };
}

function threadHandler(kind) {
  return async (req, res, next) => {
    try {
      const date = req.params.date;
      const a = await access(req.owner, { kind, date });
      if (!a.ok) return res.status(a.status).json({ error: a.error, reason: a.reason || null, running: a.running ?? null });
      const thread = await loadThread(a, req.owner.userId);
      const recent = await recentPosts(req.owner.userId);
      const wait = D.nextPostAt(recent);
      res.json({
        kind,
        date,
        today: kind === "daily" && !!a.today,
        running: !!a.running,
        sprintId: a.col === "sprint_id" ? a.val : null,
        items: a.items,
        count: D.countVisible(thread),
        posts: thread,
        limits: { bodyMax: D.BODY_MAX, postsLeft: Math.max(0, D.HOURLY_MAX - recent.length), nextPostAt: wait },
        reasons: D.REASONS,
      });
    } catch (e) {
      next(e);
    }
  };
}

function postHandler(kind) {
  return async (req, res, next) => {
    try {
      const date = req.params.date;
      const a = await access(req.owner, { kind, date });
      if (!a.ok) return res.status(a.status).json({ error: a.error, reason: a.reason || null });
      const userId = req.owner.userId;

      const { body, error } = D.cleanBody(req.body?.body);
      if (error) return res.status(400).json({ error });

      // a reply goes under a top-level post of the same thread; replying to
      // a reply puts it under that reply's post
      let parentId = null;
      let slot = null;
      if (req.body?.parentId !== undefined && req.body?.parentId !== null) {
        const pid = Number(req.body.parentId);
        if (!Number.isInteger(pid) || pid < 1) return res.status(400).json({ error: "That post isn't there" });
        const parent = await db.get(
          "SELECT id, parent_id, daily_date::text AS date, sprint_id, deleted_at FROM discussion_posts WHERE id = $1",
          [pid]
        );
        const same = parent && (a.col === "daily_date" ? parent.date === a.val : Number(parent.sprint_id) === a.val);
        if (!same) return res.status(404).json({ error: "That post isn't there" });
        parentId = parent.parent_id ? Number(parent.parent_id) : Number(parent.id);
        if (parent.deleted_at && !parent.parent_id) return res.status(409).json({ error: "That post was deleted" });
      } else if (req.body?.slot !== undefined && req.body?.slot !== null) {
        slot = Number(req.body.slot);
        if (!Number.isInteger(slot) || slot < 0 || slot >= a.items.length) {
          return res.status(400).json({ error: "Pick one of the questions, or none" });
        }
      }

      // a double tap sends the same post twice; keep one
      const dup = await db.get(
        `SELECT id FROM discussion_posts
          WHERE user_id = $1 AND ${a.col} = $2${castOf(a.col)} AND body = $3
            AND parent_id IS NOT DISTINCT FROM $4 AND created_at > NOW() - INTERVAL '1 minute'`,
        [userId, a.val, body, parentId]
      );
      if (dup) return res.status(200).json({ ok: true, id: Number(dup.id), duplicate: true });

      const recent = await recentPosts(userId);
      const wait = D.nextPostAt(recent);
      if (wait) {
        return res.status(429).json({
          error: `You can post ${D.HOURLY_MAX} times an hour. You can post again in ${Math.max(1, Math.ceil((wait - Date.now()) / 60000))} min.`,
          nextPostAt: wait,
        });
      }

      const row = await db.get(
        `INSERT INTO discussion_posts (daily_date, sprint_id, user_id, parent_id, slot, body)
         VALUES ($1::date, $2, $3, $4, $5, $6) RETURNING id`,
        [a.col === "daily_date" ? a.val : null, a.col === "sprint_id" ? a.val : null, userId, parentId, slot, body]
      );
      res.status(201).json({ ok: true, id: Number(row.id) });
    } catch (e) {
      next(e);
    }
  };
}

router.get("/sprint/:date/count", identify, countHandler("sprint"));
router.get("/sprint/:date", identify, threadHandler("sprint"));
router.post("/sprint/:date", identify, postHandler("sprint"));

// The post and whether this user may act on it (it's in a thread they can open).
async function postFor(req) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) return { status: 404, error: "That post isn't there" };
  const post = await db.get(
    `SELECT p.id, p.user_id, p.parent_id, p.daily_date::text AS date, s.sprint_date::text AS sprint_date,
            p.hidden_at, p.deleted_at
       FROM discussion_posts p LEFT JOIN sprints s ON s.id = p.sprint_id
      WHERE p.id = $1`,
    [id]
  );
  if (!post) return { status: 404, error: "That post isn't there" };
  const t = post.sprint_date ? { kind: "sprint", date: post.sprint_date } : { kind: "daily", date: post.date };
  const a = await access(req.owner, t);
  if (!a.ok) return { status: a.status, error: a.error, reason: a.reason };
  return { post };
}

router.post("/posts/:id/report", identify, async (req, res, next) => {
  try {
    const { post, status, error, reason } = await postFor(req);
    if (!post) return res.status(status).json({ error, reason: reason || null });
    const why = req.body?.reason;
    if (!Object.prototype.hasOwnProperty.call(D.REASONS, why)) {
      return res.status(400).json({ error: "Pick a reason" });
    }
    if (post.user_id === req.owner.userId) return res.status(400).json({ error: "That's your own post" });
    if (post.deleted_at) return res.status(409).json({ error: "That post was deleted" });

    await db.run(
      "INSERT INTO post_reports (post_id, user_id, reason) VALUES ($1, $2, $3) ON CONFLICT (post_id, user_id) DO NOTHING",
      [post.id, req.owner.userId, why]
    );
    // hidden once enough people have reported it; one UPDATE so two reports
    // landing together can't both miss the count
    const hid = await db.get(
      `UPDATE discussion_posts SET hidden_at = NOW()
        WHERE id = $1 AND hidden_at IS NULL
          AND (SELECT COUNT(*) FROM post_reports WHERE post_id = $1) >= $2
        RETURNING id`,
      [post.id, D.HIDE_AT]
    );
    res.json({ ok: true, hidden: !!hid || !!post.hidden_at });
  } catch (e) {
    next(e);
  }
});

router.delete("/posts/:id", identify, async (req, res, next) => {
  try {
    if (req.owner?.kind !== "user") return res.status(401).json({ error: "Log in first" });
    const id = Number(req.params.id);
    const post = Number.isInteger(id)
      ? await db.get("SELECT id, user_id, deleted_at FROM discussion_posts WHERE id = $1", [id])
      : null;
    if (!post || post.deleted_at) return res.status(404).json({ error: "That post isn't there" });
    if (post.user_id !== req.owner.userId) return res.status(403).json({ error: "You can only delete your own posts" });

    // with replies under it, the post keeps its place, emptied; otherwise
    // it goes for good
    const replies = await db.get("SELECT COUNT(*) AS n FROM discussion_posts WHERE parent_id = $1", [post.id]);
    if (replies.n > 0) {
      await db.run(
        "UPDATE discussion_posts SET body = '', deleted_at = NOW(), deleted_by = 'author' WHERE id = $1",
        [post.id]
      );
    } else {
      await db.run("DELETE FROM discussion_posts WHERE id = $1", [post.id]);
    }
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

router.get("/:date/count", identify, countHandler("daily"));
router.get("/:date", identify, threadHandler("daily"));
router.post("/:date", identify, postHandler("daily"));

module.exports = router;
