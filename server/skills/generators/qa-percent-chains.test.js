// qa-percent-chains: 1,000 items per level, each answer worked out again here from the prompt alone.
const test = require("node:test");
const assert = require("node:assert/strict");
const gen = require("./qa-percent-chains");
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

assert.equal(gen.id, "qa-percent-chains");

const twoPlaces = (v) => Math.abs(v * 100 - Math.round(v * 100)) < 1e-6;
const num = (s) => Number(s.replace("−", "-"));
const NOTE = "To 2 decimal places: ";

// Strip and check the precision note, then match the rest.
function read(item, re) {
  assert.equal(item.format, "tita-number");
  assert.equal(item.prompt.sentence, true);
  assert.equal(item.answer.tol, 0.1);
  const t = item.prompt.text;
  const noted = t.startsWith(NOTE);
  const m = (noted ? t.slice(NOTE.length) : t).match(re);
  return m && { m: m.slice(1), noted };
}
function expect(item, r, want) {
  assert.ok(Math.abs(item.answer.value - want) < 1e-6, `${item.prompt.text}: ${item.answer.value} vs ${want}`);
  assert.equal(r.noted, !twoPlaces(want), `${item.prompt.text}: says the precision only when it isn't exact`);
}
const CHAIN = /^([+−]\d+(?:\.\d+)?%(?:, then [+−]\d+(?:\.\d+)?%)+), is a net change of$/;
function chain(item) {
  const r = read(item, CHAIN);
  if (!r) return null;
  assert.equal(item.prompt.suffix, "%");
  const changes = r.m[0].split(", then ").map((s) => num(s.replace("%", "")));
  const want = (changes.reduce((m, p) => m * (1 + p / 100), 1) - 1) * 100;
  expect(item, r, want);
  return changes;
}

test("L1: two changes in a row, as a signed net change", () => {
  let falls = 0;
  for (const item of ITEMS[1]) {
    const changes = chain(item);
    assert.ok(changes && changes.length === 2, item.prompt.text);
    if (item.answer.value < 0) falls++;
  }
  assert.ok(falls > 200 && falls < 800, `${falls} net falls`);
});

test("L2: three changes, and successive discounts", () => {
  let three = 0;
  let disc = 0;
  for (const item of ITEMS[2]) {
    const changes = chain(item);
    if (changes) {
      assert.equal(changes.length, 3);
      three++;
      continue;
    }
    const r = read(item, /^(Two|Three)?\s?[Ss]uccessive discounts of (.+) are the same as a single discount of$/);
    assert.ok(r, item.prompt.text);
    const named = r.m[1].match(/\d+/g).map(Number);
    const ds = r.m[0] ? Array(r.m[0] === "Two" ? 2 : 3).fill(named[0]) : named;
    assert.ok(ds.length === 2 || ds.length === 3);
    expect(item, r, (1 - ds.reduce((m, d) => m * (1 - d / 100), 1)) * 100);
    disc++;
  }
  assert.ok(three > 350 && disc > 350);
});

// the % change that undoes a rise (or fall) of p%
const undoRise = (p) => (100 * p) / (100 + p);
const undoFall = (p) => (100 * p) / (100 - p);

test("L3: getting back to the start, and price against consumption", () => {
  const kinds = new Set();
  for (const item of ITEMS[3]) {
    assert.equal(item.prompt.suffix, "%");
    let r;
    if ((r = read(item, /^After a (\d+(?:\.\d+)?)% rise, getting back to the start takes a fall of$/))) {
      kinds.add("rise");
      expect(item, r, undoRise(Number(r.m[0])));
    } else if ((r = read(item, /^After a (\d+(?:\.\d+)?)% fall, getting back to the start takes a rise of$/))) {
      kinds.add("fall");
      expect(item, r, undoFall(Number(r.m[0])));
    } else if ((r = read(item, /^The price goes up (\d+(?:\.\d+)?)%\. To spend the same, consumption has to fall by$/))) {
      kinds.add("price up");
      expect(item, r, undoRise(Number(r.m[0])));
    } else if ((r = read(item, /^The price falls (\d+(?:\.\d+)?)%\. For the same spend, consumption can rise by$/))) {
      kinds.add("price down");
      expect(item, r, undoFall(Number(r.m[0])));
    } else assert.fail(item.prompt.text);
  }
  assert.equal(kinds.size, 4);
});

test("L4: A more than B, so B less than A; and A as a percentage of C", () => {
  const kinds = new Set();
  for (const item of ITEMS[4]) {
    assert.equal(item.prompt.suffix, "%");
    let r;
    if ((r = read(item, /^A is (\d+(?:\.\d+)?)% (more|less) than B, so B is (less|more) than A by$/))) {
      assert.notEqual(r.m[1], r.m[2]);
      kinds.add(r.m[1]);
      const p = Number(r.m[0]);
      expect(item, r, r.m[1] === "more" ? undoRise(p) : undoFall(p));
    } else if ((r = read(item, /^A is (\d+)% (more|less) than B, and B is (\d+)% (more|less) than C\. A as a percentage of C is$/))) {
      kinds.add("chain");
      const f = (p, w) => 1 + (w === "more" ? 1 : -1) * (Number(p) / 100);
      expect(item, r, f(r.m[0], r.m[1]) * f(r.m[2], r.m[3]) * 100);
    } else assert.fail(item.prompt.text);
  }
  assert.equal(kinds.size, 3);
});

test("L5: compounding, and doubling times", () => {
  const kinds = new Set();
  for (const item of ITEMS[5]) {
    let r;
    if ((r = read(item, /^Growing (\d+)% a year for (\d+) years, compounded, is a total rise of$/))) {
      kinds.add("growth");
      assert.equal(item.prompt.suffix, "%");
      const [p, n] = r.m.map(Number);
      expect(item, r, ((1 + p / 100) ** n - 1) * 100);
    } else if ((r = read(item, /^Falling (\d+)% a year for (\d+) years, compounded, is a total fall of$/))) {
      kinds.add("decay");
      assert.equal(item.prompt.suffix, "%");
      const [p, n] = r.m.map(Number);
      expect(item, r, (1 - (1 - p / 100) ** n) * 100);
    } else if ((r = read(item, /^A sum (doubles|triples) in (\d+) years at compound interest\. It becomes (\d+) times as much in$/))) {
      kinds.add(r.m[0]);
      assert.equal(item.prompt.suffix, "years");
      const base = r.m[0] === "doubles" ? 2 : 3;
      const [t, k] = [Number(r.m[1]), Number(r.m[2])];
      let e = 0;
      for (let x = 1; x < k; x *= base) e++;
      assert.equal(base ** e, k);
      expect(item, r, e * t);
    } else assert.fail(item.prompt.text);
  }
  assert.equal(kinds.size, 4);
});
