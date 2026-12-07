const test = require("node:test");
const assert = require("node:assert/strict");
const { makeRng, newSeed } = require("./rng");

// Every test uses fixed seeds, so the statistical checks are deterministic:
// they either always pass or always fail, they can't flake.

const draws = (rng, n, fn = () => rng.next()) => Array.from({ length: n }, fn);

test("same seed gives the same sequence, for every method", () => {
  for (const seed of [0, 1, 42, 123456789, 2 ** 31, 2 ** 32 - 2]) {
    const a = makeRng(seed);
    const b = makeRng(seed);
    assert.deepEqual(draws(a, 500), draws(b, 500));
    assert.deepEqual(draws(a, 200, () => a.int(1, 100)), draws(b, 200, () => b.int(1, 100)));
    assert.deepEqual(draws(a, 200, () => a.pick(["x", "y", "z"])), draws(b, 200, () => b.pick(["x", "y", "z"])));
    assert.deepEqual(draws(a, 200, () => a.chance(0.3)), draws(b, 200, () => b.chance(0.3)));
    assert.deepEqual(a.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]), b.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]));
  }
});

test("a seed read back as a string (BIGINT from pg) gives the same sequence as the number", () => {
  for (const seed of [7, 3_000_000_000, 2 ** 32 - 2]) {
    assert.deepEqual(draws(makeRng(String(seed)), 50), draws(makeRng(seed), 50));
  }
});

test("different seeds give different sequences", () => {
  assert.notDeepEqual(draws(makeRng(1), 10), draws(makeRng(2), 10));
  // across 1,000 consecutive seeds, the first ten draws never collide
  const seen = new Set();
  for (let seed = 0; seed < 1000; seed++) seen.add(draws(makeRng(seed), 10).join(","));
  assert.equal(seen.size, 1000);
  // and consecutive seeds' first draws spread across [0, 1), not clumped
  const buckets = new Array(10).fill(0);
  for (let seed = 1; seed <= 1000; seed++) buckets[Math.floor(makeRng(seed).next() * 10)]++;
  for (const b of buckets) assert.ok(b > 60 && b < 140, `first-draw buckets ${buckets}`);
});

test("next() stays in [0, 1)", () => {
  for (const seed of [0, 1, 99, 2 ** 32 - 2]) {
    const rng = makeRng(seed);
    for (let i = 0; i < 20000; i++) {
      const x = rng.next();
      assert.ok(x >= 0 && x < 1, `next() gave ${x}`);
    }
  }
});

test("int(lo, hi) stays inside the range, both ends included, and hits both ends", () => {
  const cases = [
    [1, 6],
    [0, 1],
    [-3, 3],
    [2, 20],
    [101, 109],
    [0, 999],
  ];
  for (const [lo, hi] of cases) {
    const rng = makeRng(lo * 1000 + hi);
    const hits = new Set();
    for (let i = 0; i < 50000; i++) {
      const v = rng.int(lo, hi);
      assert.ok(Number.isInteger(v) && v >= lo && v <= hi, `int(${lo}, ${hi}) gave ${v}`);
      hits.add(v);
    }
    assert.ok(hits.has(lo), `int(${lo}, ${hi}) never gave ${lo}`);
    assert.ok(hits.has(hi), `int(${lo}, ${hi}) never gave ${hi}`);
    if (hi - lo < 200) assert.equal(hits.size, hi - lo + 1, `int(${lo}, ${hi}) missed some values`);
  }
});

test("int(n, n) always returns n", () => {
  const rng = makeRng(5);
  for (let i = 0; i < 100; i++) assert.equal(rng.int(7, 7), 7);
});

test("int is close to uniform", () => {
  // 100k draws over 10 values: about 10,000 each, standard deviation about 95.
  // ±600 is more than six deviations, so a fixed-seed run can't fail by chance.
  const rng = makeRng(2026);
  const counts = new Array(10).fill(0);
  for (let i = 0; i < 100000; i++) counts[rng.int(0, 9)]++;
  for (const c of counts) assert.ok(c > 9400 && c < 10600, `counts ${counts}`);
});

test("pick only returns members of the array, and reaches all of them", () => {
  const arr = ["a", "b", "c", "d", "e"];
  const rng = makeRng(11);
  const counts = new Map();
  for (let i = 0; i < 10000; i++) {
    const v = rng.pick(arr);
    assert.ok(arr.includes(v), `pick gave ${v}`);
    counts.set(v, (counts.get(v) || 0) + 1);
  }
  assert.equal(counts.size, arr.length);
  for (const [, c] of counts) assert.ok(c > 1700 && c < 2300, `pick counts ${[...counts]}`);
  // a one-item array always gives that item
  assert.equal(makeRng(3).pick(["only"]), "only");
});

test("chance(p) is true about p of the time, and never/always at 0/1", () => {
  const rng = makeRng(77);
  let t = 0;
  for (let i = 0; i < 20000; i++) if (rng.chance(0.3)) t++;
  assert.ok(t / 20000 > 0.28 && t / 20000 < 0.32, `chance(0.3) was true ${t / 200}% of the time`);
  for (let i = 0; i < 2000; i++) {
    assert.equal(rng.chance(0), false);
    assert.equal(rng.chance(1), true);
  }
});

test("shuffle is a permutation, leaves the input alone and loses nothing", () => {
  const rng = makeRng(8);
  for (let n = 0; n <= 12; n++) {
    const input = Array.from({ length: n }, (_, i) => i * 3);
    const before = [...input];
    const out = rng.shuffle(input);
    assert.deepEqual(input, before, "input was mutated");
    assert.notEqual(out, input, "shuffle should return a copy");
    assert.equal(out.length, n);
    assert.deepEqual([...out].sort((a, b) => a - b), before);
  }
  // duplicates and mixed values survive
  const mixed = [1, 1, 2, "2", null, undefined, { a: 1 }];
  const out = makeRng(9).shuffle(mixed);
  assert.equal(out.length, mixed.length);
  for (const v of mixed) assert.equal(out.filter((x) => x === v).length, mixed.filter((x) => x === v).length);
});

test("shuffle is close to uniform", () => {
  // Where does the first of 6 items end up? Each slot should get ~1/6.
  const rng = makeRng(31337);
  const trials = 60000;
  const slots = new Array(6).fill(0);
  for (let i = 0; i < trials; i++) slots[rng.shuffle([0, 1, 2, 3, 4, 5]).indexOf(0)]++;
  for (const s of slots) assert.ok(s > 9400 && s < 10600, `slots ${slots}`);
});

test("newSeed gives safe whole numbers that fit reps.seed (BIGINT) and makeRng", () => {
  const seen = new Set();
  for (let i = 0; i < 5000; i++) {
    const s = newSeed();
    assert.ok(Number.isSafeInteger(s), `seed ${s} isn't a safe integer`);
    assert.ok(s >= 0 && s < 2 ** 32, `seed ${s} is outside 32 bits`);
    assert.ok(BigInt(s) <= 2n ** 63n - 1n);
    // makeRng reads the seed as a uint32, so no two seeds alias each other
    assert.equal(s >>> 0, s);
    // and it survives a JSON round trip (it travels inside the rep token)
    assert.equal(JSON.parse(JSON.stringify({ r: s })).r, s);
    seen.add(s);
  }
  assert.ok(seen.size > 4990, `only ${seen.size} distinct seeds in 5000`);
});
