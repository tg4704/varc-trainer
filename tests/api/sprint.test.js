// The Weekly Sprint (MVP_PLAN.md §3.12): a whole cycle on a Sprint the test
// makes for itself. Enter, save and clear answers, hand in, results locked
// while it's open, then close it and check scores, ranks and points.
//
// Needs DATABASE_URL and JWT_SECRET (local or staging). Against production
// only the read-only checks run.
"use strict";

const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("crypto");
const { api } = require("../support/apiClient");
const { hasDb, query, mintToken } = require("../support/fixtures");
const { closeDb } = require("../support/db");

const skip = !hasDb() || !process.env.JWT_SECRET;
const DAY = `2001-${String(1 + crypto.randomInt(12)).padStart(2, "0")}-${String(1 + crypto.randomInt(28)).padStart(2, "0")}`;
let sprintId = null;
const users = {};

async function makeUser(name) {
  const tag = `qa_spr_${name}_${crypto.randomBytes(3).toString("hex")}`;
  const row = await query(
    "INSERT INTO users (username, email, password_hash, email_verified) VALUES ($1, $2, 'x', 1) RETURNING id",
    [tag, `${tag}@qatest.local`]
  );
  users[name] = { id: row.rows[0].id, username: tag, token: mintToken(row.rows[0].id) };
}

before(async () => {
  if (skip) return;
  // generated questions only, so it works on a database with no bank
  const items = [
    { i: 0, section: "qa", skillId: "qa-multiply", level: 4, seed: 11 },
    { i: 1, section: "qa", skillId: "qa-percent-chains", level: 4, seed: 12 },
    { i: 2, section: "dilr", skillId: "dilr-di-calc", level: 4, seed: 13 },
    { i: 3, section: "dilr", skillId: "dilr-minmax", level: 4, seed: 14 },
  ];
  const row = await query(
    `INSERT INTO sprints (sprint_date, opens_at, closes_at, items_json)
     VALUES ($1::date, NOW() - INTERVAL '1 hour', NOW() + INTERVAL '1 hour', $2) RETURNING id`,
    [DAY, JSON.stringify(items)]
  );
  sprintId = row.rows[0].id;
  for (const n of ["asha", "ben", "chen"]) await makeUser(n);
});

after(async () => {
  if (!skip) {
    const ids = Object.values(users).map((u) => u.id);
    if (ids.length) await query("DELETE FROM users WHERE id = ANY($1::int[])", [ids]);
    if (sprintId) await query("DELETE FROM sprints WHERE id = $1", [sprintId]);
  }
  await closeDb();
});

const as = (n) => ({ token: users[n].token });
const P = (path, n, body) => api.post(`/api/sprint/${sprintId}${path}`, { ...as(n), body });

// Any answer that fits the question's format. Right or wrong doesn't matter.
const anyAnswer = (q) => {
  if (q.format === "mcq") return { index: 0 };
  if (q.format === "yes-no") return { yes: true };
  if (q.format === "multi") return { indices: q.prompt.questions.map(() => 0) };
  if (q.format === "buckets") return { buckets: q.prompt.statements.map(() => 0) };
  if (q.format === "sequence") return { value: q.prompt.items.map((_, i) => i + 1).join("") };
  if (q.format === "tap") return { indices: [] };
  if (q.format === "pick") return { indices: [...Array(q.prompt.pick).keys()] };
  return { value: "1" };
};

