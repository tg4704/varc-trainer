// qa-divisibility: 1,000 items per level, each answer worked out again here from the prompt alone.
const test = require("node:test");
const assert = require("node:assert/strict");
const gen = require("./qa-divisibility");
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

assert.equal(gen.id, "qa-divisibility");

function divides(item) {
  const m = item.prompt.text.match(/^(\d+) ÷ (\d+)$/);
  assert.ok(m, item.prompt.text);
  assert.equal(item.format, "yes-no");
  const [n, f] = [Number(m[1]), Number(m[2])];
  assert.equal(item.answer.yes, n % f === 0, `${n} ÷ ${f}`);
  return [n, f];
}
const digitCount = (n) => String(n).length;

function yesNoLevel(level, divisors, minDigits, maxDigits) {
  const seen = new Set();
  let yes = 0;
  for (const item of ITEMS[level]) {
    const [n, f] = divides(item);
    assert.ok(divisors.includes(f), `L${level}: ÷ ${f}`);
    assert.ok(digitCount(n) >= minDigits && digitCount(n) <= maxDigits, `L${level}: ${n}`);
    seen.add(f);
    if (item.answer.yes) yes++;
  }
  assert.equal(seen.size, divisors.length, `L${level} uses every divisor`);
  assert.ok(yes > 380 && yes < 620, `L${level}: ${yes} of 1000 are yes`);
}

test("L1: by 2, 3, 4, 5, 9 and 10", () => yesNoLevel(1, [2, 3, 4, 5, 9, 10], 3, 5));
test("L2: by 6, 8 and 11", () => yesNoLevel(2, [6, 8, 11], 4, 6));
test("L3: by 7 and 13, six-digit numbers", () => yesNoLevel(3, [7, 13], 6, 6));

test("L2: most no's are near misses", () => {
  let traps = 0;
  let nos = 0;
  for (const item of ITEMS[2]) {
    const [n, f] = divides(item);
    if (item.answer.yes || f === 11) continue;
    nos++;
    if ((f === 8 && n % 4 === 0) || (f === 6 && (n % 2 === 0 || n % 3 === 0))) traps++;
  }
  assert.ok(traps / nos > 0.6, `${traps} of ${nos}`);
});

test("L4: remainders by 9 and 11", () => {
  const seen = new Set();
  for (const item of ITEMS[4]) {
    assert.equal(item.format, "tita-number");
    const m = item.prompt.text.match(/^Remainder when (\d+) is divided by (9|11)$/);
    assert.ok(m, item.prompt.text);
    const [n, f] = [Number(m[1]), Number(m[2])];
    assert.ok(digitCount(n) >= 5 && digitCount(n) <= 7);
    assert.equal(item.answer.value, n % f);
    seen.add(f);
  }
  assert.equal(seen.size, 2);
});

test("L5: composite divisors, as yes/no or the smallest digit for a blank", () => {
  const COMPOSITES = [12, 18, 24, 36, 44, 45, 72, 88, 99];
  let yn = 0;
  let blanks = 0;
  for (const item of ITEMS[5]) {
    if (item.format === "yes-no") {
      const [, D] = divides(item);
      assert.ok(COMPOSITES.includes(D), `÷ ${D}`);
      yn++;
      continue;
    }
    const m = item.prompt.text.match(/^(\d+)□(\d*) is divisible by (\d+)\. What is the smallest digit that can go in the box\?$/);
    assert.ok(m, item.prompt.text);
    const D = Number(m[3]);
    assert.ok(COMPOSITES.includes(D));
    let smallest = null;
    for (let x = 9; x >= 0; x--) if (Number(m[1] + x + m[2]) % D === 0) smallest = x;
    assert.notEqual(smallest, null, `${item.prompt.text} has an answer`);
    assert.equal(item.answer.value, smallest, item.prompt.text);
    blanks++;
  }
  assert.ok(yn > 350 && blanks > 350, `${yn} yes/no, ${blanks} blanks`);
});
