const test = require("node:test");
const assert = require("node:assert/strict");
const { makeRng } = require("../../lib/rng");
const { check, answerText } = require("../formats");
const gen = require("./qa-primes");

// 1,000 items per level, from seeds 1..1000. Everything is deterministic, so
// the distribution checks below can't flake.
const SEEDS = Array.from({ length: 1000 }, (_, i) => i + 1);
const LEVELS = [1, 2, 3, 4, 5];
const ITEMS = Object.fromEntries(LEVELS.map((l) => [l, SEEDS.map((s) => gen.generate(l, makeRng(s)))]));

// ── independent helpers (nothing here calls into the generator) ──

function prime(n) {
  if (!Number.isInteger(n) || n < 2) return false;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
  return true;
}
function leastFactor(n) {
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return d;
  return n;
}
const primesUpTo = (hi) => Array.from({ length: hi + 1 }, (_, i) => i).filter(prime);
const between = (n, lo, hi) => n >= lo && n <= hi;
const lookAlike = (n) => n % 2 === 1 && n % 10 !== 5;
const digitSum = (n) => String(n).split("").reduce((a, d) => a + Number(d), 0);
const numberOf = (item) => {
  assert.match(item.prompt.text, /^\d+$/);
  return Number(item.prompt.text);
};

// "2025 = 3⁴ × 5²" → [[3, 4], [5, 2]]
const SUP = { "²": 2, "³": 3, "⁴": 4, "⁵": 5, "⁶": 6, "⁷": 7, "⁸": 8, "⁹": 9 };
function parseFactorisation(s) {
  return s.split(" × ").map((f) => {
    const m = /^(\d+)([²³⁴⁵⁶⁷⁸⁹]|\^(\d+))?$/.exec(f);
    assert.ok(m, `can't read factor "${f}" in "${s}"`);
    return [Number(m[1]), m[3] ? Number(m[3]) : m[2] ? SUP[m[2]] : 1];
  });
}

const hlParts = (item) => item.explanation.filter((p) => typeof p === "object").map((p) => p.hl);
const fullText = (item) => item.explanation.map((p) => (typeof p === "string" ? p : p.hl)).join("");

const TRAPS_L3 = [111, 119, 133, 143, 161, 169, 187];

// ── tests ──

test("module shape: id and five positive pars that match MVP_PLAN §4.1", () => {
  assert.equal(gen.id, "qa-primes");
  assert.equal(typeof gen.generate, "function");
  assert.equal(gen.pars.length, 5);
  for (const p of gen.pars) assert.ok(typeof p === "number" && Number.isFinite(p) && p > 0, `par ${p}`);
  assert.deepEqual(gen.pars, [2.5, 3, 4, 5, 6]);
});

test("the exported helpers agree with plain trial division", () => {
  for (let n = -2; n <= 3000; n++) assert.equal(gen.isPrime(n), prime(n), `isPrime(${n})`);
  for (let n = 2; n <= 3000; n++) {
    const parts = parseFactorisation(gen.factorise(n));
    assert.equal(parts.reduce((a, [p, k]) => a * p ** k, 1), n, `factorise(${n})`);
    for (const [p] of parts) assert.ok(prime(p), `factorise(${n}) has non-prime ${p}`);
  }
});

test("every item is yes-no and its answer is right", () => {
  for (const l of LEVELS) {
    for (const item of ITEMS[l]) {
      assert.equal(item.format, "yes-no");
      assert.deepEqual(item.prompt, { text: item.prompt.text, yes: "Prime", no: "Not prime" });
      const n = numberOf(item);
      assert.equal(item.answer.yes, prime(n), `L${l} ${n}`);
    }
  }
});

test("check() accepts the right answer and refuses the wrong one", () => {
  for (const l of LEVELS) {
    for (const item of ITEMS[l]) {
      const right = prime(numberOf(item));
      assert.equal(check(item.format, item.answer, { yes: right }).ok, true, `L${l} ${item.prompt.text}`);
      assert.equal(check(item.format, item.answer, { yes: !right }).ok, false, `L${l} ${item.prompt.text}`);
      assert.equal(answerText(item.format, item.prompt, item.answer), right ? "Prime" : "Not prime");
    }
  }
});

test("about half the items at every level are prime", () => {
  for (const l of LEVELS) {
    const primes = ITEMS[l].filter((it) => prime(numberOf(it))).length;
    assert.ok(primes > 420 && primes < 580, `L${l}: ${primes} of 1000 prime`);
  }
});

test("L1: 2-50, every prime in range shows up", () => {
  const seen = new Set();
  for (const item of ITEMS[1]) {
    const n = numberOf(item);
    assert.ok(between(n, 2, 50), `L1 gave ${n}`);
    seen.add(n);
  }
  for (const p of primesUpTo(50)) assert.ok(seen.has(p), `L1 never asked ${p}`);
});

