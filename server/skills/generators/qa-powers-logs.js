// qa-powers-logs: Powers & logs (MVP_PLAN.md §4.1). Rapid fire at L1–L2.
//
//   L1  2ⁿ up to 2¹², both ways ("1024 = 2 to the power of")        par 3s
//   L2  3ⁿ to 3⁸, 5ⁿ to 5⁶, 7ⁿ to 7⁴, both ways                      par 4s
//   L3  same number, different powers: which is not 729? (mcq)     par 6s
//   L4  log values from log 2 ≈ 0.301, log 3 ≈ 0.477, log 7 ≈ 0.845:
//       log 72, log 5 = 1 − log 2; digits in 2⁵⁰ (16)               par 12s
//   L5  log rules: log₄ 8 = 3/2, log₂ 3 × log₃ 16 = 4,
//       log₆ 4 + log₆ 9 = 2                                        par 15s
//
// "log" with no base is base 10. Log answers to 2 decimal places take
// ±0.006, so working from 0.301 and 0.477 or from the exact values both count.

const PARS = [3, 4, 6, 12, 15];

const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const SUB = "₀₁₂₃₄₅₆₇₈₉";
const sup = (k) => String(k).split("").map((d) => SUP[d]).join("");
const sub = (k) => String(k).split("").map((d) => SUB[d]).join("");
const pw = (b, e) => `${b}${sup(e)}`;
const lg = (b, x) => `log${sub(b)} ${x}`;
const r2 = (x) => Math.round(x * 100) / 100;

// "2⁸ = 16² = 256", "2⁹ = 2 × 256 = 512"
function powWork(b, n) {
  const v = b ** n;
  if (n === 2) return `${pw(b, 2)} = ${b} × ${b} = ${v}`;
  if (n === 3) return `${pw(b, 3)} = ${b} × ${b * b} = ${v}`;
  if (n % 2 === 0) return `${pw(b, n)} = ${b ** (n / 2)}² = ${v}`;
  return `${pw(b, n)} = ${b} × ${b ** (n - 1)} = ${v}`;
}

function power(b, n, rng) {
  if (rng.chance(0.5)) {
    return {
      key: `pf:${b}:${n}`,
      format: "tita-number",
      prompt: { text: pw(b, n) },
      answer: { value: b ** n },
      explanation: [n <= 3 ? "Multiply it out: " : "Build it from a smaller power: ", { hl: powWork(b, n) }],
    };
  }
  return {
    key: `pr:${b}:${b ** n}`,
    format: "tita-number",
    prompt: { text: `${b ** n} = ${b} to the power of`, sentence: true },
    answer: { value: n },
    explanation: [`Match it to a power of ${b} you know: `, { hl: `${powWork(b, n)}, so the power is ${n}` }],
  };
}

const L2_POWERS = [];
for (let n = 2; n <= 8; n++) L2_POWERS.push([3, n]);
for (let n = 2; n <= 6; n++) L2_POWERS.push([5, n]);
for (let n = 2; n <= 4; n++) L2_POWERS.push([7, n]);

// ── L3: numbers with three or more ways to write them as a power ──
const VALUES = [64, 256, 729, 1024, 4096, 6561, 15625, 32768, 65536];
function waysToWrite(V) {
  const out = [];
  for (let b = 2; b * b <= V; b++) {
    let x = b;
    let e = 1;
    while (x < V) {
      x *= b;
      e++;
    }
    if (x === V) out.push([b, e]);
  }
  return out;
}

function oddOneOut(rng) {
  const V = rng.pick(VALUES);
  const ways = waysToWrite(V);
  const p = ways[0][0]; // 2, 3 or 5
  const total = ways[0][1];
  const j = (b) => Math.round(Math.log(b) / Math.log(p)); // b = p^j
  // near misses: powers of p (or of its powers) that land a little off
  const misses = [];
  for (let k = 1; p ** k <= 300; k++) {
    for (let e = 2; e <= 16; e++) {
      const t = k * e;
      if (t !== total && Math.abs(t - total) <= 3) misses.push([p ** k, e]);
    }
  }
  // prefer forms that hide the prime, like 27² and 81², over 3⁶ and 3⁸
  const hidden = (xs) => [...rng.shuffle(xs.filter(([b]) => b !== p)), ...rng.shuffle(xs.filter(([b]) => b === p))];
  const not = rng.chance(0.5);
  const right = not ? rng.shuffle(ways).slice(0, 3) : hidden(ways).slice(0, 1);
  const wrong = hidden(misses).slice(0, 4 - right.length);
  const picked = rng.shuffle([...right, ...wrong]);
  const options = picked.map(([b, e]) => pw(b, e));
  const target = not ? wrong[0] : right[0];
  const asP = picked
    .filter(([b]) => b !== p)
    .map(([b, e]) => `${pw(b, e)} = (${pw(p, j(b))})${sup(e)} = ${pw(p, j(b) * e)}`)
    .join(", ");
  return {
    key: `${not ? "pn" : "pe"}:${V}`,
    format: "mcq",
    prompt: { text: not ? `Which of these is not ${V}?` : `Which of these is ${V}?`, options },
    answer: { index: options.indexOf(pw(target[0], target[1])) },
    explanation: [
      asP ? `Write each as a power of ${p}: ${asP}. ` : `They're all powers of ${p} already. `,
      { hl: `${V} = ${pw(p, total)}, so ${not ? "the odd one out" : "the match"} is ${pw(target[0], target[1])}` },
    ],
  };
}

