// qa-squares: Squares & square roots (MVP_PLAN.md §4.1). Rapid fire, typed
// answers. Each item names the trick that gets it fast and shows the working.
//
//   L1  n² for 1 to 20, from memory                       par 3s
//   L2  n² for 21 to 30 from memory, and √ of squares of 11 to 30
//                                                         par 4s
//   L3  n² for 31 to 49 by the fastest route for its last digit
//                                                         par 6s
//   L4  n² for 51 to 99, the same routes                  par 8s
//   L5  mixed: 101 to 109, √ of squares of 31 to 99, and 31 to 99
//                                                         par 8s

const PARS = [3, 4, 6, 8, 8];

const sq = (n) => `${n}²`;

// ── the working ──
// Each square is shown the fastest way to get it in the par time (Dec 2026,
// after review: the old working for 11 to 30 took longer than its par).
//
//   up to 30       know them by heart; to rebuild one, step from a square
//                  you know (10², 15², 20², 25², 30²): going up one adds both
//                  numbers, going down one takes both away.
//   ends in 5      tens × (tens + 1), then 25:   35² = 3×4|25 = 1225
//   ends in 1, 9   one step from the round number: 41² = 1600 + 40 + 41
//   ends in 4, 6   one step from the square ending in 5: 36² = 1225 + 35 + 36
//   ends in 2, 3, 7, 8
//                  split around 50 or 100: 47² = (25 − 3)|3² = 22|09
//                  (with a carry when the right part has three digits)
//
// "a|b" means a, then b as the last two digits: a × 100 + b.

const pad2 = (v) => String(v).padStart(2, "0");

// the step method from a known square, one or two steps
function steps(n, from) {
  const fromSq = from * from;
  const up = n > from;
  const lines = [];
  let a = from;
  let aSq = fromSq;
  while (a !== n) {
    const b = up ? a + 1 : a - 1;
    const bSq = b * b;
    lines.push(
      up ? `${sq(b)} = ${aSq} + ${a} + ${b} = ${bSq}` : `${sq(b)} = ${aSq} − ${a} − ${b} = ${bSq}`
    );
    a = b;
    aSq = bSq;
  }
  return lines.join(", so ");
}

// up to 30: memorise, with a step from the nearest anchor to rebuild it
const ANCHORS = [10, 15, 20, 25, 30];
function byHeart(n) {
  if (n <= 10) return ["Times tables: ", { hl: `${n} × ${n} = ${n * n}` }];
  if (ANCHORS.includes(n)) return ["One to know by heart: ", { hl: `${sq(n)} = ${n * n}` }];
  const from = ANCHORS.reduce((best, a) => (Math.abs(a - n) < Math.abs(best - n) ? a : best));
  return [
    `Learn the squares up to 30 by heart, so this is recall. If one slips, step from ${sq(from)} = ${from * from}: going ${
      n > from ? "up one adds both numbers" : "down one takes both away"
    }. `,
    { hl: steps(n, from) },
  ];
}

function endsIn5(n) {
  const t = (n - 5) / 10;
  return [
    "It ends in 5: multiply the tens by the next number up, then write 25: ",
    { hl: `${sq(n)} = ${t}×${t + 1}|25 = ${t * (t + 1)}|25 = ${n * n}` },
  ];
}

function fromRound(n) {
  const r = Math.round(n / 10) * 10;
  return [`One step from ${sq(r)} = ${r * r}: going ${n > r ? "up one adds both numbers" : "down one takes both away"}. `, { hl: steps(n, r) }];
}

function fromFive(n) {
  const f = Math.floor(n / 10) * 10 + 5;
  const t = (f - 5) / 10;
  return [
    `One step from ${sq(f)}, which ends in 5 (${t}×${t + 1}|25 = ${f * f}): going ${n > f ? "up one adds both numbers" : "down one takes both away"}. `,
    { hl: steps(n, f) },
  ];
}

// a|b with b up to three digits: carry the hundreds of b over to a
function bar(n, a, b) {
  if (b < 100) return `${sq(n)} = ${a}|${pad2(b)} = ${n * n}`;
  const c = Math.floor(b / 100);
  return `${sq(n)} = ${a}|${b} = ${a + c}|${pad2(b % 100)} = ${n * n}`;
}

function around50(n) {
  const x = Math.abs(n - 50);
  const below = n < 50;
  return [
    `${n} is 50 ${below ? "−" : "+"} ${x}. First part: 25 ${below ? "−" : "+"} ${x} = ${below ? 25 - x : 25 + x}. Last two digits: ${x}² = ${pad2(x * x)}${
      x * x >= 100 ? ", carrying its hundreds" : ""
    }. `,
    { hl: bar(n, below ? 25 - x : 25 + x, x * x) },
  ];
}

function around100(n) {
  const x = Math.abs(n - 100);
  const below = n < 100;
  const a = below ? n - x : n + x;
  return [
    `${n} is 100 ${below ? "−" : "+"} ${x}. First part: ${n} ${below ? "−" : "+"} ${x} = ${a}. Last two digits: ${x}² = ${pad2(x * x)}${
      x * x >= 100 ? ", carrying its hundreds" : ""
    }. `,
    { hl: bar(n, a, x * x) },
  ];
}

// 31 and up: the fastest route for each last digit
function bigSquare(n) {
  if (n % 10 === 0) return ["Square the tens and add two zeros: ", { hl: `${sq(n)} = ${n * n}` }];
  if (n > 100) return around100(n);
  const u = n % 10;
  if (u === 5) return endsIn5(n);
  if (u === 1 || u === 9) return fromRound(n);
  if (u === 4 || u === 6) return fromFive(n);
  return n <= 75 ? around50(n) : around100(n);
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
      return square(rng.int(2, 20), byHeart);
    case 2:
      return rng.chance(0.5) ? square(rng.int(21, 30), byHeart) : rootItem(rng.int(11, 30));
    case 3:
      return square(notRound(rng, 31, 49), bigSquare);
    case 4:
      return square(notRound(rng, 51, 99), bigSquare);
    default: {
      const kind = rng.int(0, 2);
      if (kind === 0) return square(rng.int(101, 109), bigSquare);
      if (kind === 1) return rootItem(notRound(rng, 31, 99));
      return square(notRound(rng, 31, 99), bigSquare);
    }
  }
}

module.exports = { id: "qa-squares", pars: PARS, generate };
