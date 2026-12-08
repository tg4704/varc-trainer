// qa-squares: Squares & square roots (MVP_PLAN.md §4.1). Rapid fire, typed
// answers. Each item names the trick that gets it fast and shows the working.
//
//   L1  n² for 1–20                                       par 3s
//   L2  n² for 21–30, and √ of squares of 11–30           par 4s
//   L3  n² for 31–49 via (50 − x)² = (25 − x)·100 + x²    par 6s
//   L4  n² for 51–99: (50 + x)² to 75, (100 − x)² from 76,
//       ending in 5                                       par 8s
//   L5  mixed: 101–110, √ of squares of 31–99, 31–99      par 8s

const PARS = [3, 4, 6, 8, 8];

const sq = (n) => `${n}²`;

// ── the tricks, each returning the working as explanation parts ──
function teens(n) {
  if (n <= 10 || n === 20) return [{ hl: `${n} × ${n} = ${n * n}` }];
  const u = n - 10;
  return [
    "Add the units digit to the number, times 10, then add the units digit squared: ",
    { hl: `(${n} + ${u}) × 10 + ${u}² = ${(n + u) * 10} + ${u * u} = ${n * n}` },
  ];
}

function around25(n) {
  if (n === 25) return ["Worth knowing by heart: ", { hl: "25² = 625" }];
  if (n === 30) return [{ hl: "30² = 900" }];
  const x = Math.abs(n - 25);
  const sign = n > 25 ? "+" : "−";
  return [
    `${n} is 25 ${sign} ${x}, and (25 ${sign} x)² = 625 ${sign} 50x + x², so `,
    { hl: `${sq(n)} = 625 ${sign} ${50 * x} + ${x * x} = ${n * n}` },
  ];
}

function below50(n) {
  const x = 50 - n;
  return [
    `${n} is 50 − ${x}, and (50 − x)² = (25 − x)·100 + x², so `,
    { hl: `${sq(n)} = ${25 - x}·100 + ${x * x} = ${n * n}` },
  ];
}

function above50(n) {
  const x = n - 50;
  return [
    `${n} is 50 + ${x}, and (50 + x)² = (25 + x)·100 + x², so `,
    { hl: `${sq(n)} = ${25 + x}·100 + ${x * x} = ${n * n}` },
  ];
}

function near100(n) {
  const x = 100 - n;
  return [
    `${n} is 100 − ${x}, and (100 − x)² = (100 − 2x)·100 + x², so `,
    { hl: `${sq(n)} = ${100 - 2 * x}·100 + ${String(x * x).padStart(2, "0")} = ${n * n}` },
  ];
}

function endsIn5(n) {
  const t = (n - 5) / 10;
  return [
    `For a number ending in 5, multiply the tens by the next number up and write 25 after it: `,
    { hl: `${t} × ${t + 1} = ${t * (t + 1)}, so ${sq(n)} = ${n * n}` },
  ];
}

function above100(n) {
  const x = n - 100;
  return [
    `${n} is 100 + ${x}, and (100 + x)² = (100 + 2x)·100 + x², so `,
    { hl: `${sq(n)} = ${100 + 2 * x}·100 + ${String(x * x).padStart(2, "0")} = ${n * n}` },
  ];
}

// Pick the base that keeps x² small: 50 up to 75, 100 from 76 (so x is at
// most 25 and x² is a square from L1 or L2).
function bigSquare(n) {
  if (n % 10 === 5) return endsIn5(n);
  if (n < 50) return below50(n);
  if (n > 75) return near100(n);
  return above50(n);
}

// √ of a perfect square: the last digit narrows the root to two endings,
// dropping the last two digits gives the tens, and comparing with the square
// of the "5" in between picks the one.
const ENDINGS = { 0: [0], 1: [1, 9], 4: [2, 8], 5: [5], 6: [4, 6], 9: [3, 7] };
function root(N, r) {
  const unit = N % 10;
  const ends = ENDINGS[unit];
  const head = Math.floor(N / 100);
  const t = Math.floor(Math.sqrt(head));
  const parts = [];
  parts.push(
    ends.length === 1
      ? `It ends in ${unit}, so the root ends in ${ends[0]}. `
      : `It ends in ${unit}, so the root ends in ${ends[0]} or ${ends[1]}. `
  );
  parts.push(`Drop the last two digits: ${head} is between ${t}² and ${t + 1}², so the root is in the ${t * 10}s. `);
  if (ends.length === 1) {
    parts.push({ hl: `√${N} = ${r}` });
  } else {
    const mid = t * 10 + 5;
    const more = N > mid * mid;
    parts.push({ hl: `${N} is ${more ? "more" : "less"} than ${mid}² = ${mid * mid}, so √${N} = ${r}` });
  }
  return parts;
}

const square = (n, explain) => ({ key: `sq:${n}`, format: "tita-number", prompt: { text: sq(n) }, answer: { value: n * n }, explanation: explain(n) });
const rootItem = (r) => ({ key: `rt:${r * r}`, format: "tita-number", prompt: { text: `√${r * r}` }, answer: { value: r }, explanation: root(r * r, r) });

// a whole number in [lo, hi] that isn't a multiple of 10
function notRound(rng, lo, hi) {
  for (;;) {
    const n = rng.int(lo, hi);
    if (n % 10) return n;
  }
}

function generate(level, rng) {
  switch (level) {
    case 1:
      return square(rng.int(2, 20), teens);
    case 2:
      return rng.chance(0.5) ? square(rng.int(21, 30), around25) : rootItem(rng.int(11, 30));
    case 3:
      return square(notRound(rng, 31, 49), below50);
    case 4:
      return square(notRound(rng, 51, 99), bigSquare);
    default: {
      const kind = rng.int(0, 2);
      if (kind === 0) return square(rng.int(101, 109), above100);
      if (kind === 1) return rootItem(notRound(rng, 31, 99));
      return square(notRound(rng, 31, 99), bigSquare);
    }
  }
}

module.exports = { id: "qa-squares", pars: PARS, generate };
