// qa-cyclicity: Unit digits, cyclicity & remainders (MVP_PLAN.md §4.1).
// Typed answers.
//
//   L1  unit digit of aⁿ, a ∈ {2, 3, 4, 7, 8, 9}, n 5–20                 par 6s
//   L2  the same with n up to 1000, and bases like 237                  par 8s
//   L3  unit digit of a sum or product (3⁴⁵ + 7²²)                      par 12s
//   L4  last two digits of powers of numbers ending in 1 (41²⁷ → 81)   par 15s
//   L5  remainders: 2¹⁰⁰ by 7 (2³ leaves 1); 16⁴³ by 17 (16 is −1)      par 20s
//
// L4 skips powers whose last two digits would be 01, so the answer never
// needs a leading zero.

const PARS = [6, 8, 12, 15, 20];

const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const sup = (k) => String(k).split("").map((d) => SUP[d]).join("");
const pw = (b, e) => `${b}${sup(e)}`;

const CYCLES = { 2: [2, 4, 8, 6], 3: [3, 9, 7, 1], 4: [4, 6], 7: [7, 9, 3, 1], 8: [8, 4, 2, 6], 9: [9, 1] };
const BASES = [2, 3, 4, 7, 8, 9];

function unitDigit(b, n) {
  const c = CYCLES[b % 10];
  return c[(n - 1) % c.length];
}

// The cycle, and where in it the power lands.
function cycleWork(b, n) {
  const d = b % 10;
  const c = CYCLES[d];
  const digit = unitDigit(b, n);
  if (c.length === 2) {
    return {
      cycle: `Powers of ${d} end in ${c[0]} and ${c[1]} in turn: odd powers in ${c[0]}, even ones in ${c[1]}`,
      where: `${n} is ${n % 2 ? "odd" : "even"}, so ${pw(b, n)} ends in ${digit}`,
      short: `${c[0]}, ${c[1]} in turn, and ${n} is ${n % 2 ? "odd" : "even"}`,
    };
  }
  const q = Math.floor(n / 4);
  const r = n % 4;
  let where;
  if (r === 0) where = `${n} is a multiple of 4, so ${pw(b, n)} ends like ${pw(d, 4)} = ${d ** 4}, in ${digit}`;
  else if (r === 1) where = `${n} = 4 × ${q} + 1, so ${pw(b, n)} ends like ${d} itself, in ${digit}`;
  else where = `${n} = 4 × ${q} + ${r}, so ${pw(b, n)} ends like ${pw(d, r)} = ${d ** r}, in ${digit}`;
  return {
    cycle: `Powers of ${d} end in ${c.join(", ")}, then repeat every 4`,
    where,
    short: `cycle ${c.join(", ")}, and ${r === 0 ? `${n} is a multiple of 4` : `${n} = 4 × ${q} + ${r}`}`,
  };
}

function unitItem(b, n) {
  const w = cycleWork(b, n);
  const only = b > 9 ? `Only the unit digit matters, so ${pw(b, n)} ends like ${pw(b % 10, n)}. ` : "";
  return {
    key: `ud:${b}:${n}`,
    format: "tita-number",
    prompt: { text: `Unit digit of ${pw(b, n)}`, sentence: true },
    answer: { value: unitDigit(b, n) },
    explanation: [`${only}${w.cycle}. `, { hl: w.where }],
  };
}

// L3
function combo(rng) {
  const b1 = rng.pick(BASES);
  const b2 = rng.pick(BASES);
  const n1 = rng.int(10, 200);
  const n2 = rng.int(10, 200);
  const plus = rng.chance(0.5);
  const u1 = unitDigit(b1, n1);
  const u2 = unitDigit(b2, n2);
  const v = plus ? u1 + u2 : u1 * u2;
  return {
    key: `u3:${b1}:${n1}:${plus ? "p" : "t"}:${b2}:${n2}`,
    format: "tita-number",
    prompt: { text: `Unit digit of ${pw(b1, n1)} ${plus ? "+" : "×"} ${pw(b2, n2)}`, sentence: true },
    answer: { value: v % 10 },
    explanation: [
      `${pw(b1, n1)} ends in ${u1} (${cycleWork(b1, n1).short}), and ${pw(b2, n2)} ends in ${u2} (${cycleWork(b2, n2).short}). `,
      { hl: `${u1} ${plus ? "+" : "×"} ${u2} = ${v}, so the unit digit is ${v % 10}` },
    ],
  };
}