// ── L4: log values ──
const LOG = { 2: 301, 3: 477, 7: 845 }; // thousandths
const thou = (x) => (x / 1000).toFixed(3);

// 7-smooth numbers 4–200 that aren't 7 or a power of 10
const SMOOTH = [];
for (let n = 4; n <= 200; n++) {
  let m = n;
  for (const p of [2, 3, 5, 7]) while (m % p === 0) m /= p;
  if (m === 1 && n !== 7 && n !== 10 && n !== 100) SMOOTH.push(n);
}

function expOf(n, p) {
  let k = 0;
  while (n % p === 0) {
    n /= p;
    k++;
  }
  return k;
}

// log n = c + (a − c) log 2 + b log 3 + d log 7, writing each 5 as 10 ÷ 2
function logItem(n) {
  const [a, b, c, d] = [2, 3, 5, 7].map((p) => expOf(n, p));
  const terms = []; // [coefficient, name, thousandths]
  if (c) terms.push([c, "", 1000]);
  if (a - c) terms.push([a - c, "log 2", LOG[2]]);
  if (b) terms.push([b, "log 3", LOG[3]]);
  if (d) terms.push([d, "log 7", LOG[7]]);
  const join = (render) =>
    terms
      .map((t, i) => {
        const s = render(t, Math.abs(t[0]));
        if (i === 0) return t[0] < 0 ? `−${s}` : s;
        return `${t[0] < 0 ? "−" : "+"} ${s}`;
      })
      .join(" ");
  const symbolic = join(([, name], k) => (name ? (k === 1 ? name : `${k} ${name}`) : String(k)));
  const numeric = join(([, name, v], k) => (name ? (k === 1 ? thou(v) : `${k} × ${thou(v)}`) : String(k)));
  const sum = terms.reduce((s, [k, , v]) => s + k * v, 0);
  const factor = [2, 3, 5, 7]
    .map((p, i) => [p, [a, b, c, d][i]])
    .filter(([, k]) => k)
    .map(([p, k]) => (k > 1 ? pw(p, k) : String(p)))
    .join(" × ");
  const lead = c
    ? `${n === 5 ? "" : `${n} = ${factor}. `}Write 5 as 10 ÷ 2, so log ${n} = ${symbolic}: `
    : `${n} = ${factor}, so log ${n} = ${symbolic}: `;
  const exact = Math.log10(n);
  return {
    key: `lg:${n}`,
    format: "tita-number",
    prompt: { text: `log ${n}, to 2 decimal places`, sentence: true },
    answer: { value: exact, tol: 0.006 },
    explanation: [lead, { hl: `${numeric} = ${thou(sum)}, about ${r2(exact).toFixed(2)}` }],
  };
}

// digits in aⁿ = whole part of n·log a, plus 1
const DIGIT_LOGS = { 2: 301, 3: 477, 5: 699, 6: 778, 7: 845 };
const WHY = { 5: " (log 5 = 1 − 0.301 = 0.699)", 6: " (log 6 = 0.301 + 0.477 = 0.778)" };

function digitsItem(rng) {
  for (;;) {
    const a = rng.pick([2, 3, 5, 6, 7]);
    const n = rng.int(10, 99);
    const digits = (BigInt(a) ** BigInt(n)).toString().length;
    const approx = n * DIGIT_LOGS[a]; // thousandths
    const frac = (n * Math.log10(a)) % 1;
    // skip powers that sit right on a boundary, where the rounded logs mislead
    if (Math.floor(approx / 1000) + 1 !== digits || frac < 0.03 || frac > 0.97) continue;
    return {
      key: `dg:${a}:${n}`,
      format: "tita-number",
      prompt: { text: `How many digits does ${pw(a, n)} have?`, sentence: true },
      answer: { value: digits },
      explanation: [
        `The number of digits is the whole part of the log, plus 1${WHY[a] || ""}. `,
        { hl: `log ${pw(a, n)} = ${n} × ${thou(DIGIT_LOGS[a])} = ${thou(approx).replace(/\.?0+$/, "")}, so it has ${digits - 1} + 1 = ${digits} digits` },
      ],
    };
  }
}

