// qa-cubes: 1,000 items per level, each answer worked out again here from
// the prompt alone.
const test = require("node:test");
const assert = require("node:assert/strict");
const gen = require("./qa-cubes");
const { check } = require("../formats");
const { makeRng } = require("../../lib/rng");

// ── shared checks, the same block in every generator test ──
const SUPS = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const SUBS = "₀₁₂₃₄₅₆₇₈₉";
// superscripts to ^n, subscripts to _n, thousands commas dropped: "2¹⁰" → "2^10"
const plain = (s) =>
  s
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (m) => `^${[...m].map((c) => SUPS.indexOf(c)).join("")}`)
    .replace(/[₀₁₂₃₄₅₆₇₈₉]+/g, (m) => `_${[...m].map((c) => SUBS.indexOf(c)).join("")}`)
    .replace(/(\d),(?=\d{3})/g, "$1");
const numbersIn = (s) => plain(s).match(/\d+(?:\.\d+)?/g) || [];
const BAD_COPY = /\b(crucial|key|leverage|delve|simply)\b|note that|!|undefined|NaN|Infinity|\bnull\b|\[object|—|–/i;
const asShown = (v) => String(Math.round(v * 100) / 100);
const SEEDS = Array.from({ length: 1000 }, (_, i) => i + 1);
const ITEMS = {};
for (let level = 1; level <= 5; level++) ITEMS[level] = SEEDS.map((s) => gen.generate(level, makeRng(s)));

function checkItem(item, label) {
  assert.ok(typeof item.key === "string" && item.key.length >= 1 && item.key.length <= 40, `${label}: key "${item.key}"`);
  // the key holds no number the question doesn't already show, so it can't give the answer away
  const shown = new Set(numbersIn(item.prompt.text));
  for (const t of numbersIn(item.key.slice(item.key.indexOf(":") + 1))) {
    assert.ok(shown.has(t), `${label}: key "${item.key}" holds ${t}, which "${item.prompt.text}" doesn't show`);
  }
  assert.ok(Array.isArray(item.explanation) && item.explanation.length > 0, `${label}: explanation`);
  let marked = 0;
  for (const part of item.explanation) {
    const isHl = part && typeof part === "object" && Object.keys(part).length === 1 && typeof part.hl === "string";
    assert.ok(typeof part === "string" || isHl, `${label}: explanation part ${JSON.stringify(part)}`);
    const text = isHl ? part.hl : part;
    if (isHl) marked++;
    assert.ok(text.length > 0, `${label}: empty explanation part`);
    assert.doesNotMatch(text, BAD_COPY, `${label}: "${text}"`);
  }
  assert.equal(marked, 1, `${label}: one highlighted line`);
  const { format, prompt, answer } = item;
  if (format === "tita-number") {
    assert.ok(Number.isFinite(answer.value), `${label}: value`);
    if (!Number.isInteger(answer.value)) assert.ok(answer.tol > 0, `${label}: a decimal answer needs a tolerance`);
    const right = asShown(answer.value);
    assert.ok(right.length <= 12, `${label}: ${right} doesn't fit the box`);
    assert.equal(check(format, answer, { value: right }).ok, true, `${label}: ${right} should be right`);
    assert.equal(check(format, answer, { value: String(answer.value + 1) }).ok, false, `${label}: off by one should be wrong`);
  } else if (format === "yes-no") {
    assert.equal(typeof answer.yes, "boolean");
    assert.ok(prompt.yes && prompt.no && prompt.yes !== prompt.no);
    assert.equal(check(format, answer, { yes: answer.yes }).ok, true);
    assert.equal(check(format, answer, { yes: !answer.yes }).ok, false);
  } else if (format === "mcq") {
    const { options } = prompt;
    assert.ok(Array.isArray(options) && options.length >= 2 && options.length <= 4, `${label}: options`);
    assert.equal(new Set(options).size, options.length, `${label}: options repeat`);
    assert.ok(Number.isInteger(answer.index) && answer.index >= 0 && answer.index < options.length, `${label}: index`);
    assert.equal(check(format, answer, { index: answer.index }).ok, true);
    assert.equal(check(format, answer, { index: (answer.index + 1) % options.length }).ok, false);
  } else {
    assert.fail(`${label}: unknown format ${format}`);
  }
}

test("every item passes the shared checks and rebuilds the same from its seed", () => {
  for (let level = 1; level <= 5; level++) {
    ITEMS[level].forEach((item, i) => {
      const label = `L${level} seed ${SEEDS[i]}`;
      checkItem(item, label);
      assert.deepEqual(gen.generate(level, makeRng(SEEDS[i])), item, `${label}: same seed, same item`);
    });
  }
});
// ── end of shared checks ──

assert.equal(gen.id, "qa-cubes");

function cubeOf(item) {
  const m = plain(item.prompt.text).match(/^(\d+)\^3$/);
  assert.ok(m, `not a cube prompt: ${item.prompt.text}`);
  return Number(m[1]);
}
function rootOf(item) {
  const m = item.prompt.text.match(/^∛(\d+)$/);
  assert.ok(m, `not a cube root prompt: ${item.prompt.text}`);
  const N = Number(m[1]);
  let r = 0;
  while ((r + 1) ** 3 <= N) r++;
  assert.equal(r ** 3, N, `${N} isn't a perfect cube`);
  return { N, r };
}

test("L1 to L3: cubes of 2–10, 11–15 and 16–20", () => {
  const ranges = { 1: [2, 10], 2: [11, 15], 3: [16, 20] };
  for (const level of [1, 2, 3]) {
    const seen = new Set();
    for (const item of ITEMS[level]) {
      assert.equal(item.format, "tita-number");
      const n = cubeOf(item);
      const [lo, hi] = ranges[level];
      assert.ok(n >= lo && n <= hi, `L${level}: ${n}`);
      assert.equal(item.answer.value, n * n * n);
      seen.add(n);
    }
    assert.equal(seen.size, ranges[level][1] - ranges[level][0] + 1, `L${level} covers its range`);
  }
});

test("L4: cube roots of perfect cubes up to 8000", () => {
  let single = 0;
  for (const item of ITEMS[4]) {
    const { N, r } = rootOf(item);
    assert.ok(N <= 8000 && r >= 2, `${N}`);
    assert.equal(item.answer.value, r);
    if (r < 10) single++;
  }
  assert.ok(single > 100 && single < 600, "a mix of one- and two-digit roots");
});

test("L5: cube roots of 4 to 6 digit perfect cubes", () => {
  for (const item of ITEMS[5]) {
    const { N, r } = rootOf(item);
    assert.ok(N >= 1000 && N <= 999999 && N > 8000, `${N}`);
    assert.ok(r % 10 !== 0, "no round roots");
    assert.equal(item.answer.value, r);
  }
});
