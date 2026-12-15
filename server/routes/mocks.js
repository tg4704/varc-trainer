// Mock Doctor's API (MVP_PLAN.md §3.13).
//
//   GET    /api/mocks/options   the series, topics, outcomes and reasons (anyone)
//   GET    /api/mocks/sample    a made-up mock and its report (anyone)
//   GET    /api/mocks           your mocks, newest first, and the trend
//   POST   /api/mocks           { series, name, takenOn, scores, items } log one
//   GET    /api/mocks/:id       one mock, its questions and its report
//   PUT    /api/mocks/:id       the same body as POST: replaces the mock and its questions
//   DELETE /api/mocks/:id
//
// Everything about your own mocks needs an account: it's personal data, and
// a guest's would be lost with the browser. Logging a mock with at least
// one lost question earns +10 points, at most twice a week (§3.8).
const { toIntId } = require("../lib/ids");
const express = require("express");
const router = express.Router();
const db = require("../db");
const { identify } = require("../lib/owner");
const { istToday } = require("../skills/streakMath");
const points = require("../skills/points");
const badges = require("../skills/badges");
const { getSkill } = require("../skills/registry");
const map = require("../skills/mockMap");
const MM = require("../skills/mockMath");

const MOCK_POINTS = 10;
const MOCK_POINTS_PER_WEEK = 2;
const MOCKS_MAX = 300; // per person; far more than a CAT season needs
// Monday 00:00 IST this week, as a timestamptz
const IST_WEEK_START = "date_trunc('week', NOW() AT TIME ZONE 'Asia/Kolkata') AT TIME ZONE 'Asia/Kolkata'";

const OPTIONS = {
  series: map.SERIES,
  sections: map.SECTIONS.map((key) => ({ key, label: map.SECTION_LABEL[key] })),
  topics: map.TOPICS.map(({ key, section, label }) => ({ key, section, label, group: map.isGroup(key) ? (section === "dilr" ? "set" : "passage") : null })),
  outcomes: map.OUTCOMES,
  reasons: map.REASONS.map(({ key, short, label }) => ({ key, short, label })),
  rowsMax: MM.ROWS_MAX,
  nameMax: MM.NAME_MAX,
  qtyMax: MM.QTY_MAX,
};

const userOnly = (req, res) => {
  if (req.owner?.kind === "user") return false;
  res.status(401).json({ error: "Log in to use Mock Doctor", reason: "login" });
  return true;
};

// The recommended skills, with names, for the page.
const withNames = (rep) => ({
  ...rep,
  recommend: rep.recommend
    .map((r) => {
      const s = getSkill(r.skillId);
      return s && { ...r, name: s.name, section: s.section, kind: s.kind };
    })
    .filter(Boolean),
});

const toDate = (d) => (d instanceof Date ? d.toISOString().slice(0, 10) : String(d).slice(0, 10));
const shapeMock = (row) => ({
  id: row.id,
  series: row.series,
  seriesLabel: map.SERIES.find((s) => s.key === row.series)?.label || row.series,
  name: row.mock_name,
  takenOn: toDate(row.taken_on),
  scores: row.scores_json || {},
  createdAt: row.created_at,
});
const shapeItem = (r) => ({ section: r.section, topic: r.topic_key, outcome: r.outcome, reason: r.reason, timeSec: r.time_sec, qty: r.qty || 1 });

router.get("/options", (req, res) => res.json(OPTIONS));

router.get("/sample", (req, res) => {
  const mock = { id: 0, ...MM.SAMPLE.mock, seriesLabel: map.SERIES.find((s) => s.key === MM.SAMPLE.mock.series).label };
  res.json({ mock, items: MM.SAMPLE.items, report: withNames(MM.report(MM.SAMPLE.items)), options: OPTIONS });
});

router.get("/", identify, async (req, res, next) => {
  try {
    if (userOnly(req, res)) return;
    const rows = await db.all("SELECT * FROM mock_logs WHERE user_id = $1 ORDER BY taken_on DESC, id DESC", [req.owner.userId]);
    const items = rows.length
      ? await db.all(
          "SELECT * FROM mock_log_items WHERE mock_log_id = ANY($1::int[]) ORDER BY mock_log_id, position",
          [rows.map((r) => r.id)]
        )
      : [];
    const by = new Map(rows.map((r) => [r.id, []]));
    for (const it of items) by.get(it.mock_log_id).push(shapeItem(it));
    const mocks = rows.map((r) => ({ ...shapeMock(r), items: by.get(r.id) }));
    const trend = MM.trend(mocks);
    const byId = new Map(trend.rows.map((t) => [t.id, t]));
    res.json({
      mocks: mocks.map(({ items: its, ...m }) => ({ ...m, lost: MM.total(its), topReason: byId.get(m.id)?.topReason || null })),
      trend,
      options: OPTIONS,
    });
  } catch (e) {
    next(e);
  }
});

