// December's additions: the two questions about someone's CAT, the suggested
// QA skills, the weekly summary and mixed sets.
"use strict";

const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const { api, withRateLimitRetry } = require("../support/apiClient");
const { hasDb, query, closeDb } = require("../support/db");
const { createVerifiedUser, deleteUser } = require("../support/fixtures");

const skip = !hasDb();
const guest = crypto.randomUUID();
const G = { headers: { "X-Guest-Id": guest } };
let user = null;
let other = null;

before(async (t) => {
  if (skip) return;
  user = await createVerifiedUser(t);
  other = await createVerifiedUser(t);
});
after(async () => {
  if (!skip) await query("DELETE FROM guests WHERE id = $1", [guest]).catch(() => {});
  for (const u of [user, other]) if (u) await deleteUser(u).catch(() => {});
  await closeDb();
});
const as = (u) => ({ token: u.token });
const goals = async (who) => (await api.get("/api/me/summary", who)).body.goals;

test("a guest's CAT year and weakest section are saved, checked and carried to the account", { skip }, async () => {
  // a guest exists from their first answer
  await api.post("/api/drill/qa-squares/next", { ...G, body: {} }).then((q) =>
    api.post("/api/drill/answer", { ...G, body: { token: q.body.token, response: { value: 1 }, timeMs: 3000 } }));
  const before = await goals(G);
  assert.equal(before.catYear, null);
  assert.equal(before.years.length, 2);
  const year = before.years[1];
  assert.equal((await api.patch("/api/me/goals", { ...G, body: { catYear: year } })).status, 200);
  assert.equal((await api.patch("/api/me/goals", { ...G, body: { weakSection: "dilr" } })).status, 200);
  assert.equal((await api.patch("/api/me/goals", { ...G, body: { catYear: 2020 } })).status, 400);
  assert.equal((await api.patch("/api/me/goals", { ...G, body: { weakSection: "history" } })).status, 400);
  const now = await goals(G);
  assert.deepEqual([now.catYear, now.weakSection], [year, "dilr"]);

  // the account already said VARC: that stays, the year comes over
  await api.patch("/api/me/goals", { ...as(other), body: { weakSection: "varc" } });
  const login = await withRateLimitRetry(() =>
    api.post("/api/auth/login", { ...G, body: { identifier: other.username, password: other.password } }));
  assert.equal(login.status, 200);
  const merged = await goals(as(other));
  assert.deepEqual([merged.catYear, merged.weakSection], [year, "varc"]);
});

test("QA suggests up to three skills, and only open ones to a guest", { skip }, async () => {
  const mine = (await api.get("/api/skills?section=qa", as(user))).body.path;
  assert.ok(mine.length > 0 && mine.length <= 3, String(mine));
  const theirs = (await api.get("/api/skills?section=qa", { headers: { "X-Guest-Id": crypto.randomUUID() } })).body.path;
  assert.ok(theirs.every((id) => ["qa-squares", "qa-cubes", "qa-fractions"].includes(id)), String(theirs));
});

test("the weekly summary waits for a week with practice, then says what changed", { skip }, async () => {
  const empty = (await api.get("/api/me/week", as(user))).body;
  assert.equal(empty.ready, false);
  // last Wednesday and the one before, by the server's own dates
  const ins = (ms, days) => query(
    `INSERT INTO reps (user_id, skill_id, level, is_correct, time_ms, token_nonce, created_at)
     SELECT $1, 'qa-multiply', 3, TRUE, $2, gen_random_uuid(), ($3::date - $4::int + TIME '12:00') AT TIME ZONE 'Asia/Kolkata' FROM generate_series(1, 6)`,
    [user.id, ms, empty.start, days]);
  await ins(4000, -2);
  await ins(9000, 5);
  const w = (await api.get("/api/me/week", as(user))).body;
  assert.equal(w.ready, true);
  assert.deepEqual([w.now.answered, w.now.correct, w.now.days], [6, 6, 1]);
  assert.equal(w.before.answered, 6);
  assert.deepEqual(w.faster.map((f) => [f.skillId, f.ms, f.msBefore]), [["qa-multiply", 4000, 9000]]);
});

