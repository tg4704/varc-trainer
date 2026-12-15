// Mock Doctor (MVP_PLAN.md §3.13): the sample and options for anyone, and a
// whole cycle for a logged-in user: log, read the report, edit, the trend,
// points twice a week, the 5-mock badge, someone else's mock, delete.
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
const users = {};

async function makeUser(name) {
  const tag = `qa_mock_${name}_${crypto.randomBytes(3).toString("hex")}`;
  const row = await query(
    "INSERT INTO users (username, email, password_hash, email_verified) VALUES ($1, $2, 'x', 1) RETURNING id",
    [tag, `${tag}@qatest.local`]
  );
  users[name] = { id: row.rows[0].id, token: mintToken(row.rows[0].id) };
}

before(async () => {
  if (skip) return;
  for (const n of ["asha", "ben"]) await makeUser(n);
});

after(async () => {
  if (!skip) {
    const ids = Object.values(users).map((u) => u.id);
    if (ids.length) await query("DELETE FROM users WHERE id = ANY($1::int[])", [ids]);
  }
  await closeDb();
});

const as = (n) => ({ token: users[n].token });
const row = (section, topic, outcome, reason, timeSec = null) => ({ section, topic, outcome, reason, timeSec });
const mock = (over = {}) => ({
  series: "aimcat",
  name: "AIMCAT 2612",
  takenOn: "2026-11-29",
  scores: { overall: { score: "58", percentile: "81.3" } },
  items: [
    row("qa", "qa-number", "wrong", "slip", 120),
    row("qa", "qa-number", "wrong", "method"),
    row("dilr", "dilr-grouping", "unreached", null),
    { topic: "" },
    row("varc", "varc-rc-inference", "wrong", "trap", 90),
  ],
  ...over,
});

test("anyone gets the options and the sample report", async () => {
  const o = await api.get("/api/mocks/options");
  assert.equal(o.status, 200);
  assert.equal(o.body.series.length, 8);
  assert.ok(o.body.topics.every((t) => ["qa", "dilr", "varc"].includes(t.section)));
  assert.deepEqual(o.body.outcomes.map((x) => x.key), ["wrong", "skipped", "unreached"]);
  const s = await api.get("/api/mocks/sample");
  assert.equal(s.status, 200);
  // a DILR set or an RC passage counts every question it cost
  assert.equal(s.body.report.lost, s.body.items.reduce((n, i) => n + (i.qty || 1), 0));
  assert.ok(s.body.items.some((i) => i.qty > 1));
  assert.equal(o.body.topics.find((t) => t.key === "dilr-grouping").group, "set");
  assert.equal(o.body.topics.find((t) => t.key === "varc-rc-main").group, "passage");
  assert.equal(o.body.topics.find((t) => t.key === "varc-jumble").group, null);
  assert.equal(s.body.report.topTopics.length, 3);
  assert.ok(s.body.report.recommend.length > 0 && s.body.report.recommend.every((r) => r.name));
});

test("your own mocks need an account", { skip }, async () => {
  for (const [m, p] of [["get", "/api/mocks"], ["post", "/api/mocks"], ["get", "/api/mocks/1"], ["delete", "/api/mocks/1"]]) {
    const res = await api[m](p, m === "post" ? { body: mock() } : {});
    assert.equal(res.status, 401, `${m} ${p}`);
    assert.equal(res.body.reason, "login");
  }
});

test("log a mock, read the report, edit it, see the trend", { skip }, async () => {
  const bad = await api.post("/api/mocks", { ...as("asha"), body: mock({ items: [row("qa", "qa-number", "wrong", null)] }) });
  assert.equal(bad.status, 400);
  assert.match(bad.body.error, /Row 1: pick a reason/);
  const future = await api.post("/api/mocks", { ...as("asha"), body: mock({ takenOn: "2999-01-01" }) });
  assert.equal(future.status, 400);

  const a = await api.post("/api/mocks", { ...as("asha"), body: mock() });
  assert.equal(a.status, 201);
  assert.equal(a.body.points, 10);
  const r = await api.get(`/api/mocks/${a.body.id}`, as("asha"));
  assert.equal(r.status, 200);
  assert.deepEqual(r.body.mock.scores, { overall: { score: 58, percentile: 81.3 } });
  assert.equal(r.body.items.length, 4, "the blank row is left out");
  assert.equal(r.body.items[2].reason, "slow", "not reached means took too long");
  assert.equal(r.body.report.lost, 4);
  assert.deepEqual(r.body.report.byOutcome, { wrong: 3, skipped: 0, unreached: 1 });
  assert.equal(r.body.report.topTopics[0].key, "qa-number");

  // editing replaces the questions and earns nothing more
  const e = await api.put(`/api/mocks/${a.body.id}`, { ...as("asha"), body: mock({ name: "AIMCAT 2612 again", items: [row("varc", "varc-jumble", "wrong", "guess")] }) });
  assert.equal(e.status, 200);
  assert.equal(e.body.points, 0);
  const r2 = await api.get(`/api/mocks/${a.body.id}`, as("asha"));
  assert.equal(r2.body.mock.name, "AIMCAT 2612 again");
  assert.deepEqual(r2.body.items, [{ section: "varc", topic: "varc-jumble", outcome: "wrong", reason: "guess", timeSec: null, qty: 1 }]);

  const b = await api.post("/api/mocks", { ...as("asha"), body: mock({ name: "SimCAT 5", series: "simcat", takenOn: "2026-12-06" }) });
  assert.equal(b.body.points, 10);
  const list = await api.get("/api/mocks", as("asha"));
  assert.deepEqual(list.body.mocks.map((m) => m.name), ["SimCAT 5", "AIMCAT 2612 again"]);
  assert.deepEqual(list.body.trend.rows.map((m) => m.name), ["AIMCAT 2612 again", "SimCAT 5"]);
  assert.ok(list.body.trend.changes.length > 0);
});

