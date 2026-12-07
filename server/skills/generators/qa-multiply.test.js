// qa-multiply: 1,000 items per level, each answer worked out again here from the prompt alone.
const test = require("node:test");
const assert = require("node:assert/strict");
const gen = require("./qa-multiply");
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

assert.equal(gen.id, "qa-multiply");

function product(item) {
  const m = item.prompt.text.match(/^(\d+) × (\d+)$/);
  assert.ok(m, item.prompt.text);
  assert.equal(item.format, "tita-number");
  const [x, y] = [Number(m[1]), Number(m[2])];
  assert.equal(item.answer.value, x * y);
  return [x, y];
}

test("L1: times 5, 25 and 11 on 2 and 3 digit numbers", () => {
  const by = { 5: 0, 25: 0, 11: 0 };
  for (const item of ITEMS[1]) {
    const [x, y] = product(item);
    assert.ok([5, 25, 11].includes(y), `× ${y}`);
    assert.ok(x >= 10 && x <= 999, `${x}`);
    by[y]++;
  }
  for (const [k, n] of Object.entries(by)) assert.ok(n > 200, `× ${k}: ${n}`);
});

test("L2: pairs either side of a multiple of 5", () => {
  for (const item of ITEMS[2]) {
    const [x, y] = product(item);
    const a = (x + y) / 2;
    const b = Math.abs(x - y) / 2;
    assert.ok(Number.isInteger(a) && a % 5 === 0 && b >= 1 && b <= 9, `${x} × ${y}`);
  }
});

test("L3: both just under or both just over 100", () => {
  let over = 0;
  for (const item of ITEMS[3]) {
    const [x, y] = product(item);
    assert.notEqual(x, y);
    const under = x < 100 && y < 100 && x >= 89 && y >= 89;
    const above = x > 100 && y > 100 && x <= 111 && y <= 111;
    assert.ok(under || above, `${x} × ${y}`);
    if (above) over++;
  }
  assert.ok(over > 150 && over < 450);
});

test("L4: any two-digit pair, not round", () => {
  for (const item of ITEMS[4]) {
    const [x, y] = product(item);
    for (const n of [x, y]) assert.ok(n >= 12 && n <= 98 && n % 10 !== 0, `${n}`);
  }
});

test("L5: estimates, the right option nearest and the rest at least 8% apart", () => {
  for (const item of ITEMS[5]) {
    assert.equal(item.format, "mcq");
    const m = item.prompt.text.match(/^Which is closest to (\d+) × (\d+)\?$/);
    assert.ok(m, item.prompt.text);
    const [a, b] = [Number(m[1]), Number(m[2])];
    assert.ok(a >= 200 && a <= 999 && b >= 200 && b <= 999);
    const P = a * b;
    const opts = item.prompt.options.map((o) => Number(o.replace(/,/g, "")));
    assert.equal(opts.length, 4);
    const nearest = opts.reduce((best, v, i) => (Math.abs(v - P) < Math.abs(opts[best] - P) ? i : best), 0);
    assert.equal(nearest, item.answer.index, `${a} × ${b} = ${P}: ${opts}`);
    assert.ok(Math.abs(opts[nearest] - P) / P < 0.01, "the right option is within 1%");
    for (let i = 0; i < 4; i++) {
      for (let j = i + 1; j < 4; j++) {
        const gap = Math.abs(opts[i] - opts[j]) / Math.max(opts[i], opts[j]);
        assert.ok(gap >= 0.08, `${opts[i]} and ${opts[j]} are only ${(gap * 100).toFixed(1)}% apart`);
      }
    }
    // the estimate in the working lands nearest the right option
    const hl = item.explanation.find((p) => typeof p === "object").hl;
    const est = Number(hl.split("≈").pop().trim().replace(/,/g, ""));
    const near = opts.reduce((best, v, i) => (Math.abs(v - est) < Math.abs(opts[best] - est) ? i : best), 0);
    assert.equal(near, item.answer.index, `estimate ${est} vs ${opts}`);
  }
});
