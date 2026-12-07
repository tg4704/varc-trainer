const test = require("node:test");
const assert = require("node:assert/strict");
const { MAX_LEVEL, LEVEL_WINDOW, LEVEL_NEED, median, readyToLevelUp, isMastered } = require("./levels");

// Build `recent` (newest first): `right` correct reps then wrong ones, all at `timeMs`.
const reps = (n, right, timeMs) => Array.from({ length: n }, (_, i) => ({ correct: i < right, timeMs }));
const withTimes = (times, right = times.length) => times.map((timeMs, i) => ({ correct: i < right, timeMs }));

test("constants match MVP_PLAN §3.3", () => {
  assert.equal(MAX_LEVEL, 5);
  assert.equal(LEVEL_WINDOW, 10);
  assert.equal(LEVEL_NEED, 8);
});

test("median: empty, odd, even, unsorted, and it doesn't touch the input", () => {
  assert.equal(median([]), null);
  assert.equal(median([7]), 7);
  assert.equal(median([3, 1, 2]), 2);
  assert.equal(median([4, 1, 3, 2]), 2.5);
  assert.equal(median([10, 20]), 15);
  assert.equal(median([5, 5, 5, 5]), 5);
  assert.equal(median([1000, 2, 3, 4, 900]), 4);
  // sorts numerically, not as strings
  assert.equal(median([100, 9, 20]), 20);
  const input = [9, 1, 5];
  median(input);
  assert.deepEqual(input, [9, 1, 5]);
});

test("readyToLevelUp: fewer than 10 reps is never enough", () => {
  for (let n = 0; n < 10; n++) assert.equal(readyToLevelUp(reps(n, n, 500), 3), false, `${n} perfect reps`);
  assert.equal(readyToLevelUp(reps(10, 10, 500), 3), true);
});

test("readyToLevelUp: 8 of 10 right is enough, 7 is not", () => {
  assert.equal(readyToLevelUp(reps(10, 8, 1000), 3), true);
  assert.equal(readyToLevelUp(reps(10, 9, 1000), 3), true);
  assert.equal(readyToLevelUp(reps(10, 7, 1000), 3), false);
  assert.equal(readyToLevelUp(reps(10, 0, 1000), 3), false);
  // which two are wrong doesn't matter
  const scattered = reps(10, 10, 1000);
  scattered[0].correct = false;
  scattered[9].correct = false;
  assert.equal(readyToLevelUp(scattered, 3), true);
});

test("readyToLevelUp: median exactly at par passes, a millisecond over fails", () => {
  assert.equal(readyToLevelUp(reps(10, 10, 3000), 3), true);
  assert.equal(readyToLevelUp(reps(10, 10, 3001), 3), false);
  // fractional par (qa-primes L1 is 2.5s)
  assert.equal(readyToLevelUp(reps(10, 10, 2500), 2.5), true);
  assert.equal(readyToLevelUp(reps(10, 10, 2501), 2.5), false);
});

test("readyToLevelUp: the median of a 10-rep window is the mean of the middle two", () => {
  // sorted: 1000 ×4, 2900, 3100, 9000 ×4 → median (2900 + 3100) / 2 = 3000 = par
  const atPar = withTimes([9000, 1000, 9000, 2900, 1000, 3100, 9000, 1000, 9000, 1000]);
  assert.equal(median(atPar.map((r) => r.timeMs)), 3000);
  assert.equal(readyToLevelUp(atPar, 3), true);
  // nudge the middle pair up 2ms → median 3001
  const over = withTimes([9000, 1000, 9000, 2900, 1000, 3102, 9000, 1000, 9000, 1000]);
  assert.equal(readyToLevelUp(over, 3), false);
});

test("readyToLevelUp: a slow median fails however accurate, and a few slow reps don't", () => {
  assert.equal(readyToLevelUp(reps(10, 10, 8000), 3), false);
  // four very slow reps still leave the median fast
  assert.equal(readyToLevelUp(withTimes([60000, 60000, 60000, 60000, 1000, 1000, 1000, 1000, 1000, 1000]), 3), true);
  // five slow reps drag the median past par
  assert.equal(readyToLevelUp(withTimes([60000, 60000, 60000, 60000, 60000, 1000, 1000, 1000, 1000, 1000]), 3), false);
});

test("readyToLevelUp: only the newest 10 reps count", () => {
  // 10 good recent reps, then a pile of old bad slow ones
  const good = [...reps(10, 10, 1000), ...reps(20, 0, 99000)];
  assert.equal(readyToLevelUp(good, 3), true);
  // 7 right recently, however many right ones came before
  const bad = [...reps(10, 7, 1000), ...reps(20, 20, 1000)];
  assert.equal(readyToLevelUp(bad, 3), false);
  // slow recently, fast before
  const slow = [...reps(10, 10, 5000), ...reps(20, 20, 100)];
  assert.equal(readyToLevelUp(slow, 3), false);
});

test("isMastered: default rule is 12 of the last 15 at or under par", () => {
  for (let n = 0; n < 15; n++) assert.equal(isMastered(reps(n, n, 500), 5), false, `${n} perfect reps`);
  assert.equal(isMastered(reps(15, 15, 500), 5), true);
  assert.equal(isMastered(reps(15, 12, 500), 5), true);
  assert.equal(isMastered(reps(15, 11, 500), 5), false);
  assert.equal(isMastered(reps(15, 15, 5000), 5), true, "median exactly at par");
  assert.equal(isMastered(reps(15, 15, 5001), 5), false);
  // only the newest 15 count
  assert.equal(isMastered([...reps(15, 12, 500), ...reps(30, 0, 99999)], 5), true);
  assert.equal(isMastered([...reps(15, 11, 500), ...reps(30, 30, 500)], 5), false);
});

test("isMastered: a custom rule (the trick skills' 8 of 10)", () => {
  const rule = { window: 10, need: 8 };
  assert.equal(isMastered(reps(9, 9, 500), 5, rule), false);
  assert.equal(isMastered(reps(10, 8, 500), 5, rule), true);
  assert.equal(isMastered(reps(10, 7, 500), 5, rule), false);
  assert.equal(isMastered(reps(10, 10, 6000), 5, rule), false);
  // an even window uses the mean of the middle two
  const atPar = withTimes([4000, 4000, 4000, 4000, 4900, 5100, 6000, 6000, 6000, 6000]);
  assert.equal(isMastered(atPar, 5, rule), true);
});
