// DILR drills (M6): a set's two questions (multi) and sorting statements
// into Must, Could and Cannot (buckets), played as a guest. From M7, Set
// selection: a set to rate after a 90-second peek, and pick 2 of 4.
//
// Answering writes a rep, so those tests only run with DATABASE_URL set and
// delete their guest afterwards, like daily.test.js.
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

const next = (skill) => api.post(`/api/drill/${skill}/next`, { ...as, body: {} });
const nothingGivenAway = (prompt) => !/"(answer|answers|correct|isCorrect|solution)"/.test(JSON.stringify(prompt));

test("a grid set comes with its clues and two questions, and no answer", async () => {
  const res = await next("dilr-grid");
  assert.equal(res.status, 200);
  assert.equal(res.body.format, "multi");
  assert.equal(res.body.prompt.figure.kind, "puzzle");
  assert.ok(res.body.prompt.figure.clues.length >= 2);
  assert.equal(res.body.prompt.questions.length, 2);
  assert.ok(nothingGivenAway(res.body.prompt));
});

test("a set: a verdict for each question, and no answer for a guest", { skip }, async () => {
  const q = await next("dilr-grid");
  // half an answer is turned away, and doesn't use up the question
  const half = await api.post("/api/drill/answer", { ...as, body: { token: q.body.token, response: { indices: [0] } } });
  assert.equal(half.status, 400);

  const res = await api.post("/api/drill/answer", { ...as, body: { token: q.body.token, response: { indices: [0, 0] }, timeMs: 30000 } });
  assert.equal(res.status, 200);
  assert.equal(res.body.parts.length, 2);
  assert.ok(res.body.parts.every((p) => typeof p === "boolean"));
  assert.equal(res.body.correct, res.body.parts.every(Boolean));
  assert.equal(res.body.answer, undefined, "guests get right or wrong only");
});

test("sorting statements: one verdict per statement", { skip }, async () => {
  const q = await next("dilr-certainty");
  assert.equal(q.status, 200);
  assert.equal(q.body.format, "buckets");
  assert.deepEqual(q.body.prompt.buckets, ["Must be true", "Could be true", "Cannot be true"]);
  assert.ok(nothingGivenAway(q.body.prompt));
  const n = q.body.prompt.statements.length;
  const res = await api.post("/api/drill/answer", { ...as, body: { token: q.body.token, response: { buckets: Array(n).fill(1) } } });
  assert.equal(res.status, 200);
  assert.equal(res.body.parts.length, n);
  assert.equal(res.body.correct, res.body.parts.every(Boolean));
});

test("a seat-picture question: one picture per option", async () => {
  const res = await next("dilr-translate");
  assert.equal(res.status, 200);
  assert.equal(res.body.format, "mcq");
  if (res.body.prompt.optionFigs) assert.equal(res.body.prompt.optionFigs.length, res.body.prompt.options.length);
});

// ── Set selection (M7) ──
const keptBack = (prompt) => !/"(difficulty|score|signals|why|answers)"/.test(JSON.stringify(prompt));

// the bank serves rate questions first; skip past them to a pick question
async function nextPick() {
  const seen = [];
  for (let i = 0; i < 60; i++) {
    const r = await api.post("/api/drill/dilr-set-select/next", { ...as, body: { exclude: seen.slice(-50) } });
    if (r.body.format === "pick") return r;
    seen.push(r.body.itemId);
  }
  return null;
}

test("set selection: a set to rate, shown for 90 seconds, with its rating kept back", { skip }, async () => {
  const res = await next("dilr-set-select");
  assert.equal(res.status, 200);
  assert.equal(res.body.format, "mcq");
  assert.equal(res.body.prompt.figure.kind, "dset");
  assert.equal(res.body.prompt.figure.sets.length, 1);
  assert.equal(res.body.prompt.peek, 90);
  assert.ok(res.body.prompt.figure.sets[0].questions.length === 4);
  assert.ok(nothingGivenAway(res.body.prompt) && keptBack(res.body.prompt));
});

test("set selection: pick 2 of 4, two marks back, and one pick is turned away", { skip }, async () => {
  const q = await nextPick();
  assert.ok(q, "no pick question found");
  assert.equal(q.body.prompt.figure.sets.length, 4);
  assert.equal(q.body.prompt.pick, 2);
  assert.ok(keptBack(q.body.prompt));
  const one = await api.post("/api/drill/answer", { ...as, body: { token: q.body.token, response: { indices: [0] } } });
  assert.equal(one.status, 400);
  const two = await api.post("/api/drill/answer", { ...as, body: { token: q.body.token, response: { indices: [3, 1] }, timeMs: 60000 } });
  assert.equal(two.status, 200);
  assert.equal(two.body.parts.length, 2);
  assert.equal(typeof two.body.correct, "boolean");
  assert.equal(two.body.answer, undefined, "a guest isn't shown the answer");
});
