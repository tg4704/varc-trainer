// qa-multiply: Multiply fast (MVP_PLAN.md §4.1). Typed answers, then
// estimation as multiple choice.
//
//   L1  × 5, × 25, × 11 on 2–3 digit numbers                  par 5s
//   L2  (a − b)(a + b) pairs: 47 × 53 = 50² − 3²              par 6s
//   L3  near 100: 96 × 93 = (96 − 7)·100 + 4 × 7              par 8s
//   L4  any 2-digit × 2-digit, crosswise                      par 12s
//   L5  estimate a 3-digit × 3-digit product (mcq, options
//       at least 8% apart)                                    par 8s

const PARS = [5, 6, 8, 12, 8];

function notRound(rng, lo, hi) {
  for (;;) {
    const n = rng.int(lo, hi);
    if (n % 10) return n;
  }
}

const commas = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

const tita = (key, text, value, explanation) => ({
  key,
  format: "tita-number",
  prompt: { text },
  answer: { value },
  explanation,
});

// ── L1 ──
const times5 = (n) =>
  tita(`m5:${n}`, `${n} × 5`, n * 5, ["Times 5 is times 10, halved: ", { hl: `${n} × 5 = ${n * 10} ÷ 2 = ${n * 5}` }]);

const times25 = (n) =>
  tita(`m25:${n}`, `${n} × 25`, n * 25, ["Times 25 is times 100, divided by 4: ", { hl: `${n} × 25 = ${n * 100} ÷ 4 = ${n * 25}` }]);

// 678 × 11: 6 | 6 + 7 | 7 + 8 | 8 = 6 | 13 | 15 | 8 = 7458
function times11(n) {
  const d = String(n).split("").map(Number);
  const sums = d.slice(1).map((x, i) => d[i] + x);
  const carry = sums.some((s) => s > 9);
  const work = [d[0], ...d.slice(1).map((x, i) => `${d[i]} + ${x}`), d[d.length - 1]].join(" | ");
  const done = [d[0], ...sums, d[d.length - 1]].join(" | ");
  return tita(`m11:${n}`, `${n} × 11`, n * 11, [
    `Times 11: keep the end digits and put the sums of next-door digits between them${carry ? ", carrying from the right" : ""}: `,
    { hl: `${work} = ${done} = ${n * 11}` },
  ]);
}

// ── L2 ──
function squaresPair(rng) {
  let a, b, x, y;
  do {
    a = 5 * rng.int(4, 19); // 20, 25 … 95
    b = rng.int(1, 9);
    x = a - b;
    y = a + b;
  } while (x % 10 === 0 || y % 10 === 0);
  const [l, r] = rng.chance(0.5) ? [x, y] : [y, x];
  return tita(`dq:${l}:${r}`, `${l} × ${r}`, x * y, [
    `Both are ${b} from ${a}, and (a − b)(a + b) = a² − b²: `,
    { hl: `${l} × ${r} = ${a}² − ${b}² = ${a * a} − ${b * b} = ${x * y}` },
  ]);
}

// ── L3 ──
function near100(rng) {
  let d1, d2;
  do {
    d1 = rng.int(1, 11);
    d2 = rng.int(1, 11);
  } while (d1 === d2 || d1 === 10 || d2 === 10 || d1 * d2 > 99);
  const below = rng.chance(0.7);
  const x = below ? 100 - d1 : 100 + d1;
  const y = below ? 100 - d2 : 100 + d2;
  const tail = String(d1 * d2).padStart(2, "0");
  const explanation = below
    ? [
        `Both are under 100, by ${d1} and ${d2}. Take one shortfall off the other number, then multiply the shortfalls: `,
        { hl: `${x} × ${y} = (${x} − ${d2})·100 + ${d1} × ${d2} = ${(x - d2) * 100} + ${tail} = ${x * y}` },
      ]
    : [
        `Both are over 100, by ${d1} and ${d2}. Add one excess to the other number, then multiply the excesses: `,
        { hl: `${x} × ${y} = (${x} + ${d2})·100 + ${d1} × ${d2} = ${(x + d2) * 100} + ${tail} = ${x * y}` },
      ];
  return tita(`nh:${x}:${y}`, `${x} × ${y}`, x * y, explanation);
}

