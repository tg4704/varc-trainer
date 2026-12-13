"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const S = require("./sprintMath");

test("Sundays: this one, the next and the last", () => {
  assert.equal(S.isSunday("2026-12-13"), true);
  assert.equal(S.isSunday("2026-12-14"), false);
  assert.equal(S.nextSunday("2026-12-13"), "2026-12-13");
  assert.equal(S.nextSunday("2026-12-14"), "2026-12-20");
  assert.equal(S.nextSunday("2026-12-19"), "2026-12-20");
  assert.equal(S.lastSunday("2026-12-13"), "2026-12-06");
  assert.equal(S.lastSunday("2026-12-16"), "2026-12-13");
});

test("the window is the IST day, and the deadline never runs past it", () => {
  const { opensAt, closesAt } = S.windowFor("2026-12-13");
  assert.equal(opensAt.toISOString(), "2026-12-12T18:30:00.000Z");
  assert.equal(closesAt.toISOString(), "2026-12-13T18:30:00.000Z");
  assert.equal(S.deadlineFor("2026-12-13T10:00:00Z", closesAt).toISOString(), "2026-12-13T10:20:00.000Z");
  // starting at 23:50 IST leaves 10 minutes
  assert.equal(S.deadlineFor("2026-12-13T18:20:00Z", closesAt).toISOString(), "2026-12-13T18:30:00.000Z");
});

const items = [
  { format: "mcq", answer: { index: 2 } },
  { format: "mcq", answer: { index: 1 } },
  { format: "tita-number", answer: { value: 42 } },
  { format: "tita-number", answer: { value: 7 } },
  { format: "yes-no", answer: { yes: false } },
  { format: "sequence", answer: { order: "2143" } },
];

test("CAT marking: +3, -1 for a wrong choice, 0 for a wrong typed answer or a skip", () => {
  const r = S.score(items, {
    0: { index: 2 }, // right
    1: { index: 0 }, // wrong mcq
    2: { value: "42" }, // right
    3: { value: "8" }, // wrong tita
    4: { yes: true }, // wrong yes-no
    // 5 skipped
  });
  assert.deepEqual(r.per.map((p) => p.marks), [3, -1, 3, 0, -1, 0]);
  assert.equal(r.score, 4);
  assert.deepEqual([r.correct, r.wrong, r.skipped], [2, 3, 1]);
  // an answer that doesn't fit the question counts as a skip
  assert.deepEqual(S.mark(items[5], { value: "1123" }), { answered: false, correct: false, marks: 0 });
  assert.equal(S.mark(items[5], { value: "2 1 4 3" }).marks, 3);
});

test("rank: score first, then time; equal both share a place", () => {
  const out = S.rank([
    { id: "a", score: 12, timeMs: 900 },
    { id: "b", score: 15, timeMs: 1200 },
    { id: "c", score: 12, timeMs: 800 },
    { id: "d", score: 12, timeMs: 800 },
    { id: "e", score: 3, timeMs: 100 },
  ]);
  assert.deepEqual(out.map((e) => `${e.id}${e.rank}`), ["b1", "c2", "d2", "a4", "e5"]);
});

test("points need an answer, and the top places need a score above zero", () => {
  assert.deepEqual(S.pointsFor({ answered: 0, score: 0, rank: 1 }), []);
  assert.deepEqual(S.pointsFor({ answered: 3, score: 0, rank: 1 }), [["enter", 15]]);
  assert.deepEqual(S.pointsFor({ answered: 5, score: 9, rank: 7 }), [["enter", 15], ["top10", 40]]);
  assert.deepEqual(S.pointsFor({ answered: 12, score: 30, rank: 1 }), [["enter", 15], ["top10", 40], ["first", 100]]);
  assert.deepEqual(S.pointsFor({ answered: 12, score: 30, rank: 11 }), [["enter", 15]]);
});
