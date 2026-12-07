// qa-cyclicity: 1,000 items per level, each answer worked out again here from the prompt alone.
const test = require("node:test");
const assert = require("node:assert/strict");
const gen = require("./qa-cyclicity");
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

assert.equal(gen.id, "qa-cyclicity");

// b^e mod m by plain repeated multiplication, nothing clever
function powMod(b, e, m) {
  let r = 1 % m;
  for (let i = 0; i < e; i++) r = (r * (b % m)) % m;
  return r;
}
function read(item, re) {
  assert.equal(item.format, "tita-number");
  assert.equal(item.prompt.sentence, true);
  const m = plain(item.prompt.text).match(re);
  assert.ok(m, item.prompt.text);
  return m.slice(1);
}
const DIGITS = [2, 3, 4, 7, 8, 9];

test("L1: unit digit of a single-digit base, powers 5 to 20", () => {
  for (const item of ITEMS[1]) {
    const [b, n] = read(item, /^Unit digit of (\d+)\^(\d+)$/).map(Number);
    assert.ok(DIGITS.includes(b) && n >= 5 && n <= 20, `${b}^${n}`);
    assert.equal(item.answer.value, powMod(b, n, 10));
  }
});

test("L2: powers up to 1000, some with bigger bases", () => {
  let big = 0;
  for (const item of ITEMS[2]) {
    const [b, n] = read(item, /^Unit digit of (\d+)\^(\d+)$/).map(Number);
    assert.ok(DIGITS.includes(b % 10) && n > 20 && n <= 1000, `${b}^${n}`);
    assert.equal(item.answer.value, powMod(b, n, 10));
    if (b > 9) big++;
  }
  assert.ok(big > 300 && big < 700);
});

test("L3: unit digit of a sum or a product of two powers", () => {
  const ops = { "+": 0, "×": 0 };
  for (const item of ITEMS[3]) {
    const [b1, n1, op, b2, n2] = read(item, /^Unit digit of (\d+)\^(\d+) ([+×]) (\d+)\^(\d+)$/);
    const u1 = powMod(Number(b1), Number(n1), 10);
    const u2 = powMod(Number(b2), Number(n2), 10);
    assert.equal(item.answer.value, op === "+" ? (u1 + u2) % 10 : (u1 * u2) % 10);
    ops[op]++;
  }
  assert.ok(ops["+"] > 300 && ops["×"] > 300);
});

test("L4: last two digits of a power of a number ending in 1", () => {
  for (const item of ITEMS[4]) {
    const [b, n] = read(item, /^Last two digits of (\d+)\^(\d+)$/).map(Number);
    assert.equal(b % 10, 1);
    const want = powMod(b, n, 100);
    assert.equal(item.answer.value, want, `${b}^${n}`);
    assert.ok(want >= 10, "never an answer that needs a leading zero");
  }
});

test("L5: remainders, by a short cycle or by −1", () => {
  let minusOne = 0;
  for (const item of ITEMS[5]) {
    const [a, n, m] = read(item, /^Remainder when (\d+)\^(\d+) is divided by (\d+)$/).map(Number);
    assert.ok(n >= 20 && n <= 200);
    assert.equal(item.answer.value, powMod(a, n, m), `${a}^${n} mod ${m}`);
    if (a % m === m - 1) minusOne++;
  }
  assert.ok(minusOne > 250 && minusOne < 550);
});
