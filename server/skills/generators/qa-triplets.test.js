// qa-triplets: 1,000 items per level, each answer worked out again here from the prompt alone.
const test = require("node:test");
const assert = require("node:assert/strict");
const gen = require("./qa-triplets");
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

assert.equal(gen.id, "qa-triplets");

const BASE = ["3,4,5", "5,12,13", "8,15,17", "7,24,25", "20,21,29", "9,40,41", "12,35,37", "11,60,61", "28,45,53", "33,56,65"];
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
// the base triplet a right triangle scales from, and by how much
function scaled(a, b, c) {
  assert.equal(a * a + b * b, c * c, `${a}, ${b}, ${c} isn't right-angled`);
  const k = gcd(gcd(a, b), c);
  const t = [a / k, b / k, c / k].sort((x, y) => x - y).join(",");
  assert.ok(BASE.includes(t), `${a}, ${b}, ${c} scales ${t}, which isn't one of the ten`);
  return k;
}

function legs(item) {
  const m = item.prompt.text.match(/^Legs (\d+) and (\d+)\. Hypotenuse\?$/);
  assert.ok(m, item.prompt.text);
  const [a, b] = m.slice(1).map(Number);
  return scaled(a, b, item.answer.value);
}

test("L1: base triplets, legs to hypotenuse", () => {
  const seen = new Set();
  for (const item of ITEMS[1]) {
    assert.equal(item.format, "tita-number");
    assert.equal(legs(item), 1);
    seen.add(item.answer.value);
  }
  assert.equal(seen.size, 10, "all ten base triplets");
});

test("L2: multiples of the base triplets, hypotenuse up to 150", () => {
  for (const item of ITEMS[2]) {
    assert.equal(item.format, "tita-number");
    const k = legs(item);
    assert.ok(k >= 2 && k <= 10, `scaled by ${k}`);
    assert.ok(item.answer.value <= 150);
  }
});

test("L3: the missing leg", () => {
  let base = 0;
  for (const item of ITEMS[3]) {
    assert.equal(item.format, "tita-number");
    const m = item.prompt.text.match(/^Hypotenuse (\d+), one leg (\d+)\. Other leg\?$/);
    assert.ok(m, item.prompt.text);
    const [c, g] = m.slice(1).map(Number);
    if (scaled(g, item.answer.value, c) === 1) base++;
  }
  assert.ok(base > 450 && base < 750, `${base} base triplets`);
});

test("L4: right triangle or not, and word problems", () => {
  let yes = 0;
  let asked = 0;
  const words = new Set();
  for (const item of ITEMS[4]) {
    let m;
    if (item.format === "yes-no") {
      asked++;
      m = item.prompt.text.match(/^(\d+), (\d+), (\d+)$/);
      assert.ok(m, item.prompt.text);
      const [a, b, c] = m.slice(1).map(Number);
      assert.ok(a < b && b < c && a + b > c, `${a}, ${b}, ${c}: shortest first, and a real triangle`);
      assert.ok(c <= 102, "hypotenuse up to 100, give or take a nudge");
      const right = a * a + b * b === c * c;
      assert.equal(item.answer.yes, right, item.prompt.text);
      if (right) {
        yes++;
        scaled(a, b, c);
      }
      continue;
    }
    assert.equal(item.format, "tita-number");
    assert.equal(item.prompt.sentence, true);
    const t = item.prompt.text;
    const v = item.answer.value;
    if ((m = t.match(/^A rectangle is (\d+) by (\d+)\. How long is its diagonal\?$/))) {
      words.add("rectangle");
      assert.equal(item.prompt.suffix, undefined);
      scaled(Number(m[1]), Number(m[2]), v);
    } else if ((m = t.match(/^A (\d+) m ladder leans on a wall with its foot (\d+) m from the wall\. How high up the wall does it reach\?$/))) {
      words.add("ladder");
      assert.equal(item.prompt.suffix, "m");
      scaled(Number(m[2]), v, Number(m[1]));
    } else if ((m = t.match(/^Two boats leave a harbour, one going (\d+) km north and the other (\d+) km east\. How far apart are they then\?$/))) {
      words.add("boats");
      assert.equal(item.prompt.suffix, "km");
      scaled(Number(m[1]), Number(m[2]), v);
    } else assert.fail(t);
  }
  assert.ok(asked > 550 && asked < 750, `${asked} yes/no items`);
  assert.ok(yes > asked * 0.35 && yes < asked * 0.65, `${yes} of ${asked} are right triangles`);
  assert.equal(words.size, 3);
});

test("L5: legs g and x, hypotenuse x + d", () => {
  for (const item of ITEMS[5]) {
    assert.equal(item.format, "tita-number");
    const m = item.prompt.text.match(/^A right triangle has legs (\d+) and x, and hypotenuse x \+ (\d+)\. What is x\?$/);
    assert.ok(m, item.prompt.text);
    const [g, d] = m.slice(1).map(Number);
    const x = item.answer.value;
    assert.ok(Number.isInteger(x) && x > 0 && d > 0);
    // the only positive solution of g² + x² = (x + d)²
    assert.equal(x, (g * g - d * d) / (2 * d));
    assert.ok(x + d <= 150);
    scaled(g, x, x + d);
  }
});
