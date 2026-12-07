// qa-factorise: Factorise it (MVP_PLAN.md §4.1). Pick the prime
// factorisation from four; wrong options change one prime or one power.
//
//   L1  2-digit composites                                        par 5s
//   L2  3-digit numbers whose prime factors are all 13 or less    par 8s
//   L3  the curated specials (1001, 1729, 10001, 11111…)          par 8s
//   L4  difference of squares near a round number (899 = 29 × 31) par 10s
//   L5  year numbers 2000–2050, and "how many factors" (typed)    par 15s

const PARS = [5, 8, 8, 10, 15];

function isPrime(n) {
  if (n < 2) return false;
  for (let p = 2; p * p <= n; p++) if (n % p === 0) return false;
  return true;
}
const PRIMES = [];
for (let n = 2; n < 2200; n++) if (isPrime(n)) PRIMES.push(n);
const nextPrime = (p) => PRIMES.find((q) => q > p) || null;
const prevPrime = (p) => {
  let best = null;
  for (const q of PRIMES) {
    if (q >= p) break;
    best = q;
  }
  return best;
};

// 360 → [[2, 3], [3, 2], [5, 1]]
function factorOf(n) {
  const f = [];
  let m = n;
  for (let p = 2; p * p <= m; p++) {
    let k = 0;
    while (m % p === 0) {
      m /= p;
      k++;
    }
    if (k) f.push([p, k]);
  }
  if (m > 1) f.push([m, 1]);
  return f;
}

const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const sup = (k) => String(k).split("").map((d) => SUP[d]).join("");
const pk = (p, k) => (k > 1 ? `${p}${sup(k)}` : String(p));
const fmt = (f) => f.map(([p, k]) => pk(p, k)).join(" × ");
const value = (f) => f.reduce((v, [p, k]) => v * p ** k, 1);
const count = (f) => f.reduce((s, [, k]) => s + k, 0);

function normalise(f) {
  const m = new Map();
  for (const [p, k] of f) if (k > 0) m.set(p, (m.get(p) || 0) + k);
  return [...m].sort((a, b) => a[0] - b[0]);
}

// Three wrong factorisations: at least one with a wrong power and one with a
// wrong prime (swapped for its neighbour) when the number allows both.
function distractors(f, rng) {
  const right = fmt(f);
  const powers = new Set();
  const primes = new Set();
  const add = (into, g) => {
    const h = normalise(g);
    if (count(h) < 2) return; // a lone prime isn't a believable answer
    const s = fmt(h);
    if (s !== right) into.add(s);
  };
  f.forEach(([p, k], i) => {
    const swap = (q, j) => f.map((x, idx) => (idx === i ? [q, j] : x));
    add(powers, swap(p, k + 1));
    if (k > 1) add(powers, swap(p, k - 1));
    for (const q of [prevPrime(p), nextPrime(p)]) {
      if (q && !f.some(([r]) => r === q)) add(primes, swap(q, k));
    }
  });
  const ps = rng.shuffle([...powers]);
  const qs = rng.shuffle([...primes].filter((s) => !powers.has(s)));
  const picked = [];
  if (ps.length) picked.push(ps.shift());
  if (qs.length) picked.push(qs.shift());
  for (const s of rng.shuffle([...ps, ...qs])) if (picked.length < 3) picked.push(s);
  return picked;
}

function mcq(key, n, right, wrongs, explanation, rng) {
  const options = rng.shuffle([right, ...wrongs]);
  return {
    key,
    format: "mcq",
    prompt: { text: `Factorise ${n}.`, options },
    answer: { index: options.indexOf(right) },
    explanation,
  };
}

// "360 = 2³ × 45 = 2³ × 3² × 5"
function chain(n, f) {
  const steps = [];
  for (let i = 1; i < f.length; i++) {
    const done = f.slice(0, i);
    steps.push(`${fmt(done)} × ${n / value(done)}`);
  }
  steps.push(fmt(f));
  return `${n} = ${steps.filter((s, i) => s !== steps[i + 1]).join(" = ")}`;
}

// "3 − 5 + 2 = 0": add and subtract the digits in turn from the units end
function alternating(n) {
  const d = String(n).split("").map(Number).reverse();
  let sum = d[0];
  let text = String(d[0]);
  for (let i = 1; i < d.length; i++) {
    const s = i % 2 ? -1 : 1;
    sum += s * d[i];
    text += ` ${s < 0 ? "−" : "+"} ${d[i]}`;
  }
  return `${text} = ${sum < 0 ? `−${-sum}` : sum}`;
}