function readBody(body) {
  const m = MM.cleanMock(body, istToday());
  if (m.error) return m;
  const it = MM.cleanItems(body?.items ?? []);
  if (it.error) return it;
  return { mock: m.mock, items: it.items };
}

async function saveItems(q, mockId, items) {
  await q("DELETE FROM mock_log_items WHERE mock_log_id = $1", [mockId]);
  for (const [i, it] of items.entries()) {
    await q(
      `INSERT INTO mock_log_items (mock_log_id, position, section, topic_key, outcome, reason, time_sec, qty)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [mockId, i, it.section, it.topic, it.outcome, it.reason, it.timeSec, it.qty || 1]
    );
  }
}

// +10 the first time a mock has a lost question in it, at most twice a week.
// Returns { points, capped }: capped when this week's two are already used.
async function maybeAward(owner, mockId, items) {
  if (!items.length) return { points: 0, capped: false };
  const had = await db.get("SELECT 1 AS ok FROM points_ledger WHERE user_id = $1 AND reason = 'mock' AND ref = $2", [
    owner.userId,
    `mock:${mockId}`,
  ]);
  if (had) return { points: 0, capped: false };
  const week = await db.get(
    `SELECT COUNT(*) AS n FROM points_ledger WHERE user_id = $1 AND reason = 'mock' AND created_at >= ${IST_WEEK_START}`,
    [owner.userId]
  );
  if (week.n >= MOCK_POINTS_PER_WEEK) return { points: 0, capped: true };
  return { points: await points.add(owner, MOCK_POINTS, "mock", `mock:${mockId}`), capped: false };
}

async function rewards(owner, mockId, items) {
  const { points: pts, capped } = await maybeAward(owner, mockId, items);
  const n = await db.get("SELECT COUNT(*) AS n FROM mock_logs WHERE user_id = $1", [owner.userId]);
  const fresh = await badges.award(owner, ["mock"], { mocks: n.n });
  return { points: pts, capped, badges: fresh };
}

router.post("/", identify, async (req, res, next) => {
  try {
    if (userOnly(req, res)) return;
    const b = readBody(req.body);
    if (b.error) return res.status(400).json({ error: b.error });
    const n = await db.get("SELECT COUNT(*) AS n FROM mock_logs WHERE user_id = $1", [req.owner.userId]);
    if (n.n >= MOCKS_MAX) return res.status(409).json({ error: `You've logged ${MOCKS_MAX} mocks, the most there's room for. Delete an old one first.` });
    const id = await db.transaction(async (client) => {
      const q = (t, p) => client.query(t, p);
      const r = await q(
        `INSERT INTO mock_logs (user_id, series, mock_name, taken_on, scores_json) VALUES ($1, $2, $3, $4, $5) RETURNING id`,
        [req.owner.userId, b.mock.series, b.mock.name, b.mock.takenOn, JSON.stringify(b.mock.scores)]
      );
      await saveItems(q, r.rows[0].id, b.items);
      return r.rows[0].id;
    });
    res.status(201).json({ ok: true, id, ...(await rewards(req.owner, id, b.items)) });
  } catch (e) {
    next(e);
  }
});

async function mine(req, res) {
  const id = toIntId(req.params.id);
  const row = id ? await db.get("SELECT * FROM mock_logs WHERE id = $1 AND user_id = $2", [id, req.owner.userId]) : null;
  if (!row) res.status(404).json({ error: "There's no mock of yours with that number" });
  return row;
}

router.get("/:id", identify, async (req, res, next) => {
  try {
    if (userOnly(req, res)) return;
    const row = await mine(req, res);
    if (!row) return;
    const items = (await db.all("SELECT * FROM mock_log_items WHERE mock_log_id = $1 ORDER BY position", [row.id])).map(shapeItem);
    res.json({ mock: shapeMock(row), items, report: withNames(MM.report(items)), options: OPTIONS });
  } catch (e) {
    next(e);
  }
});

router.put("/:id", identify, async (req, res, next) => {
  try {
    if (userOnly(req, res)) return;
    const row = await mine(req, res);
    if (!row) return;
    const b = readBody(req.body);
    if (b.error) return res.status(400).json({ error: b.error });
    await db.transaction(async (client) => {
      const q = (t, p) => client.query(t, p);
      await q(
        "UPDATE mock_logs SET series = $2, mock_name = $3, taken_on = $4, scores_json = $5, updated_at = NOW() WHERE id = $1",
        [row.id, b.mock.series, b.mock.name, b.mock.takenOn, JSON.stringify(b.mock.scores)]
      );
      await saveItems(q, row.id, b.items);
    });
    res.json({ ok: true, id: row.id, ...(await rewards(req.owner, row.id, b.items)) });
  } catch (e) {
    next(e);
  }
});

router.delete("/:id", identify, async (req, res, next) => {
  try {
    if (userOnly(req, res)) return;
    const row = await mine(req, res);
    if (!row) return;
    await db.run("DELETE FROM mock_logs WHERE id = $1", [row.id]);
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

module.exports = router;
