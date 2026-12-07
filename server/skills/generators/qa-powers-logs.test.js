// qa-powers-logs: 1,000 items per level, each answer worked out again here from the prompt alone.
const test = require("node:test");
const assert = require("node:assert/strict");
const gen = require("./qa-powers-logs");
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

assert.equal(gen.id, "qa-powers-logs");

const POW = /^(\d+)\^(\d+)$/;
const big = (b, e) => BigInt(b) ** BigInt(e);

// L1 and L2 both ways: "2⁸" → 256, "256 = 2 to the power of" → 8
function power(item) {
  assert.equal(item.format, "tita-number");
  const t = plain(item.prompt.text);
  let m;
  if ((m = t.match(POW))) {
    assert.ok(!item.prompt.sentence);
    const [b, n] = m.slice(1).map(Number);
    assert.equal(item.answer.value, b ** n);
    return { b, n, way: "forward" };
  }
  m = t.match(/^(\d+) = (\d+) to the power of$/);
  assert.ok(m, item.prompt.text);
  assert.equal(item.prompt.sentence, true);
  const [V, b] = m.slice(1).map(Number);
  const n = item.answer.value;
  assert.ok(Number.isInteger(n));
  assert.equal(b ** n, V);
  return { b, n, way: "reverse" };
}

test("L1: powers of 2 up to 2^12, both ways", () => {
  const seen = new Set();
  for (const item of ITEMS[1]) {
    const { b, n, way } = power(item);
    assert.equal(b, 2);
    assert.ok(n >= 2 && n <= 12, `${n}`);
    seen.add(`${way}${n}`);
  }
  assert.equal(seen.size, 22, "every power, both ways");
});

test("L2: powers of 3 to 3^8, 5 to 5^6 and 7 to 7^4, both ways", () => {
  const top = { 3: 8, 5: 6, 7: 4 };
  const ways = new Set();
  for (const item of ITEMS[2]) {
    const { b, n, way } = power(item);
    assert.ok(top[b], `base ${b}`);
    assert.ok(n >= 2 && n <= top[b], `${b}^${n}`);
    ways.add(`${way}${b}`);
  }
  assert.equal(ways.size, 6);
});

test("L3: one number written as different powers, with one odd one out or one match", () => {
  let not = 0;
  for (const item of ITEMS[3]) {
    assert.equal(item.format, "mcq");
    assert.equal(item.prompt.options.length, 4);
    const m = item.prompt.text.match(/^Which of these is (not )?(\d+)\?$/);
    assert.ok(m, item.prompt.text);
    const V = BigInt(m[2]);
    const hits = item.prompt.options.map((o) => {
      const p = plain(o).match(POW);
      assert.ok(p, `option ${o}`);
      return big(p[1], p[2]) === V;
    });
    if (m[1]) {
      not++;
      assert.equal(hits.filter((h) => !h).length, 1, `${item.prompt.text}: one odd one out`);
      assert.equal(hits[item.answer.index], false);
    } else {
      assert.equal(hits.filter(Boolean).length, 1, `${item.prompt.text}: one match`);
      assert.equal(hits[item.answer.index], true);
    }
  }
  assert.ok(not > 350 && not < 650, `${not} odd-one-out items`);
});

const APPROX = { 2: 0.301, 3: 0.477, 5: 0.699, 7: 0.845 };
function approxLog(n) {
  let s = 0;
  for (const p of [2, 3, 5, 7]) while (n % p === 0) (n /= p), (s += APPROX[p]);
  assert.equal(n, 1);
  return s;
}

test("L4: log values to 2 places, and digit counts", () => {
  let logs = 0;
  let digits = 0;
  for (const item of ITEMS[4]) {
    assert.equal(item.format, "tita-number");
    assert.equal(item.prompt.sentence, true);
    let m;
    if ((m = item.prompt.text.match(/^log (\d+), to 2 decimal places$/))) {
      logs++;
      const n = Number(m[1]);
      assert.ok(n >= 4 && n <= 200 && n !== 10 && n !== 100);
      assert.ok(Math.abs(item.answer.value - Math.log10(n)) < 1e-9);
      assert.equal(item.answer.tol, 0.006);
      // working from 0.301, 0.477 and 0.845 counts too
      const fromTable = String(Math.round(approxLog(n) * 100) / 100);
      assert.equal(check(item.format, item.answer, { value: fromTable }).ok, true, `log ${n} from the table: ${fromTable}`);
    } else if ((m = plain(item.prompt.text).match(/^How many digits does (\d+)\^(\d+) have\?$/))) {
      digits++;
      const [a, n] = m.slice(1).map(Number);
      assert.ok([2, 3, 5, 6, 7].includes(a) && n >= 10 && n <= 99, `${a}^${n}`);
      assert.equal(item.answer.value, big(a, n).toString().length);
      assert.equal(item.answer.tol, undefined);
    } else assert.fail(item.prompt.text);
  }
  assert.ok(logs > 400 && digits > 300, `${logs} logs, ${digits} digit counts`);
});

test("L5: same base, chain rule, and adding or subtracting logs", () => {
  const kinds = {};
  const near = (item, want) => assert.ok(Math.abs(item.answer.value - want) < 1e-9, `${item.prompt.text}: ${item.answer.value} vs ${want}`);
  const L = (b, x) => Math.log(x) / Math.log(b);
  for (const item of ITEMS[5]) {
    assert.equal(item.format, "tita-number");
    const t = plain(item.prompt.text);
    let m;
    if ((m = t.match(/^log_(\d+) (\d+)(, to 2 decimal places)?$/))) {
      kinds.base = (kinds.base || 0) + 1;
      const [B, X] = m.slice(1, 3).map(Number);
      near(item, L(B, X));
      const v = item.answer.value;
      const exact2 = Math.abs(v * 100 - Math.round(v * 100)) < 1e-9;
      assert.equal(!!m[3], !exact2, `${item.prompt.text}: says the precision only when it isn't exact`);
      assert.equal(!!item.prompt.sentence, !!m[3]);
      if (!Number.isInteger(v)) assert.equal(item.answer.tol, 0.01);
    } else if ((m = t.match(/^log_(\d+) (\d+) × log_(\d+) (\d+)$/))) {
      kinds.chain = (kinds.chain || 0) + 1;
      const [a, b, b2, c] = m.slice(1).map(Number);
      assert.equal(b, b2);
      near(item, L(a, c));
      assert.ok(Number.isInteger(item.answer.value));
    } else if ((m = t.match(/^log_(\d+) (\d+) ([+−]) log_(\d+) (\d+)$/))) {
      const [B, x, , B2, y] = m.slice(1).map((s, i) => (i === 2 ? s : Number(s)));
      assert.equal(B, B2);
      const sum = m[3] === "+";
      kinds[sum ? "sum" : "diff"] = (kinds[sum ? "sum" : "diff"] || 0) + 1;
      near(item, sum ? L(B, x * y) : L(B, x / y));
      assert.ok(Number.isInteger(item.answer.value));
      // neither log on its own is a whole number, so the rule is what does it
      assert.ok(!Number.isInteger(Math.round(L(B, x) * 1e9) / 1e9) || !Number.isInteger(Math.round(L(B, y) * 1e9) / 1e9));
    } else assert.fail(item.prompt.text);
  }
  for (const k of ["base", "chain", "sum", "diff"]) assert.ok(kinds[k] > 100, `${k}: ${kinds[k]}`);
});
