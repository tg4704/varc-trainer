const test = require("node:test");
const assert = require("node:assert/strict");
const { shuffle } = require("./shuffle");

test("shuffle returns a permutation and leaves the input untouched", () => {
  const input = [1, 2, 3, 4, 5, 6, 7, 8];
  const out = shuffle(input);
  assert.deepEqual(input, [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.notEqual(out, input);
  assert.deepEqual([...out].sort((a, b) => a - b), input);
});

test("shuffle is close to uniform (the biased sort idiom fails this)", () => {
  // Over 40k shuffles of 8 items, the first element should land in slot 0
  // about 1/8 = 12.5% of the time. The old sort(() => Math.random() - 0.5)
  // put it there ~22%. Bounds are loose enough to never flake.
  const trials = 40000;
  let firstStaysFirst = 0;
  for (let i = 0; i < trials; i++) {
    if (shuffle([0, 1, 2, 3, 4, 5, 6, 7])[0] === 0) firstStaysFirst++;
  }
  const share = firstStaysFirst / trials;
  assert.ok(share > 0.11 && share < 0.14, `first element stayed first ${(share * 100).toFixed(1)}% of the time`);
});