// ── L4 ── 47 × 36: 4 × 3 | 4 × 6 + 7 × 3 | 7 × 6 = 12 | 45 | 42 = 1692
function crosswise(rng) {
  let x, y;
  do {
    x = notRound(rng, 12, 98);
    y = notRound(rng, 12, 98);
  } while (x === y || x === 11 || y === 11);
  const [a, b] = [Math.floor(x / 10), x % 10];
  const [c, d] = [Math.floor(y / 10), y % 10];
  return tita(`cw:${x}:${y}`, `${x} × ${y}`, x * y, [
    "Crosswise: tens × tens, then the two cross products added, then units × units, carrying from the right: ",
    { hl: `${a} × ${c} | ${a} × ${d} + ${b} × ${c} | ${b} × ${d} = ${a * c} | ${a * d + b * c} | ${b * d} = ${x * y}` },
  ]);
}

// ── L5 ── estimation
// round to 3 significant figures
function sig3(x) {
  const f = 10 ** (Math.floor(Math.log10(x)) - 2);
  return Math.round(x / f) * f;
}
const r1 = (x) => Math.round(x * 10) / 10;
const pctText = (p) => (p < 0 ? `− ${-p}%` : `+ ${p}%`);

function estimate(rng) {
  const a = notRound(rng, 201, 999);
  const b = notRound(rng, 201, 999);
  const right = sig3(a * b);

  // a ladder of four, each step 10% to 18% bigger, with the right one anywhere
  const at = rng.int(0, 3);
  const vals = [right];
  for (let i = at - 1; i >= 0; i--) vals.unshift(sig3(vals[0] / (1 + rng.int(10, 18) / 100)));
  while (vals.length < 4) vals.push(sig3(vals[vals.length - 1] * (1 + rng.int(10, 18) / 100)));
  const options = vals.map(commas);

  // the working: round each to a multiple of 50 and adjust by the percents
  const A = Math.round(a / 50) * 50;
  const B = Math.round(b / 50) * 50;
  const pa = r1(((a - A) / A) * 100);
  const pb = r1(((b - B) / B) * 100);
  const net = r1(pa + pb);
  const guess = sig3(A * B * (1 + net / 100));
  const lead = `Round to easy numbers: ${a} is ${A} ${pctText(pa)} and ${b} is ${B} ${pctText(pb)}. ${commas(A)} × ${commas(B)} = ${commas(A * B)}, `;
  const explanation =
    net === 0
      ? [lead + "and the two changes cancel, so ", { hl: `${a} × ${b} ≈ ${commas(A * B)}` }]
      : [
          lead + `and the changes add up to about ${pctText(net).replace(" ", "")}, so `,
          { hl: `${a} × ${b} ≈ ${commas(A * B)} ${pctText(net)} ≈ ${commas(guess)}` },
        ];
  const landed = net === 0 ? sig3(A * B) : guess;
  if (landed !== right) explanation.push(`. The nearest option is ${commas(right)}.`);

  return {
    key: `es:${a}:${b}`,
    format: "mcq",
    prompt: { text: `Which is closest to ${a} × ${b}?`, options },
    answer: { index: at },
    explanation,
  };
}

function generate(level, rng) {
  switch (level) {
    case 1: {
      const kind = rng.int(0, 2);
      if (kind === 0) return times5(notRound(rng, 12, 999));
      if (kind === 1) return times25(notRound(rng, 12, 399));
      return times11(rng.chance(0.5) ? notRound(rng, 12, 99) : notRound(rng, 101, 999));
    }
    case 2:
      return squaresPair(rng);
    case 3:
      return near100(rng);
    case 4:
      return crosswise(rng);
    default:
      return estimate(rng);
  }
}

module.exports = { id: "qa-multiply", pars: PARS, generate };
