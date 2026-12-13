// Discussion under each day's Daily Three (MVP_PLAN.md §3.11).
//
//   GET    /api/discuss/:date/count      how many posts, and whether you can open it
//   GET    /api/discuss/:date            the thread
//   POST   /api/discuss/:date            { body, parentId?, slot? } a post or a reply
//   POST   /api/discuss/posts/:id/report { reason }
//   DELETE /api/discuss/posts/:id        your own post
//
// Signed-in users only. Today's thread opens once you've done all three of
// today's items, so nobody reads an answer before trying it. A past day's
// thread is open to every signed-in user, since the answers for past days
// are already on the day page.
const express = require("express");
const router = express.Router();
const db = require("../db");
const { identify } = require("../lib/owner");
const { getDaily } = require("../skills/daily");
const { getSkill } = require("../skills/registry");
const streaks = require("../skills/streaks");
const D = require("../skills/discussMath");

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

// Whether this owner can read and post in a day's thread.
// Returns { ok, today, daily } or { status, error, reason }.
async function access(owner, date) {
  if (!DATE_RE.test(date)) return { status: 400, error: "That isn't a date" };
  const today = streaks.istToday();
  if (date > today) return { status: 404, error: "That day's set isn't out yet" };
  const daily = await getDaily(date, { create: date === today });
  if (!daily) return { status: 404, error: "There was no daily set that day" };
  if (owner?.kind !== "user") {
    return { status: 401, reason: "login", error: "Log in to read and join the discussion", today: date === today, daily };
  }
  if (date === today) {
    const done = await db.get("SELECT 1 FROM daily_completions WHERE user_id = $1 AND date = $2::date", [owner.userId, date]);
    if (!done) {
      return { status: 403, reason: "unfinished", error: "Finish today's three to open the discussion", today: true, daily };
    }
  }
  return { ok: true, today: date === today, daily };
}

const itemsOf = (daily) =>
  daily.items.map((ref) => {
    const s = getSkill(ref.skillId);
    return { slot: ref.slot, section: ref.section, name: s ? s.name : ref.skillId };
  });

async function loadThread(date, userId) {
  const rows = await db.all(
    `SELECT p.id, p.parent_id, p.slot, p.body, p.created_at, p.hidden_at, p.deleted_at, p.user_id, u.username
       FROM discussion_posts p JOIN users u ON u.id = p.user_id
      WHERE p.daily_date = $1::date
      ORDER BY p.created_at, p.id`,
    [date]
  );
  const mine = await db.all(
    `SELECT r.post_id FROM post_reports r JOIN discussion_posts p ON p.id = r.post_id
      WHERE r.user_id = $1 AND p.daily_date = $2::date`,
    [userId, date]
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

router.get("/:date/count", identify, async (req, res, next) => {
  try {
    const a = await access(req.owner, req.params.date);
    if (a.status && a.status !== 401 && a.status !== 403) return res.status(a.status).json({ error: a.error });
    const row = await db.get(
      `SELECT COUNT(*) AS n FROM discussion_posts
        WHERE daily_date = $1::date AND deleted_at IS NULL AND hidden_at IS NULL`,
      [req.params.date]
    );
    res.json({ count: row.n, open: !!a.ok, reason: a.reason || null });
  } catch (e) {
    next(e);
  }
});

router.get("/:date", identify, async (req, res, next) => {
  try {
    const date = req.params.date;
    const a = await access(req.owner, date);
    if (!a.ok) return res.status(a.status).json({ error: a.error, reason: a.reason || null });
    const thread = await loadThread(date, req.owner.userId);
    const recent = await recentPosts(req.owner.userId);
    const wait = D.nextPostAt(recent);
    res.json({
      date,
      today: a.today,
      items: itemsOf(a.daily),
      count: D.countVisible(thread),
      posts: thread,
      limits: { bodyMax: D.BODY_MAX, postsLeft: Math.max(0, D.HOURLY_MAX - recent.length), nextPostAt: wait },
      reasons: D.REASONS,
    });
  } catch (e) {
    next(e);
  }
});

router.post("/:date", identify, async (req, res, next) => {
  try {
    const date = req.params.date;
    const a = await access(req.owner, date);
    if (!a.ok) return res.status(a.status).json({ error: a.error, reason: a.reason || null });
    const userId = req.owner.userId;

    const { body, error } = D.cleanBody(req.body?.body);
    if (error) return res.status(400).json({ error });

    // a reply goes under a top-level post of the same day; replying to a
    // reply puts it under that reply's post
    let parentId = null;
    let slot = null;
    if (req.body?.parentId !== undefined && req.body?.parentId !== null) {
      const pid = Number(req.body.parentId);
      if (!Number.isInteger(pid) || pid < 1) return res.status(400).json({ error: "That post isn't there" });
      const parent = await db.get(
        "SELECT id, parent_id, daily_date::text AS date, deleted_at FROM discussion_posts WHERE id = $1",
        [pid]
      );
      if (!parent || parent.date !== date) return res.status(404).json({ error: "That post isn't there" });
      parentId = parent.parent_id ? Number(parent.parent_id) : Number(parent.id);
      if (parent.deleted_at && !parent.parent_id) return res.status(409).json({ error: "That post was deleted" });
    } else if (req.body?.slot !== undefined && req.body?.slot !== null) {
      slot = Number(req.body.slot);
      if (![0, 1, 2].includes(slot)) return res.status(400).json({ error: "Pick one of the three questions, or none" });
    }

    // a double tap sends the same post twice; keep one
    const same = await db.get(
      `SELECT id FROM discussion_posts
        WHERE user_id = $1 AND daily_date = $2::date AND body = $3
          AND parent_id IS NOT DISTINCT FROM $4 AND created_at > NOW() - INTERVAL '1 minute'`,
      [userId, date, body, parentId]
    );
    if (same) return res.status(200).json({ ok: true, id: Number(same.id), duplicate: true });

    const recent = await recentPosts(userId);
    const wait = D.nextPostAt(recent);
    if (wait) {
      return res.status(429).json({
        error: `You can post ${D.HOURLY_MAX} times an hour. You can post again in ${Math.max(1, Math.ceil((wait - Date.now()) / 60000))} min.`,
        nextPostAt: wait,
      });
    }

    const row = await db.get(
      `INSERT INTO discussion_posts (daily_date, user_id, parent_id, slot, body)
       VALUES ($1::date, $2, $3, $4, $5) RETURNING id`,
      [date, userId, parentId, slot, body]
    );
    res.status(201).json({ ok: true, id: Number(row.id) });
  } catch (e) {
    next(e);
  }
});

// The post and whether this user may act on it (it's in a thread they can open).
async function postFor(req) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) return { status: 404, error: "That post isn't there" };
  const post = await db.get(
    `SELECT id, user_id, parent_id, daily_date::text AS date, hidden_at, deleted_at FROM discussion_posts WHERE id = $1`,
    [id]
  );
  if (!post) return { status: 404, error: "That post isn't there" };
  const a = await access(req.owner, post.date);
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

module.exports = router;