test("L2: 51-100, with most composites odd look-alikes", () => {
  let composites = 0;
  let traps = 0;
  for (const item of ITEMS[2]) {
    const n = numberOf(item);
    assert.ok(between(n, 51, 100), `L2 gave ${n}`);
    if (!prime(n)) {
      composites++;
      if (lookAlike(n)) traps++;
    }
  }
  assert.ok(traps / composites >= 0.5, `only ${traps} of ${composites} L2 composites look prime`);
});

test("L3: 101-200, composites all look prime and the listed traps are weighted", () => {
  let composites = 0;
  let listed = 0;
  const seen = new Set();
  for (const item of ITEMS[3]) {
    const n = numberOf(item);
    assert.ok(between(n, 101, 200), `L3 gave ${n}`);
    seen.add(n);
    if (!prime(n)) {
      composites++;
      assert.ok(lookAlike(n), `L3 composite ${n} is even or ends in 5`);
      if (TRAPS_L3.includes(n)) listed++;
    }
  }
  assert.ok(listed / composites >= 0.45, `only ${listed} of ${composites} L3 composites were the listed traps`);
  for (const p of primesUpTo(200).filter((p) => p > 100)) assert.ok(seen.has(p), `L3 never asked ${p}`);
  for (const t of TRAPS_L3) assert.ok(seen.has(t), `L3 never asked the trap ${t}`);
});

test("L4: 201-500, at least half the composites have no factor below 7", () => {
  let composites = 0;
  let hard = 0;
  for (const item of ITEMS[4]) {
    const n = numberOf(item);
    assert.ok(between(n, 201, 500), `L4 gave ${n}`);
    if (!prime(n)) {
      composites++;
      assert.ok(lookAlike(n), `L4 composite ${n} is even or ends in 5`);
      if (leastFactor(n) >= 7) hard++;
    }
  }
  assert.ok(hard / composites >= 0.5, `only ${hard} of ${composites} L4 composites have smallest factor 7+`);
});

test("L5: years 2000-2050, products of two primes over 10, and primes 500-1000", () => {
  const kinds = { year: 0, product: 0, prime: 0 };
  for (const item of ITEMS[5]) {
    const n = numberOf(item);
    if (between(n, 2000, 2050)) {
      kinds.year++;
      continue;
    }
    if (prime(n)) {
      // the prime half that isn't a year: not in the header, but it's what
      // keeps L5 at about 50% primes (there are only six prime years)
      assert.ok(between(n, 500, 1000), `L5 prime ${n} is outside 500-1000`);
      kinds.prime++;
      continue;
    }
    const p = leastFactor(n);
    const q = n / p;
    assert.ok(p > 10 && prime(p) && prime(q) && q > 10, `L5 gave ${n}, which isn't a year or a product of two primes over 10`);
    kinds.product++;
  }
  for (const [k, v] of Object.entries(kinds)) assert.ok(v > 150, `L5 had only ${v} ${k} items`);
  // the years the plan calls out by name all appear
  const seen = new Set(ITEMS[5].map(numberOf));
  for (const y of [2024, 2025, 2026, 2027]) assert.ok(seen.has(y), `L5 never asked ${y}`);
});

test("the same seed always gives the same item", () => {
  for (const l of LEVELS) {
    SEEDS.forEach((s, i) => assert.deepEqual(gen.generate(l, makeRng(s)), ITEMS[l][i], `L${l} seed ${s}`));
  }
});

test("key: short and names only the number on screen", () => {
  for (const l of LEVELS) {
    for (const item of ITEMS[l]) {
      assert.equal(typeof item.key, "string");
      assert.ok(item.key.length > 0 && item.key.length <= 40, `key "${item.key}"`);
      assert.equal(item.key, `pr:${item.prompt.text}`);
      assert.ok(!/true|false|prime/i.test(item.key));
    }
  }
});

test("explanation: well-formed parts, no junk characters", () => {
  for (const l of LEVELS) {
    for (const item of ITEMS[l]) {
      assert.ok(Array.isArray(item.explanation) && item.explanation.length > 0, `L${l} ${item.prompt.text}`);
      for (const part of item.explanation) {
        const okPart =
          (typeof part === "string" && part.length > 0) ||
          (part && typeof part === "object" && typeof part.hl === "string" && part.hl.length > 0 && Object.keys(part).length === 1);
        assert.ok(okPart, `bad part ${JSON.stringify(part)} in ${item.prompt.text}`);
      }
      const text = fullText(item);
      for (const bad of ["undefined", "NaN", "null", "[object", "Infinity", "—", "–", "^"]) {
        assert.ok(!text.includes(bad), `"${bad}" in the explanation for ${item.prompt.text}: ${text}`);
      }
      assert.equal(hlParts(item).length, 1, `${item.prompt.text} should have one highlighted line`);
    }
  }
});