test("points twice a week, the badge at 5, no one else's mocks", { skip }, async () => {
  // asha has had this week's two (the test above); a third earns nothing
  const c = await api.post("/api/mocks", { ...as("asha"), body: mock({ name: "CL 3" }) });
  assert.equal(c.body.points, 0);
  assert.equal(c.body.capped, true);
  await api.post("/api/mocks", { ...as("asha"), body: mock({ name: "CL 4" }) });
  const fifth = await api.post("/api/mocks", { ...as("asha"), body: mock({ name: "CL 5" }) });
  assert.deepEqual(fifth.body.badges.map((x) => x.id), ["mocks-5"]);
  const pts = await query("SELECT COUNT(*)::int AS n, SUM(delta)::int AS s FROM points_ledger WHERE user_id = $1 AND reason = 'mock'", [users.asha.id]);
  assert.deepEqual(pts.rows[0], { n: 2, s: 20 });

  // ben can't see, change or delete asha's
  const other = await api.get(`/api/mocks/${c.body.id}`, as("ben"));
  assert.equal(other.status, 404);
  assert.equal((await api.put(`/api/mocks/${c.body.id}`, { ...as("ben"), body: mock() })).status, 404);
  assert.equal((await api.delete(`/api/mocks/${c.body.id}`, as("ben"))).status, 404);
  assert.deepEqual((await api.get("/api/mocks", as("ben"))).body.mocks, []);

  // asha can delete hers, and it's gone
  assert.equal((await api.delete(`/api/mocks/${c.body.id}`, as("asha"))).status, 200);
  assert.equal((await api.get(`/api/mocks/${c.body.id}`, as("asha"))).status, 404);
  const left = await query("SELECT COUNT(*)::int AS n FROM mock_log_items WHERE mock_log_id = $1", [c.body.id]);
  assert.equal(left.rows[0].n, 0);
});

test("the data export includes your mocks", { skip }, async () => {
  const res = await api.get("/api/account/export", as("asha"));
  assert.equal(res.status, 200);
  assert.equal(res.body.mocks.length, 4);
  assert.ok(res.body.mocks.every((m) => Array.isArray(m.lostQuestions)));
});

test("a DILR set and an RC passage are one row each, with a count", { skip }, async () => {
  const body = mock({
    name: "Sets and passages",
    items: [
      { ...row("dilr", "dilr-grouping", "wrong", "slow", 600), qty: 3 },
      { ...row("varc", "varc-rc-main", "wrong", "trap"), qty: 2 },
      { ...row("qa", "qa-number", "wrong", "slip"), qty: 4 },
    ],
  });
  const a = await api.post("/api/mocks", { ...as("ben"), body });
  assert.equal(a.status, 201);
  const r = await api.get(`/api/mocks/${a.body.id}`, as("ben"));
  assert.deepEqual(r.body.items.map((i) => i.qty), [3, 2, 1]);
  assert.equal(r.body.report.lost, 6);
  assert.deepEqual(r.body.report.grid.map((g) => g.lost), [1, 3, 2]);
  const list = await api.get("/api/mocks", as("ben"));
  assert.equal(list.body.mocks.find((m) => m.id === a.body.id).lost, 6);
  const tooMany = await api.post("/api/mocks", { ...as("ben"), body: mock({ items: [{ ...row("dilr", "dilr-di", "wrong", "slip"), qty: 9 }] }) });
  assert.equal(tooMany.status, 400);
  assert.match(tooMany.body.error, /how many/);
});
