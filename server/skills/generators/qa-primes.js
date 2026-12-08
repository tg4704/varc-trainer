// qa-primes: Prime or not? (MVP_PLAN.md §4.1). Rapid fire, yes or no.
// About half the numbers are prime. From L2 up, the composites are mostly the
// ones that look prime: odd, not ending in 5, with no small factor.
//
//   L1  2–50                                                  par 2.5s
//   L2  51–100, composites mostly odd look-alikes (51, 57, 91)  par 3s
//   L3  101–200, traps weighted (111, 119, 133, 143, 161…)      par 4s
//   L4  201–500, most composites have no factor below 7         par 5s
//   L5  years 2000–2050, and products of two primes over 10     par 6s

const PARS = [2.5, 3, 4, 5, 6];

function smallestFactor(n) {
  if (n % 2 === 0) return 2;
  for (let p = 3; p * p <= n; p += 2) if (n % p === 0) return p;
  return n;
}
const isPrime = (n) => n > 1 && smallestFactor(n) === n;

const range = (lo, hi, keep) => {
  const out = [];
  for (let n = lo; n <= hi; n++) if (keep(n)) out.push(n);
  return out;
};
const PRIMES = range(2, 1000, isPrime);
const primesIn = (lo, hi) => PRIMES.filter((p) => p >= lo && p <= hi);
// odd, not ending in 5, and composite: the ones that fool people
const lookAlikes = (lo, hi) => range(lo, hi, (n) => n % 2 && n % 10 !== 5 && !isPrime(n));

const POOLS = {
  1: { primes: primesIn(2, 50), traps: lookAlikes(2, 50), others: range(4, 50, (n) => !isPrime(n)), trapShare: 0.6 },
  2: { primes: primesIn(51, 100), traps: [51, 57, 63, 69, 77, 81, 87, 91, 93, 99], others: range(51, 100, (n) => !isPrime(n)), trapShare: 0.75 },
  3: {
    primes: primesIn(101, 200),
    traps: [111, 119, 133, 143, 161, 169, 187],
    others: lookAlikes(101, 200),
    trapShare: 0.55,
  },
  4: {
    primes: primesIn(201, 500),
    traps: lookAlikes(201, 500).filter((n) => smallestFactor(n) >= 7),
    others: lookAlikes(201, 500),
    trapShare: 0.7,
  },
};

const YEAR_PRIMES = range(2000, 2050, isPrime); // 2003, 2011, 2017, 2027, 2029, 2039
// the look-alikes, plus the years people meet on the paper itself
const YEAR_COMPOSITES = [...lookAlikes(2000, 2050), 2024, 2025, 2026];
const TWO_DIGIT_PRIMES = primesIn(11, 97);

// "51 = 3 × 17", "2025 = 3⁴ × 5²"
const SUP = { 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
function factorise(n) {
  const parts = [];
  let m = n;
  for (let p = 2; p * p <= m; p++) {
    let k = 0;
    while (m % p === 0) { m /= p; k++; }
    if (k) parts.push(k > 1 ? `${p}${SUP[k] || `^${k}`}` : String(p));
  }
  if (m > 1) parts.push(String(m));
  return parts.join(" × ");
}

// n = a² − b² with b small (at most 5): the quick way to crack a number
// whose two factors are big and close together, like 2021 = 45² − 2².
function nearSquare(n) {
  const a = Math.ceil(Math.sqrt(n));
  for (let b = 1; b <= 5; b++) if (a * a - b * b === n) return { a, b };
  return null;
}

const listWords = (xs) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);

function explain(n) {
  if (isPrime(n)) {
    if (n === 2) return ["Prime. ", { hl: "2 is the only even prime" }, "."];
    if (n === 3) return ["Prime. ", { hl: "3 has no factors but 1 and itself" }, "."];
    const tried = PRIMES.filter((p) => p * p <= n);
    const next = PRIMES.find((p) => p * p > n);
    return [
      `Prime. ${listWords(tried)} ${tried.length === 1 ? "doesn't" : "don't"} divide it, and `,
      { hl: `${next}² = ${next * next} is more than ${n}` },
      ", so there's nothing left to try.",
    ];
  }
  const f = smallestFactor(n);
  const near = f >= 17 && nearSquare(n);
  if (near) {
    const { a, b } = near;
    return [
      `It's ${b * b} under ${a}² = ${a * a}, so it's ${a}² − ${b}² = (${a} − ${b})(${a} + ${b}): `,
      { hl: `${n} = ${factorise(n)}` },
    ];
  }
  const digitSum = String(n).split("").reduce((a, d) => a + Number(d), 0);
  let why;
  if (f === 2) why = "It's even, so 2 divides it: ";
  else if (f === 5) why = "It ends in 5, so 5 divides it: ";
  else if (f === 3) why = `Its digits add up to ${digitSum}, a multiple of 3, so 3 divides it: `;
  else why = `It isn't divisible by 2, 3 or 5, but ${f} divides it: `;
  return [why, { hl: `${n} = ${factorise(n)}` }];
}

const item = (n) => ({
  key: `pr:${n}`,
  format: "yes-no",
  prompt: { text: String(n), yes: "Prime", no: "Not prime" },
  answer: { yes: isPrime(n) },
  explanation: explain(n),
});

function generate(level, rng) {
  const wantPrime = rng.chance(0.5);
  if (level <= 4) {
    const pool = POOLS[level];
    if (wantPrime) return item(rng.pick(pool.primes));
    return item(rng.pick(rng.chance(pool.trapShare) ? pool.traps : pool.others));
  }
  // L5
  if (wantPrime) return item(rng.chance(0.5) ? rng.pick(YEAR_PRIMES) : rng.pick(primesIn(500, 1000)));
  if (rng.chance(0.5)) return item(rng.pick(YEAR_COMPOSITES));
  const p = rng.pick(TWO_DIGIT_PRIMES);
  const q = rng.pick(TWO_DIGIT_PRIMES);
  return item(p * q);
}

module.exports = { id: "qa-primes", pars: PARS, generate, isPrime, factorise };