const LEVELLED = ["qa-multiply", "qa-percent-chains", "dilr-di-calc", "dilr-minmax"];
const master = (ids) => query(
  "INSERT INTO user_skills (user_id, skill_id, level, unlocked_level, fresh_at) SELECT $1, x, 5, 5, NOW() FROM unnest($2::text[]) x", [user.id, ids]);
let setId = null;

test("mixed sets need an account and three mastered skills", { skip }, async () => {
  assert.equal((await api.get("/api/mixed", { headers: { "X-Guest-Id": crypto.randomUUID() } })).status, 401);
  assert.equal((await api.post("/api/mixed/start", { ...as(user), body: {} })).status, 409);
  await master(LEVELLED);
  const m = (await api.get("/api/mixed", as(user))).body;
  assert.equal(m.skills.length, LEVELLED.length);
  assert.deepEqual([m.cleared, m.open, m.running], [0, 1, null]);
});

test("a set can't be started twice, seen by someone else, or read for its answers", { skip }, async () => {
  const [a, b] = await Promise.all([1, 2].map(() => api.post("/api/mixed/start", { ...as(user), body: { step: 5 } })));
  assert.equal(a.status, 200);
  assert.equal(a.body.id, b.body.id);
  setId = a.body.id;
  const s = (await api.get(`/api/mixed/${setId}`, as(user))).body;
  assert.equal(s.state, "running");
  assert.equal(s.step, 1, "a locked step falls back to the one that's open");
  assert.equal(s.items.length, 10);
  for (const it of s.items) assert.ok(!("answer" in it) && !("explanation" in it));
  assert.equal((await api.get(`/api/mixed/${setId}`, as(other))).status, 404);
  assert.equal((await api.post(`/api/mixed/${setId}/submit`, as(other))).status, 404);
});

test("eight right in time clears the step and pays once", { skip }, async () => {
  // hand the first set in blank: it reads as not cleared, with the answers
  await api.post(`/api/mixed/${setId}/submit`, as(user));
  const blank = (await api.get(`/api/mixed/${setId}`, as(user))).body;
  assert.deepEqual([blank.passed, blank.skipped, blank.points], [false, 10, 0]);
  assert.equal((await api.post(`/api/mixed/${setId}/answer`, { ...as(user), body: { i: 0, response: null } })).status, 409);

  // the same questions again, answered from the marked set
  const again = (await query(
    `INSERT INTO mixed_sets (user_id, step, items_json, started_at, deadline_at)
     SELECT user_id, 1, items_json, NOW(), NOW() + INTERVAL '10 minutes' FROM mixed_sets WHERE id = $1 RETURNING id`, [setId])).rows[0].id;
  for (const it of blank.items.slice(0, 8)) {
    const r = await api.post(`/api/mixed/${again}/answer`, { ...as(user), body: { i: it.i, response: it.answer } });
    assert.equal(r.status, 200, JSON.stringify([it.format, it.answer, r.body]));
  }
  await Promise.all([1, 2].map(() => api.post(`/api/mixed/${again}/submit`, as(user))));
  const done = (await api.get(`/api/mixed/${again}`, as(user))).body;
  assert.deepEqual([done.passed, done.correct, done.points], [true, 8, 15]);
  const paid = await query("SELECT delta FROM points_ledger WHERE user_id = $1 AND reason = 'mixed'", [user.id]);
  assert.deepEqual(paid.rows.map((r) => r.delta), [15]);
  assert.equal((await api.get("/api/mixed", as(user))).body.open, 2);
});

test("a set left alone is closed when its time is up", { skip }, async () => {
  const { id } = (await api.post("/api/mixed/start", { ...as(user), body: {} })).body;
  await query("UPDATE mixed_sets SET started_at = NOW() - INTERVAL '1 hour', deadline_at = NOW() - INTERVAL '30 minutes' WHERE id = $1", [id]);
  const m = (await api.get("/api/mixed", as(user))).body;
  assert.equal(m.running, null);
  assert.equal(m.past[0].id, id);
  assert.equal(m.past[0].timeMs, 30 * 60 * 1000);
});