// A hint for the stubborn part: what's left once 2, 3 and 5 are out, if it
// still isn't prime.
function hint(n) {
  let c = n;
  for (const p of [2, 3, 5]) while (c % p === 0) c /= p;
  if (c === 1 || isPrime(c)) return "";
  const p = factorOf(c)[0][0];
  const who = c === n ? String(c) : `What's left, ${c},`;
  if (p === 7) return ` ${who} has no factor 2, 3 or 5, but 7 goes in: ${c} = 7 × ${c / 7}.`;
  if (p === 11) return ` For ${c}, ${alternating(c)}, a multiple of 11, so ${c} = 11 × ${c / 11}.`;
  return ` ${who} has no factor below ${p}: ${c} = ${p} × ${c / p}.`;
}

function generalExplain(n, f) {
  return ["Take out the small primes first: ", { hl: chain(n, f) }, `.${hint(n)}`];
}

function factorItem(n, rng, explain = generalExplain) {
  const f = factorOf(n);
  return mcq(`fa:${n}`, n, fmt(f), distractors(f, rng), explain(n, f), rng);
}

// ── L1, L2 pools ──
const L1 = [];
for (let n = 10; n <= 99; n++) if (!isPrime(n)) L1.push(n);
const L2 = [];
for (let n = 100; n <= 999; n++) {
  const f = factorOf(n);
  if (f[f.length - 1][0] <= 13 && count(f) >= 3) L2.push(n);
}

// ── L3: the numbers worth knowing by heart ──
const SPECIALS = {
  111: ["Its digits add to 3, so 3 divides it: ", "111 = 3 × 37"],
  999: ["999 = 9 × 111, and 111 = 3 × 37: ", "999 = 3³ × 37"],
  1001: ["Worth knowing by heart, since it's behind the tests for 7, 11 and 13: ", "1001 = 7 × 11 × 13"],
  1089: ["1089 = 33², and 33 = 3 × 11: ", "1089 = 3² × 11²"],
  1111: ["Split it as 1100 + 11 = 11 × 100 + 11 × 1: ", "1111 = 11 × 101"],
  1225: ["It ends in 25 and 12 = 3 × 4, so it's 35²: ", "1225 = 35² = 5² × 7²"],
  1296: ["1296 = 36², and 36 = 2² × 3²: ", "1296 = 2⁴ × 3⁴"],
  1331: ["1, 3, 3, 1 is a row of Pascal's triangle, so it's 11³: ", "1331 = 11³"],
  1369: ["It's a square: 13 is between 3² and 4², it ends in 9, and it's more than 35² = 1225, so the root is 37: ", "1369 = 37²"],
  1681: ["It's a square: 16 = 4², it ends in 1, and it's less than 45² = 2025, so the root is 41: ", "1681 = 41²"],
  1729: ["Ramanujan's number, 12³ + 1. Take out 7, then 247 = 13 × 19: ", "1729 = 7 × 13 × 19"],
  1849: ["It's a square: 18 is between 4² and 5², it ends in 9, and it's less than 45² = 2025, so the root is 43: ", "1849 = 43²"],
  2401: ["2401 = 49², and 49 = 7²: ", "2401 = 7⁴"],
  3125: ["It ends in 5, so keep dividing by 5: 3125, 625, 125, 25, 5, 1. That's five 5s: ", "3125 = 5⁵"],
  4096: ["4096 = 64², and 64 = 2⁶: ", "4096 = 2¹²"],
  6561: ["6561 = 81², and 81 = 3⁴: ", "6561 = 3⁸"],
  10001: ["10001 = 10⁴ + 1 has no small factor. This pair is worth learning: ", "10001 = 73 × 137"],
  11111: ["11111 has no factor below 41. This pair is worth learning: ", "11111 = 41 × 271"],
};
const L3 = Object.keys(SPECIALS).map(Number);
const specialExplain = (n) => [SPECIALS[n][0], { hl: SPECIALS[n][1] }];

