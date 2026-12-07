// qa-factorise: 1,000 items per level, each answer worked out again here from the prompt alone.
const test = require("node:test");
const assert = require("node:assert/strict");
const gen = require("./qa-factorise");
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

assert.equal(gen.id, "qa-factorise");

function isPrime(n) {
  if (n < 2) return false;
  for (let p = 2; p * p <= n; p++) if (n % p === 0) return false;
  return true;
}
// "2³ × 3 × 7" → { value: 168, primes: [2, 3, 7] }
function readProduct(text) {
  const primes = [];
  let value = 1;
  for (const term of plain(text).split(" × ")) {
    const m = term.match(/^(\d+)(?:\^(\d+))?$/);
    assert.ok(m, `can't read "${term}" in "${text}"`);
    const p = Number(m[1]);
    const k = m[2] ? Number(m[2]) : 1;
    assert.ok(k >= 2 || !m[2], `a power of 1 is written plainly: ${text}`);
    primes.push(p);
    value *= p ** k;
  }
  return { value, primes };
}
function numberAsked(item) {
  const m = item.prompt.text.match(/^Factorise (\d+)\.$/);
  assert.ok(m, item.prompt.text);
  return Number(m[1]);
}
// the options are all prime factorisations, and only the answer is right
function checkOptions(item, n) {
  assert.equal(item.format, "mcq");
  assert.equal(item.prompt.options.length, 4);
  const right = [];
  item.prompt.options.forEach((o, i) => {
    const { value, primes } = readProduct(o);
    for (const p of primes) assert.ok(isPrime(p), `${o}: ${p} isn't prime`);
    for (let j = 1; j < primes.length; j++) assert.ok(primes[j] > primes[j - 1], `${o}: primes in order, each once`);
    if (value === n) right.push(i);
  });
  assert.deepEqual(right, [item.answer.index], `${n}: exactly the answer multiplies out to it`);
}
const factorCount = (n) => {
  let c = 0;
  for (let d = 1; d <= n; d++) if (n % d === 0) c++;
  return c;
};

test("L1: two-digit composites", () => {
  for (const item of ITEMS[1]) {
    const n = numberAsked(item);
    assert.ok(n >= 10 && n <= 99 && !isPrime(n), `${n}`);
    checkOptions(item, n);
  }
});

test("L2: three-digit numbers with small prime factors", () => {
  for (const item of ITEMS[2]) {
    const n = numberAsked(item);
    assert.ok(n >= 100 && n <= 999, `${n}`);
    let m = n;
    let count = 0;
    for (const p of [2, 3, 5, 7, 11, 13]) while (m % p === 0) { m /= p; count++; }
    assert.equal(m, 1, `${n} has a prime factor over 13`);
    assert.ok(count >= 3, `${n} has at least three prime factors`);
    checkOptions(item, n);
  }
});

test("L3: the curated specials", () => {
  const SPECIALS = [111, 999, 1001, 1089, 1111, 1225, 1296, 1331, 1369, 1681, 1729, 1849, 2401, 3125, 4096, 6561, 10001, 11111];
  const seen = new Set();
  for (const item of ITEMS[3]) {
    const n = numberAsked(item);
    assert.ok(SPECIALS.includes(n), `${n}`);
    checkOptions(item, n);
    seen.add(n);
  }
  assert.equal(seen.size, SPECIALS.length);
});

test("L4: difference of squares near a round number, as two primes", () => {
  for (const item of ITEMS[4]) {
    const n = numberAsked(item);
    checkOptions(item, n);
    const [p, q] = readProduct(item.prompt.options[item.answer.index]).primes;
    assert.ok(q > p);
    const a = (p + q) / 2;
    const b = (q - p) / 2;
    assert.ok(a % 5 === 0 && b >= 1 && b <= 9, `${n} = ${a}² − ${b}²`);
    assert.equal(a * a - b * b, n);
  }
});

test("L5: year numbers, and how many factors", () => {
  let years = 0;
  let counts = 0;
  for (const item of ITEMS[5]) {
    if (item.format === "mcq") {
      const n = numberAsked(item);
      assert.ok(n >= 2000 && n <= 2050 && !isPrime(n), `${n}`);
      checkOptions(item, n);
      years++;
    } else {
      const m = item.prompt.text.match(/^How many factors does (\d+) have\?$/);
      assert.ok(m, item.prompt.text);
      assert.equal(item.prompt.sentence, true);
      assert.equal(item.answer.value, factorCount(Number(m[1])));
      counts++;
    }
  }
  assert.ok(years > 350 && counts > 350, `${years} years, ${counts} factor counts`);
});