// ── L5: log rules ──
const gcd = (a, b) => (b ? gcd(b, a % b) : a);

// log of p^j to base p^i = j/i
function sameBase(rng) {
  const p = rng.pick([2, 3, 5]);
  let i;
  let j;
  do {
    i = rng.int(2, p === 5 ? 3 : 4);
    j = rng.int(1, p === 5 ? 4 : 6);
  } while (i === j || p ** j > 729);
  const g = gcd(i, j);
  const value = j / i;
  const whole = Number.isInteger(value);
  const terminates = Number.isInteger(value * 100);
  const name = lg(p ** i, p ** j);
  let hl = `${name} = ${j}/${i}`;
  if (g > 1 && !whole) hl += ` = ${j / g}/${i / g}`;
  hl += whole ? ` = ${value}` : ` ${terminates ? "=" : "≈"} ${r2(value)}`;
  return {
    key: `lb:${p ** i}:${p ** j}`,
    format: "tita-number",
    prompt: terminates ? { text: name } : { text: `${name}, to 2 decimal places`, sentence: true },
    answer: whole ? { value } : { value, tol: 0.01 },
    explanation: [
      `Write both as powers of ${p}: ${p ** i} = ${pw(p, i)} and ${p ** j} = ${pw(p, j)}. The log is the ratio of the powers: `,
      { hl },
    ],
  };
}

// log_a b × log_b c = log_a c
function chainRule(rng) {
  const a = rng.pick([2, 3, 5]);
  const b = rng.pick([3, 5, 6, 7, 10].filter((x) => x !== a));
  let k;
  do k = rng.int(2, 5);
  while (a ** k > 1000);
  const c = a ** k;
  return {
    key: `lc:${a}:${b}:${c}`,
    format: "tita-number",
    prompt: { text: `${lg(a, b)} × ${lg(b, c)}` },
    answer: { value: k },
    explanation: [
      `Change both to ordinary logs and the ${b}s cancel: (log ${b} ÷ log ${a}) × (log ${c} ÷ log ${b}) = log ${c} ÷ log ${a}. `,
      { hl: `That's ${lg(a, c)} = ${k}, since ${c} = ${pw(a, k)}` },
    ],
  };
}

// log_B x + log_B y = log_B (xy), and the same for − with ÷
function sumRule(rng) {
  if (rng.chance(0.5)) {
    const B = rng.pick([6, 10, 12, 15]);
    const k = B === 6 || B === 10 ? rng.int(2, 3) : 2;
    const N = B ** k;
    const isPowB = (x) => {
      while (x % B === 0) x /= B;
      return x === 1;
    };
    const splits = [];
    for (let x = 2; x * x <= N; x++) if (N % x === 0 && !isPowB(x) && !isPowB(N / x) && N / x <= 1000) splits.push(x);
    const x = rng.pick(splits);
    const [l, r] = rng.chance(0.5) ? [x, N / x] : [N / x, x];
    return {
      key: `ls:${B}:${l}:${r}`,
      format: "tita-number",
      prompt: { text: `${lg(B, l)} + ${lg(B, r)}` },
      answer: { value: k },
      explanation: ["Adding logs with the same base multiplies the numbers: ", { hl: `${lg(B, l)} + ${lg(B, r)} = ${lg(B, N)} = ${k}, since ${N} = ${pw(B, k)}` }],
    };
  }
  const B = rng.pick([2, 3, 5]);
  const y = rng.pick([3, 5, 6, 7].filter((v) => v % B !== 0 && B % v !== 0));
  let k;
  do k = rng.int(2, 5);
  while (B ** k * y > 1000);
  const x = B ** k * y;
  return {
    key: `ld:${B}:${x}:${y}`,
    format: "tita-number",
    prompt: { text: `${lg(B, x)} − ${lg(B, y)}` },
    answer: { value: k },
    explanation: ["Subtracting logs with the same base divides the numbers: ", { hl: `${lg(B, x)} − ${lg(B, y)} = ${lg(B, B ** k)} = ${k}, since ${B ** k} = ${pw(B, k)}` }],
  };
}

function generate(level, rng) {
  switch (level) {
    case 1:
      return power(2, rng.int(2, 12), rng);
    case 2: {
      const [b, n] = rng.pick(L2_POWERS);
      return power(b, n, rng);
    }
    case 3:
      return oddOneOut(rng);
    case 4:
      return rng.chance(0.55) ? logItem(rng.pick(SMOOTH)) : digitsItem(rng);
    default: {
      const kind = rng.next();
      if (kind < 0.35) return sameBase(rng);
      if (kind < 0.65) return chainRule(rng);
      return sumRule(rng);
    }
  }
}

module.exports = { id: "qa-powers-logs", pars: PARS, generate };
