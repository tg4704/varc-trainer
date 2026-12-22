// The sums behind the 23 Dec additions: goals, the QA path, the weekly
// summary and mixed sets.
"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { nextCatYear, shape } = require("./goals");
const { nextUp, ORDER } = require("./path");
const { compare } = require("./weekMath");
const M = require("./mixedMath");
const { SKILLS } = require("./registry");

test("the next CAT rolls over once this year's day is done", () => {
  assert.equal(nextCatYear(new Date("2026-11-29T06:00:00Z")), 2026); // CAT day
  assert.equal(nextCatYear(new Date("2026-11-29T18:29:00Z")), 2026); // 23:59 IST
  assert.equal(nextCatYear(new Date("2026-11-29T18:31:00Z")), 2027); // past midnight IST
  assert.equal(nextCatYear(new Date("2026-12-23T06:00:00Z")), 2027);
});

test("a year that has gone by is asked again, 'not sure' is kept", () => {
  const now = new Date("2026-12-23T06:00:00Z");
  assert.deepEqual(shape({ cat_year: 2026, weak_section: "varc" }, now), { catYear: null, weakSection: "varc" });
  assert.deepEqual(shape({ cat_year: 0, weak_section: "all" }, now), { catYear: 0, weakSection: "all" });
  assert.deepEqual(shape(null, now), { catYear: null, weakSection: null });
});

const st = (state, extra = {}) => ({ playable: true, state, ...extra });
const QA = SKILLS.filter((s) => s.section === "qa");

test("the QA path has every QA skill once", () => {
  assert.deepEqual([...ORDER.qa].sort(), QA.map((s) => s.id).sort());
});

test("the path: new skills in order, then what's started, and at most one rusty", () => {
  const stats = new Map(QA.map((s) => [s.id, st("new")]));
  assert.deepEqual(nextUp("qa", QA, stats), ["qa-squares", "qa-fractions", "qa-percent-chains"]);
  assert.deepEqual(nextUp("qa", QA, stats, { except: "qa-squares" }), ["qa-fractions", "qa-percent-chains", "qa-trick-mul"]);
  const guestIds = ["qa-squares", "qa-cubes", "qa-fractions"];
  assert.deepEqual(nextUp("qa", QA, stats, { open: (s) => guestIds.includes(s.id) }), ["qa-squares", "qa-fractions", "qa-cubes"]);
  stats.set("qa-primes", st("mastered", { fresh: { state: "rusty" } }));
  stats.set("qa-cubes", st("mastered", { fresh: { state: "rusty" } }));
  stats.set("qa-trick-geo", st("progress"));
  assert.deepEqual(nextUp("qa", QA, stats), ["qa-cubes", "qa-trick-geo", "qa-squares"]);
  for (const id of ORDER.qa) stats.set(id, st("mastered", { fresh: { state: "fresh" } }));
  assert.deepEqual(nextUp("qa", QA, stats), []);
  assert.deepEqual(nextUp("dilr", QA, stats), []);
});

const rows = (skillId, week, n, right, timeMs, level = 2) =>
  Array.from({ length: n }, (_, i) => ({ skillId, level, week, correct: i < right, timeMs }));

test("the week: faster and slipped need five answers a side at the same level", () => {
  const r = compare([
    ...rows("a", false, 10, 8, 5000), ...rows("a", true, 10, 8, 4000), // 20% faster
    ...rows("b", false, 10, 9, 5000), ...rows("b", true, 10, 6, 5000), // accuracy fell
    ...rows("c", false, 10, 9, 4000), ...rows("c", true, 10, 9, 5200), // slower
    ...rows("d", false, 4, 4, 5000), ...rows("d", true, 10, 10, 1000), // too few before
    ...rows("e", false, 10, 10, 5000, 1), ...rows("e", true, 10, 5, 9000, 2), // harder level: no comparison
    ...rows("f", false, 10, 10, 5000), ...rows("f", true, 10, 8, 3000), // faster by being careless
  ]);
  assert.deepEqual(r.faster.map((x) => x.skillId), ["a"]);
  assert.deepEqual(r.slipped.map((x) => [x.skillId, x.by]).sort(), [["b", "accuracy"], ["c", "time"], ["f", "accuracy"]]);
});

test("mixed sets: skills are shared out evenly and long sections are capped", () => {
  const s = (id, section) => ({ id, section });
  const pool = [...Array(8)].map((_, i) => s(`d${i}`, "dilr")).concat([...Array(8)].map((_, i) => s(`q${i}`, "qa")));
  const got = M.choose(pool);
  assert.equal(got.length, M.SIZE);
  assert.equal(got.filter((x) => x.section === "dilr").length, 3);
  const small = M.choose([s("a", "qa"), s("b", "qa"), s("c", "dilr")]);
  assert.equal(small.length, M.SIZE);
  assert.equal(small.filter((x) => x.section === "dilr").length, 3);
  assert.equal(M.choose([s("a", "dilr"), s("b", "dilr"), s("c", "dilr")]).length, M.SIZE);
  assert.equal(M.choose([]).length, 0);
});

test("mixed sets: each step's clock is tighter, and quick questions get 15 seconds", () => {
  const pars = Array(10).fill(2);
  const clocks = M.PACE.map((_, i) => M.clockSec(pars, i + 1));
  assert.equal(clocks[1], 150);
  for (let i = 1; i < clocks.length; i++) assert.ok(clocks[i] < clocks[i - 1]);
});