test("explanation for a composite: a real factorisation and a true reason", () => {
  let checked = 0;
  for (const l of LEVELS) {
    for (const item of ITEMS[l]) {
      const n = numberOf(item);
      if (prime(n)) continue;
      checked++;
      const text = fullText(item);
      const [hl] = hlParts(item);
      const m = /^(\d+) = (.+)$/.exec(hl);
      assert.ok(m, `"${hl}" isn't "${n} = …"`);
      assert.equal(Number(m[1]), n);
      const parts = parseFactorisation(m[2]);
      assert.equal(parts.reduce((a, [p, k]) => a * p ** k, 1), n, `"${hl}" doesn't multiply out`);
      assert.ok(parts.reduce((a, [, k]) => a + k, 0) >= 2, `"${hl}" isn't a factorisation`);
      for (const [p, k] of parts) {
        assert.ok(prime(p), `"${hl}": ${p} isn't prime`);
        assert.ok(k >= 1);
      }
      for (let i = 1; i < parts.length; i++) assert.ok(parts[i][0] > parts[i - 1][0], `"${hl}" isn't in order`);

      // the reason given matches the smallest factor
      const f = leastFactor(n);
      assert.ok(text.startsWith(item.explanation[0]));
      if (f === 2) assert.match(text, /^It's even, so 2 divides it/);
      else if (f === 3) {
        const s = /^Its digits add up to (\d+), a multiple of 3, so 3 divides it/.exec(text);
        assert.ok(s, `${n}: ${text}`);
        assert.equal(Number(s[1]), digitSum(n));
        assert.equal(digitSum(n) % 3, 0);
      } else if (f === 5) assert.match(text, /^It ends in 5, so 5 divides it/);
      else if (/^It's \d+ under/.test(text)) {
        // big close factors: n = a² − b² with a small b
        const s = /^It's (\d+) under (\d+)² = (\d+), so it's \2² − (\d+)² = \(\2 − \4\)\(\2 \+ \4\)/.exec(text);
        assert.ok(s, `${n}: ${text}`);
        const [a, b] = [Number(s[2]), Number(s[4])];
        assert.equal(Number(s[1]), b * b);
        assert.equal(Number(s[3]), a * a);
        assert.equal(a * a - b * b, n);
        assert.ok(f >= 17, `${n}: the square trick is only for factors past 13`);
      } else {
        const s = /^It isn't divisible by 2, 3 or 5, but (\d+) divides it/.exec(text);
        assert.ok(s, `${n}: ${text}`);
        assert.equal(Number(s[1]), f);
        assert.ok(n % 2 && n % 3 && n % 5);
      }
      // the first factor named is the smallest one
      assert.equal(parts[0][0], f);
    }
  }
  assert.ok(checked > 2000, `only ${checked} composites checked`);
});

test("explanation for a prime: lists exactly the primes up to √n and the bound is right", () => {
  let checked = 0;
  for (const l of LEVELS) {
    for (const item of ITEMS[l]) {
      const n = numberOf(item);
      if (!prime(n)) continue;
      checked++;
      const text = fullText(item);
      assert.ok(text.startsWith("Prime."), `${n}: ${text}`);
      const [hl] = hlParts(item);
      if (n === 2) {
        assert.match(hl, /even prime/);
        continue;
      }
      if (n === 3) {
        assert.match(hl, /^3 /);
        continue;
      }
      const m = /^Prime\. ([\d, and]+) (?:doesn't|don't) divide it, and $/.exec(item.explanation[0]);
      assert.ok(m, `${n}: "${item.explanation[0]}"`);
      const listed = m[1].split(/, | and /).map(Number);
      const want = primesUpTo(Math.floor(Math.sqrt(n)));
      assert.deepEqual(listed, want, `${n}: listed ${listed}, should try ${want}`);
      for (const p of listed) assert.ok(n % p !== 0, `${p} divides ${n}`);
      assert.equal(/doesn't/.test(item.explanation[0]), listed.length === 1, `${n}: "doesn't"/"don't" agreement`);

      const b = /^(\d+)² = (\d+) is more than (\d+)$/.exec(hl);
      assert.ok(b, `${n}: "${hl}"`);
      const [next, sq, of] = b.slice(1).map(Number);
      assert.equal(sq, next * next);
      assert.equal(of, n, "the highlighted line ends on the number asked");
      assert.ok(sq > n);
      assert.ok(prime(next));
      assert.equal(next, primesUpTo(next).find((p) => p * p > n), `${next} isn't the first prime past √${n}`);
    }
  }
  assert.ok(checked > 2000, `only ${checked} primes checked`);
});
