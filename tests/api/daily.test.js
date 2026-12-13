// The Daily Three, streaks and points (MVP_PLAN.md §3.6–§3.8), played as a
// guest so no account is needed.
//
// Answering a daily item adds to everyone's "62% got it right" numbers, so
// the tests that answer only run with DATABASE_URL set (local or staging),
// and delete their guest afterwards. Against production only the read-only
// checks run.
"use strict";

const { test, after } = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("crypto");
const { api } = require("../support/apiClient");
const { hasDb, query, closeDb } = require("../support/db");

const guest = crypto.randomUUID();
const as = { headers: { "X-Guest-Id": guest } };
const skip = !hasDb();

after(async () => {
  if (hasDb()) await query("DELETE FROM guests WHERE id = $1", [guest]).catch(() => {});
  await closeDb();
});

// An answer for any format. Right or wrong doesn't matter here.
const anyAnswer = (q) => {
  if (q.format === "mcq") return { index: 0 };
  if (q.format === "yes-no") return { yes: true };
  if (q.format === "multi") return { indices: q.prompt.questions.map(() => 0) };
  if (q.format === "buckets") return { buckets: q.prompt.statements.map(() => 0) };
  // the VARC formats, which turn up in the daily from M8 on
  if (q.format === "tap") return { indices: [] };
  if (q.format === "pick") return { indices: [...Array(q.prompt.pick).keys()] };
  if (q.format === "sequence") return { value: q.prompt.items.map((_, i) => i + 1).join("") };
  return { value: "1" };
};

test("today's set: three items, one per slot, nothing given away", async () => {
  const res = await api.get("/api/daily/today", as);
  assert.equal(res.status, 200);
  assert.match(res.body.date, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(res.body.items.length, 3);
  assert.deepEqual(res.body.items.map((i) => i.slot), [0, 1, 2]);
  for (const it of res.body.items) {
    assert.ok(it.skillId && it.name);
    assert.equal(it.question, undefined, "a guest never gets the question with its answer");
  }
});

test("the summary works for someone with no history", async () => {
  const res = await api.get("/api/me/summary", { headers: { "X-Guest-Id": crypto.randomUUID() } });
  assert.equal(res.status, 200);
  assert.equal(res.body.streak.current, 0);
  assert.equal(res.body.points.balance, 0);
});

test("spending points needs an account", async () => {
  for (const path of ["/api/me/freeze", "/api/me/repair"]) {
    const res = await api.post(path, as);
    assert.equal(res.status, 401, path);
  }
});

test("a forged or non-daily token is refused", async () => {
  const res = await api.post("/api/daily/answer", { ...as, body: { token: "abc.def.ghi-forged-token", response: { index: 0 } } });
  assert.equal(res.status, 400);
});

test("a bad date is a 400, a future one a 404", async () => {
  assert.equal((await api.get("/api/daily/12-12-2026", as)).status, 400);
  assert.equal((await api.get("/api/daily/2999-01-01", as)).status, 404);
});

test("playing all three: one try each, then the streak day and points", { skip }, async () => {
  let last;
  for (const slot of [0, 1, 2]) {
    const start = await api.post("/api/daily/start", { ...as, body: { slot } });
    assert.equal(start.status, 200);
    const body = { token: start.body.token, response: anyAnswer(start.body), timeMs: 20000 };
    last = await api.post("/api/daily/answer", { ...as, body });
    assert.equal(last.status, 200);
    assert.equal(typeof last.body.correct, "boolean");
    assert.ok(last.body.stats.solvers >= 1);
    assert.equal(last.body.answer, undefined, "guests get right or wrong only");

    // the same token again, and a fresh start for the same slot, are both refused
    assert.equal((await api.post("/api/daily/answer", { ...as, body })).status, 409);
    assert.equal((await api.post("/api/daily/start", { ...as, body: { slot } })).status, 409);
  }
  assert.ok(last.body.completed, "the third answer completes the day");
  assert.equal(last.body.completed.streak, 1);

  const sum = await api.get("/api/me/summary", as);
  assert.equal(sum.body.streak.current, 1);
  assert.equal(sum.body.streak.todayDone, true);
  assert.ok(sum.body.points.balance >= 10, "+10 for finishing the daily");
  assert.ok(sum.body.badges.some((b) => b.id === "first-daily"));

  const today = await api.get("/api/daily/today", as);
  assert.ok(today.body.completed);
  assert.ok(today.body.items.every((i) => i.done && i.stats));
});