// ── L4: a² − b² = (a − b)(a + b) with both factors prime ──
const NEAR = [];
for (let a = 20; a <= 120; a += 5) {
  for (let b = 1; b <= 9; b++) if (isPrime(a - b) && isPrime(a + b)) NEAR.push([a, b]);
}

function nearItem(rng) {
  const [a, b] = rng.pick(NEAR);
  const p = a - b;
  const q = a + b;
  const n = p * q;
  const pair = (x, y) => `${Math.min(x, y)} × ${Math.max(x, y)}`;
  const right = pair(p, q);
  // wrong options: one factor swapped for a nearby prime, the next one first
  const step = (x, k) => {
    let y = x;
    for (let i = 0; i < Math.abs(k) && y; i++) y = k > 0 ? nextPrime(y) : prevPrime(y);
    return y;
  };
  const near = new Set();
  const far = new Set();
  for (const k of [-1, 1, -2, 2]) {
    const into = Math.abs(k) === 1 ? near : far;
    const p2 = step(p, k);
    const q2 = step(q, k);
    if (p2 && p2 !== q) into.add(pair(p2, q));
    if (q2 && q2 !== p) into.add(pair(p, q2));
  }
  near.delete(right);
  far.delete(right);
  const wrongs = [...rng.shuffle([...near]), ...rng.shuffle([...far].filter((s) => !near.has(s)))].slice(0, 3);
  const explanation = [
    `${n} is ${a * a} − ${b * b} = ${a}² − ${b}², and a² − b² = (a − b)(a + b), so `,
    { hl: `${n} = (${a} − ${b})(${a} + ${b}) = ${p} × ${q}` },
  ];
  return mcq(`fa:${n}`, n, right, wrongs, explanation, rng);
}

// ── L5: years, and counting factors ──
const YEARS = [];
for (let y = 2000; y <= 2050; y++) if (!isPrime(y)) YEARS.push(y);

function yearExplain(y, f) {
  if (y === 2025) return ["2025 is 45², and 45 = 3² × 5: ", { hl: "2025 = 3⁴ × 5²" }];
  if (y === 2048) return ["2048 = 2 × 1024, and 1024 = 2¹⁰: ", { hl: "2048 = 2¹¹" }];
  const k = Math.round(Math.sqrt(2025 - y));
  if (y < 2025 && k * k === 2025 - y) {
    const prod = `${45 - k} × ${45 + k}`;
    return [
      `2025 is 45², so ${y} = 45² − ${k}² = (45 − ${k})(45 + ${k}): `,
      { hl: prod === fmt(f) ? `${y} = ${prod}` : `${y} = ${prod} = ${fmt(f)}` },
    ];
  }
  return generalExplain(y, f);
}

// a number from 100 to 5000 made of 2 or 3 small primes, for counting factors
function smooth(rng) {
  for (;;) {
    const ps = rng.shuffle([2, 3, 5, 7, 11]).slice(0, rng.int(2, 3)).sort((a, b) => a - b);
    const f = ps.map((p) => [p, rng.int(1, p <= 3 ? 5 : 2)]);
    const n = value(f);
    if (n >= 100 && n <= 5000) return n;
  }
}

const COUNTABLE_YEARS = YEARS.filter((y) => factorOf(y).length >= 2);

function divisorItem(n) {
  const f = factorOf(n);
  const d = f.reduce((s, [, k]) => s * (k + 1), 1);
  return {
    key: `dc:${n}`,
    format: "tita-number",
    prompt: { text: `How many factors does ${n} have?`, sentence: true },
    answer: { value: d },
    explanation: [
      `${n} = ${fmt(f)}. Add 1 to each power and multiply: `,
      { hl: `${f.map(([, k]) => `(${k} + 1)`).join("")} = ${f.map(([, k]) => k + 1).join(" × ")} = ${d}` },
    ],
  };
}

function generate(level, rng) {
  switch (level) {
    case 1:
      return factorItem(rng.pick(L1), rng);
    case 2:
      return factorItem(rng.pick(L2), rng);
    case 3:
      return factorItem(rng.pick(L3), rng, specialExplain);
    case 4:
      return nearItem(rng);
    default:
      if (rng.chance(0.5)) return factorItem(rng.pick(YEARS), rng, yearExplain);
      return divisorItem(rng.chance(0.25) ? rng.pick(COUNTABLE_YEARS) : smooth(rng));
  }
}

module.exports = { id: "qa-factorise", pars: PARS, generate };
