// The Progress page's sums and the leaderboard's (MVP_PLAN.md §3.10, §3.14).
// Pure functions only, no DB.
const test = require("node:test");
const assert = require("node:assert/strict");
const { statusOf, leaks, SECTION_WEIGHT } = require("./progressMath");
const { ranked, currentStreak } = require("./boardMath");
const { addDays } = require("./streakMath");

const levelled = { id: "qa-squares", section: "qa", name: "Squares", kind: "levelled" };
const bank = { id: "varc-voice", section: "varc", name: "Whose voice", kind: "bank" };
const st = (o) => ({ reps: 0, correct: 0, last10: [], medianMs: null, par: 30, unlocked: 1, state: "new", ...o });

test("status: new, building, solid and ready", () => {
  assert.equal(statusOf(levelled, st()), "new");
  assert.equal(statusOf(levelled, st({ reps: 4, unlocked: 2, state: "progress" })), "building");
  assert.equal(statusOf(levelled, st({ reps: 40, unlocked: 3, state: "progress" })), "solid");
  assert.equal(statusOf(levelled, st({ reps: 90, unlocked: 5, state: "mastered" })), "ready");
  const seven = [1, 1, 1, 0, 1, 1, 0, 1, 0, 1];
  assert.equal(statusOf(bank, st({ reps: 10, last10: seven, state: "progress" })), "solid");
  assert.equal(statusOf(bank, st({ reps: 9, last10: seven.slice(0, 9), state: "progress" })), "building", "needs 10 answers");
  assert.equal(statusOf(bank, st({ reps: 10, last10: [1, 1, 1, 0, 1, 1, 0, 0, 0, 1], state: "progress" })), "building");
  assert.equal(statusOf(bank, st({ reps: 15, state: "mastered" })), "ready");
  assert.equal(statusOf(bank, st({ reps: 15, state: "mastered", fresh: { state: "due" } })), "ready");
  assert.equal(statusOf(levelled, st({ reps: 90, unlocked: 5, state: "mastered", fresh: { state: "rusty" } })), "rusty");
});

test("leaks: weakest first, weighted by section, mastered and barely tried left out", () => {
  const skills = [
    levelled,
    bank,
    { id: "dilr-grid", section: "dilr", name: "Grid", kind: "levelled" },
    { id: "qa-primes", section: "qa", name: "Primes", kind: "levelled" },
    { id: "varc-cloze", section: "varc", name: "Cloze", kind: "bank" },
  ];
  const stats = new Map([
    ["qa-squares", st({ reps: 10, correct: 5, last10: [1, 0, 1, 0, 1, 0, 1, 0, 1, 0], state: "progress" })],
    // same accuracy, but VARC carries more of the paper
    ["varc-voice", st({ reps: 10, correct: 5, last10: [1, 0, 1, 0, 1, 0, 1, 0, 1, 0], state: "progress" })],
    ["dilr-grid", st({ reps: 2, correct: 0, last10: [0, 0], state: "progress" })],
    ["qa-primes", st({ reps: 20, correct: 10, last10: [0, 0, 0, 0, 0], state: "mastered" })],
    ["varc-cloze", st({ reps: 10, correct: 10, last10: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1], state: "progress" })],
  ]);
  const out = leaks(skills, stats);
  assert.deepEqual(out.map((l) => l.id), ["varc-voice", "qa-squares"]);
  assert.equal(out[0].right, 5);
  assert.equal(out[0].of, 10);
  assert.ok(SECTION_WEIGHT.varc > SECTION_WEIGHT.qa);
});

test("leaks: slower than par counts, even when every answer is right", () => {
  const stats = new Map([["varc-voice", st({ reps: 10, correct: 10, last10: Array(10).fill(1), medianMs: 60000, par: 30, state: "progress" })]]);
  const [l] = leaks([bank], stats);
  assert.equal(l.slow, true);
  assert.equal(leaks([bank], new Map([["varc-voice", st({ reps: 10, correct: 10, last10: Array(10).fill(1), medianMs: 20000, par: 30, state: "progress" })]])).length, 0);
});

test("leaks: at most three", () => {
  const skills = ["a", "b", "c", "d", "e"].map((x) => ({ id: `qa-${x}`, section: "qa", name: x, kind: "bank" }));
  const stats = new Map(skills.map((s) => [s.id, st({ reps: 5, correct: 0, last10: [0, 0, 0, 0, 0], state: "progress" })]));
  assert.equal(leaks(skills, stats).length, 3);
});

test("ranked: ties share a rank and the next one skips", () => {
  const r = ranked([{ value: 9 }, { value: 7 }, { value: 7 }, { value: 3 }]);
  assert.deepEqual(r.map((x) => x.rank), [1, 2, 2, 4]);
});

test("currentStreak: counts done days, and a held freeze covers a missed day", () => {
  const today = "2026-12-13";
  const days = (done, boughtOn = []) => ({ done: new Set(done), frozen: new Set(), repaired: new Set(), boughtOn });
  const run = [-3, -2, -1].map((n) => addDays(today, n));
  assert.equal(currentStreak(days(run), today), 3);
  // missed yesterday with no freeze: broken
  const missed = [-4, -3, -2].map((n) => addDays(today, n));
  assert.equal(currentStreak(days(missed), today), 0);
  // missed yesterday with a freeze bought before it: still 3
  assert.equal(currentStreak(days(missed, [addDays(today, -5)]), today), 3);
  // doesn't change what it was given
  const d = days(missed, [addDays(today, -5)]);
  currentStreak(d, today);
  assert.equal(d.frozen.size, 0);
});