// L4: (10a + 1)ⁿ = 1 + n·10a + (a multiple of 100)
function endsIn1(rng) {
  const a = rng.int(1, 9);
  const base = rng.chance(0.75) ? 10 * a + 1 : 100 * rng.int(1, 9) + 10 * a + 1;
  let n;
  do n = rng.int(11, 99);
  while ((a * n) % 10 === 0);
  const t = (a * n) % 10;
  const only = base > 100 ? `Only the last two digits of ${base} matter, so work with ${base % 100}. ` : "";
  return {
    key: `l2:${base}:${n}`,
    format: "tita-number",
    prompt: { text: `Last two digits of ${pw(base, n)}`, sentence: true },
    answer: { value: 10 * t + 1 },
    explanation: [
      `${only}A power of a number ending in 1 also ends in 1, and its tens digit is the last digit of (tens digit × power): `,
      { hl: `${a} × ${n} = ${a * n}, so ${pw(base, n)} ends in ${t}1` },
    ],
  };
}

// L5
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
function modPow(b, e, m) {
  let r = 1;
  let x = b % m;
  for (let k = e; k > 0; k >>= 1) {
    if (k & 1) r = (r * x) % m;
    x = (x * x) % m;
  }
  return r;
}
function order(r, m) {
  let x = r % m;
  for (let k = 1; k <= m; k++) {
    if (x === 1) return k;
    x = (x * r) % m;
  }
  return Infinity;
}

// (base, divisor) pairs where the base repeats with a short cycle (2 to 6)
const CYCLIC = [];
for (const m of [5, 7, 9, 11, 13, 17]) {
  for (let a = 2; a <= 30; a++) {
    const r = a % m;
    if (gcd(a, m) !== 1 || r <= 1 || r === m - 1) continue;
    if (order(r, m) <= 6) CYCLIC.push([a, m]);
  }
}

function cyclicRemainder(rng) {
  const [a, m] = rng.pick(CYCLIC);
  const n = rng.int(20, 200);
  const r = a % m;
  const k = order(r, m);
  const s = n % k;
  const ans = modPow(a, n, m);
  const parts = [];
  if (a !== r) parts.push(`${a} leaves ${r} when divided by ${m}, so ${pw(a, n)} leaves the same as ${pw(r, n)}. `);
  parts.push(`${pw(r, k)} = ${r ** k} leaves 1 when divided by ${m}, so the remainders repeat every ${k} powers. `);
  let hl;
  if (s === 0) hl = `${n} is a multiple of ${k}, so the remainder is 1`;
  else {
    const small = s === 1 ? String(r) : `${pw(r, s)} = ${r ** s}`;
    const more = r ** s >= m ? `, which leaves ${ans}` : "";
    hl = `${n} = ${k} × ${Math.floor(n / k)} + ${s}, so it leaves the same as ${small}${more}`;
  }
  parts.push({ hl });
  return remainderItem(a, n, m, ans, parts);
}

function minusOne(rng) {
  const m = rng.pick([7, 9, 11, 13, 17, 19, 23]);
  const twice = rng.chance(0.3);
  const b = twice ? 2 * m - 1 : m - 1;
  const n = rng.int(21, 99);
  const ans = n % 2 ? m - 1 : 1;
  return remainderItem(b, n, m, ans, [
    `${b} is ${twice ? `2 × ${m} − 1` : `${m} − 1`}, so it acts like −1 when you divide by ${m}. `,
    { hl: n % 2 ? `(−1)${sup(n)} = −1, which is a remainder of ${m} − 1 = ${m - 1}` : `(−1)${sup(n)} = 1, so the remainder is 1` },
  ]);
}

const remainderItem = (a, n, m, ans, explanation) => ({
  key: `rm:${a}:${n}:${m}`,
  format: "tita-number",
  prompt: { text: `Remainder when ${pw(a, n)} is divided by ${m}`, sentence: true },
  answer: { value: ans },
  explanation,
});

function generate(level, rng) {
  switch (level) {
    case 1:
      return unitItem(rng.pick(BASES), rng.int(5, 20));
    case 2: {
      const d = rng.pick(BASES);
      const b = rng.chance(0.5) ? d : 10 * rng.int(1, 99) + d;
      return unitItem(b, rng.int(21, 1000));
    }
    case 3:
      return combo(rng);
    case 4:
      return endsIn1(rng);
    default:
      return rng.chance(0.6) ? cyclicRemainder(rng) : minusOne(rng);
  }
}

module.exports = { id: "qa-cyclicity", pars: PARS, generate };