test("anyone can see what's on", async () => {
  const res = await api.get("/api/sprint/current");
  assert.equal(res.status, 200);
  assert.equal(res.body.minutes, 20);
  assert.match(res.body.next.date, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(res.body.me, null);
  const bad = await api.get("/api/sprint/999999999/results");
  assert.equal(bad.status, 404);
});

test("entering needs an account", { skip }, async () => {
  const res = await api.post(`/api/sprint/${sprintId}/start`);
  assert.equal(res.status, 401);
  assert.equal(res.body.reason, "login");
});

test("start, save, clear, carry on, and no answers given away", { skip }, async () => {
  const s = await P("/start", "asha");
  assert.equal(s.status, 200);
  assert.equal(s.body.items.length, 4);
  for (const it of s.body.items) {
    assert.ok(!("answer" in it) && !("explanation" in it), "no answers while it's on");
  }
  const left = new Date(s.body.deadline) - new Date(s.body.now);
  assert.ok(left > 19 * 60 * 1000 && left <= 20 * 60 * 1000, "20 minutes");
  users.asha.items = s.body.items;

  for (const q of s.body.items) {
    const r = await P("/answer", "asha", { i: q.i, response: anyAnswer(q) });
    assert.equal(r.status, 200);
    assert.deepEqual(Object.keys(r.body).sort(), ["ok", "saved"]);
  }
  assert.equal((await P("/answer", "asha", { i: 3, response: null })).body.cleared, true);
  assert.equal((await P("/answer", "asha", { i: 40, response: { index: 0 } })).status, 400);
  // an answer that doesn't fit the question is refused, without saying more
  const mcq = s.body.items.find((q) => q.format === "mcq");
  if (mcq) assert.equal((await P("/answer", "asha", { i: mcq.i, response: { index: 9 } })).status, 400);

  // carrying on gives back the same paper and the saved answers
  const again = await P("/start", "asha");
  assert.equal(again.status, 200);
  assert.equal(again.body.deadline, s.body.deadline);
  assert.deepEqual(Object.keys(again.body.answers).sort(), ["0", "1", "2"]);

  const cur = await api.get("/api/sprint/current", as("asha"));
  assert.equal(cur.body.me.state, "running");
  assert.equal(cur.body.me.answered, 3);
});

test("hand in: no more changes, and results wait for the close", { skip }, async () => {
  const sub = await P("/submit", "asha");
  assert.equal(sub.status, 200);
  assert.equal(sub.body.answered, 3);
  assert.equal((await P("/answer", "asha", { i: 3, response: { value: "1" } })).status, 409);
  assert.equal((await P("/start", "asha")).status, 409);
  assert.equal((await api.get("/api/sprint/current", as("asha"))).body.me.state, "submitted");

  const locked = await api.get(`/api/sprint/${sprintId}/results`, as("asha"));
  assert.equal(locked.status, 403);
  assert.equal(locked.body.reason, "open");

  // ben answers one; chen starts and walks away
  const b = await P("/start", "ben");
  await P("/answer", "ben", { i: 0, response: anyAnswer(b.body.items[0]) });
  await P("/submit", "ben");
  await P("/start", "chen");
});

test("after the close: scores, ranks, answers and points", { skip }, async () => {
  await query("UPDATE sprints SET closes_at = NOW() - INTERVAL '1 second' WHERE id = $1", [sprintId]);
  // no one can start once it has closed
  await makeUser("dev");
  assert.equal((await P("/start", "dev")).status, 409);

  const res = await api.get(`/api/sprint/${sprintId}/results`, as("asha"));
  assert.equal(res.status, 200);
  assert.equal(res.body.sprint.entrants, 3);
  assert.equal(res.body.items.length, 4);
  assert.ok("answerText" in res.body.items[0]);

  const me = res.body.me;
  assert.equal(me.per.length, 4);
  assert.equal(me.score, me.per.reduce((a, p) => a + p.marks, 0));
  assert.equal(me.correct + me.wrong + me.skipped, 4);
  assert.equal(me.skipped, 1);
  for (const [i, p] of me.per.entries()) {
    const fmt = res.body.items[i].format;
    if (!p.answered) assert.equal(p.marks, 0);
    else if (p.correct) assert.equal(p.marks, 3);
    else assert.equal(p.marks, fmt === "mcq" || fmt === "yes-no" ? -1 : 0);
  }
  // chen walked away: ranked, but no points
  const ranks = res.body.board.rows.map((r) => r.rank);
  assert.deepEqual(ranks, [...ranks].sort((a, b) => a - b));
  assert.equal(me.points, 15 + (me.score > 0 && me.rank <= 10 ? 40 : 0) + (me.score > 0 && me.rank === 1 ? 100 : 0));

  const chen = await api.get(`/api/sprint/${sprintId}/results`, as("chen"));
  assert.equal(chen.body.me.points, 0);
  assert.equal(chen.body.me.skipped, 4);

  // a guest sees the board, not the questions
  const guest = await api.get(`/api/sprint/${sprintId}/results`);
  assert.equal(guest.status, 200);
  assert.equal(guest.body.me, null);
  assert.ok(!("prompt" in guest.body.items[0]) && !("answerText" in guest.body.items[0]));

  // points are given once, however often the results are read
  await api.get(`/api/sprint/${sprintId}/results`, as("asha"));
  const pts = await query("SELECT COALESCE(SUM(delta), 0) AS n FROM points_ledger WHERE user_id = $1 AND reason = 'sprint'", [users.asha.id]);
  assert.equal(Number(pts.rows[0].n), me.points);
  const badge = await query("SELECT 1 FROM user_badges WHERE user_id = $1 AND badge_id = 'sprint-first'", [users.asha.id]);
  assert.equal(badge.rowCount, 1);

  const past = await api.get("/api/sprint/past", as("asha"));
  const mine = past.body.sprints.find((x) => x.id === sprintId);
  assert.deepEqual(mine.me, { score: me.score, rank: me.rank });
});
