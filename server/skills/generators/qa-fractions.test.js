// qa-fractions: 1,000 items per level, each answer worked out again here from the prompt alone.
const test = require("node:test");
const assert = require("node:assert/strict");
const gen = require("./qa-fractions");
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

assert.equal(gen.id, "qa-fractions");

const r2 = (x) => Math.round(x * 100) / 100;
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const twoPlaces = (v) => Math.abs(v * 100 - Math.round(v * 100)) < 1e-9;

test("the skill is rapid fire at every level, so nothing is multiple choice", () => {
  for (let level = 1; level <= 5; level++) for (const item of ITEMS[level]) assert.equal(item.format, "tita-number");
});

function fraction(item) {
  const m = item.prompt.text.match(/^(\d+)\/(\d+)$/);
  assert.ok(m, `not a fraction prompt: ${item.prompt.text}`);
  assert.equal(item.prompt.suffix, "%");
  return [Number(m[1]), Number(m[2])];
}

test("L1 to L3: a fraction as a percentage, ±0.05, to 1 or 2 decimals", () => {
  const ok = {
    1: ([a, b]) => a === 1 && b >= 2 && b <= 10,
    2: ([a, b]) => a === 1 && b >= 11 && b <= 20,
    3: ([a, b]) => a >= 2 && a < b && gcd(a, b) === 1 && [3, 6, 7, 8, 9, 11, 12, 16].includes(b),
  };
  for (const level of [1, 2, 3]) {
    const seen = new Set();
    for (const item of ITEMS[level]) {
      const [a, b] = fraction(item);
      assert.ok(ok[level]([a, b]), `L${level}: ${a}/${b}`);
      const want = (100 * a) / b;
      assert.ok(Math.abs(item.answer.value - want) < 1e-9, `${a}/${b}`);
      assert.equal(item.answer.tol, 0.05);
      for (const typed of [want.toFixed(2), want.toFixed(1)]) {
        assert.equal(check("tita-number", item.answer, { value: typed }).ok, true, `${a}/${b}: ${typed} should count`);
      }
      assert.equal(check("tita-number", item.answer, { value: (want + 0.1).toFixed(2) }).ok, false);
      seen.add(`${a}/${b}`);
    }
    if (level < 3) assert.equal(seen.size, level === 1 ? 9 : 10, `L${level} covers every fraction`);
    else assert.ok(seen.size >= 30, "L3 has variety");
  }
});

test("L4: from a percentage back to the bottom of the fraction", () => {
  let units = 0;
  for (const item of ITEMS[4]) {
    const m = item.prompt.text.match(/^(\d+(?:\.\d+)?)% = (\d+)\/\?$/);
    assert.ok(m, item.prompt.text);
    assert.equal(item.prompt.sentence, true);
    const p = Number(m[1]);
    const a = Number(m[2]);
    const fits = [];
    for (let d = a + 1; d <= 100; d++) if (r2((100 * a) / d) === p) fits.push(d);
    assert.deepEqual(fits, [item.answer.value], `${p}% = ${a}/? has one answer`);
    assert.equal(gcd(a, item.answer.value), 1);
    if (a === 1) units++;
  }
  assert.ok(units > 250 && units < 550, "a mix of 1/n and bigger tops");
});

test("L5: x is p% of y, decimals to fractions, and more/less turnarounds", () => {
  const kinds = { times: 0, decimal: 0, turn: 0 };
  for (const item of ITEMS[5]) {
    const t = item.prompt.text;
    assert.equal(item.prompt.sentence, true);
    let m;
    if ((m = t.match(/^x is (\d+(?:\.\d+)?)% of y\. y is how many times x\?$/))) {
      kinds.times++;
      const fits = [];
      for (let d = 2; d <= 100; d++) if (r2(100 / d) === Number(m[1])) fits.push(d);
      assert.deepEqual(fits, [item.answer.value], t);
    } else if ((m = t.match(/^(0\.\d{4}) ≈ (\d)\/\?$/))) {
      kinds.decimal++;
      const a = Number(m[2]);
      const fits = [];
      for (let d = a + 1; d <= 100; d++) if ((a / d).toFixed(4) === m[1]) fits.push(d);
      assert.deepEqual(fits, [item.answer.value], t);
    } else if ((m = t.match(/^(To 2 decimal places: )?x is (\d+(?:\.\d+)?)% (more|less) than y, so y is (less|more) than x by$/))) {
      kinds.turn++;
      assert.notEqual(m[3], m[4]);
      assert.equal(item.prompt.suffix, "%");
      const b = Math.round(100 / Number(m[2]));
      assert.equal(r2(100 / b), Number(m[2]), "the shown percent is a unit fraction");
      // x = (1 ± 1/b) y, so y = x / (1 ± 1/b)
      const ratio = m[3] === "more" ? 1 + 1 / b : 1 - 1 / b;
      const want = Math.abs(1 - 1 / ratio) * 100;
      assert.ok(Math.abs(item.answer.value - want) < 1e-9, t);
      assert.equal(Boolean(m[1]), !twoPlaces(want), `${t}: says the precision when it isn't exact`);
    } else {
      assert.fail(`unexpected L5 prompt: ${t}`);
    }
  }
  for (const [k, n] of Object.entries(kinds)) assert.ok(n > 150, `${k}: ${n}`);
});
