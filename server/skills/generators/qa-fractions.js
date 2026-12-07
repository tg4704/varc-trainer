// qa-fractions: Fractions ↔ percentages (MVP_PLAN.md §4.1). Rapid fire.
//
//   L1  1/2 to 1/10 as a %                                    par 3s
//   L2  1/11 to 1/20 as a %                                   par 4s
//   L3  multiples: 3/7, 5/8, 7/9, 5/11, 7/12, 11/16 as a %    par 6s
//   L4  reverse: 37.5% = 3/? (type the bottom number)         par 5s
//   L5  apply: x is 14.29% of y; 0.1176 ≈ 2/?; 25% more →
//       how much less                                         par 8s
//
// The spec has L4–L5 as multiple choice, but the whole skill is rapid fire
// and rapid rounds are typed or yes/no only, so L4–L5 ask for the bottom
// number of the fraction instead of offering four fractions to pick from.
// Percent answers take ±0.05, so 14.29 and 14.3 both count for 1/7.

const PARS = [3, 4, 6, 5, 8];
const TOL = 0.05;

const r2 = (x) => Math.round(x * 100) / 100;
const pc = (x) => `${r2(x)}%`; // 14.29%, 12.5%, 50%
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
// true when 100·a/b has at most two decimal places
const exact = (a, b) => Number.isInteger((10000 * a) / b);

// How to get each unit fraction fast: [lead, highlighted working].
const UNIT = {
  2: ["Half of 100: ", "1/2 = 50%"],
  3: ["A third of 100 is 33.333…, so ", "1/3 = 33.33%"],
  4: ["Half of 1/2: ", "1/4 = 50 ÷ 2 = 25%"],
  5: ["100 ÷ 5 = 20, so ", "1/5 = 20%"],
  6: ["Half of 1/3: ", "1/6 = 33.33 ÷ 2 ≈ 16.67%"],
  7: ["Worth learning: 1/7 = 0.142857, repeating, so ", "1/7 = 14.29%"],
  8: ["Half of 1/4: ", "1/8 = 25 ÷ 2 = 12.5%"],
  9: ["Ninths repeat: 1/9 = 0.1111…, so ", "1/9 = 11.11%"],
  10: ["100 ÷ 10 = 10, so ", "1/10 = 10%"],
  11: ["Elevenths repeat 09: 1/11 = 0.0909…, so ", "1/11 = 9.09%"],
  12: ["Half of 1/6: ", "1/12 = 16.67 ÷ 2 ≈ 8.33%"],
  13: ["13 × 77 = 1001, so 1/13 is just under 77/1000 = 7.7%: ", "1/13 = 7.69%"],
  14: ["Half of 1/7: ", "1/14 = 14.29 ÷ 2 ≈ 7.14%"],
  15: ["A third of 1/5: ", "1/15 = 20 ÷ 3 ≈ 6.67%"],
  16: ["Half of 1/8: ", "1/16 = 12.5 ÷ 2 = 6.25%"],
  17: ["17 × 6 = 102, so 1/17 is a little under 6%: ", "1/17 = 5.88%"],
  18: ["Half of 1/9: ", "1/18 = 11.11 ÷ 2 ≈ 5.56%"],
  19: ["19 × 5 = 95 and 19 × 0.26 ≈ 5, so 19 × 5.26 ≈ 100: ", "1/19 = 5.26%"],
  20: ["100 ÷ 20 = 5, so ", "1/20 = 5%"],
};
const unitExplain = (b) => [UNIT[b][0], { hl: UNIT[b][1] }];

// 1/b as a % with enough digits that a × it still rounds right
const UNIT_VAL = { 3: "33.333", 6: "16.667", 7: "14.2857", 8: "12.5", 9: "11.111", 11: "9.0909", 12: "8.333", 16: "6.25" };

function multipleExplain(a, b) {
  const v = pc((100 * a) / b);
  if (b === 9) return [`Ninths repeat the top digit: ${a}/9 = 0.${String(a).repeat(4)}…, so `, { hl: `${a}/9 = ${v}` }];
  if (b === 11) {
    const pair = String(9 * a).padStart(2, "0");
    return [
      `For elevenths, the repeating pair is 9 times the top: 9 × ${a} = ${9 * a}, so ${a}/11 = 0.${pair}${pair}…, and `,
      { hl: `${a}/11 = ${v}` },
    ];
  }
  if (b === 6) return ["It's 1 − 1/6: ", { hl: "5/6 = 100 − 16.67 = 83.33%" }];
  return [`1/${b} = ${UNIT_VAL[b]}%, so `, { hl: `${a}/${b} = ${a} × ${UNIT_VAL[b]} ${exact(a, b) ? "=" : "≈"} ${v}` }];
}

const toPercent = (a, b, explanation) => ({
  key: `fp:${a}:${b}`,
  format: "tita-number",
  prompt: { text: `${a}/${b}`, suffix: "%" },
  answer: { value: (100 * a) / b, tol: TOL },
  explanation,
});

const coprimeTops = (b) => {
  const out = [];
  for (let a = 2; a < b; a++) if (gcd(a, b) === 1) out.push(a);
  return out;
};

// L3 bottoms, the common ones twice as likely as 3 and 6 (only 2/3 and 5/6)
const L3_BOTTOMS = [7, 7, 8, 8, 9, 9, 11, 11, 12, 12, 16, 16, 3, 6];
const L4_UNITS = [3, 6, 7, 8, 9, 11, 12, 13, 14, 15, 16, 17, 18, 19];

function pickMultiple(rng) {
  const b = rng.pick(L3_BOTTOMS);
  return [rng.pick(coprimeTops(b)), b];
}

// L4: 37.5% = 3/? → 8
function reverse(rng) {
  const [a, b] = rng.chance(0.4) ? [1, rng.pick(L4_UNITS)] : pickMultiple(rng);
  const p = pc((100 * a) / b);
  let explanation;
  if (a === 1) {
    explanation = unitExplain(b);
  } else {
    explanation = [
      `Divide by the top: ${r2((100 * a) / b)} ÷ ${a} ${exact(1, b) ? "=" : "≈"} ${r2(100 / b)}, and ${pc(100 / b)} is 1/${b}. So `,
      { hl: `${p} = ${a}/${b}` },
    ];
  }
  return {
    key: `fr:${r2((100 * a) / b)}:${a}`,
    format: "tita-number",
    prompt: { text: `${p} = ${a}/?`, sentence: true },
    answer: { value: b },
    explanation,
  };
}

// L5, three kinds of use
const L5_UNITS = [3, 6, 7, 8, 9, 11, 12, 13, 14, 15, 16, 17, 18, 19];
const L5_DEC_BOTTOMS = [6, 7, 9, 11, 12, 13, 14, 16, 17, 18, 19];

function timesOf(rng) {
  const b = rng.pick(L5_UNITS);
  const p = pc(100 / b);
  return {
    key: `ft:${r2(100 / b)}`,
    format: "tita-number",
    prompt: { text: `x is ${p} of y. y is how many times x?`, sentence: true },
    answer: { value: b },
    explanation: [`${p} is 1/${b}, so x = y ÷ ${b}, and `, { hl: `y = ${b}x` }],
  };
}

function decimalToFraction(rng) {
  let a, b;
  do {
    b = rng.pick(L5_DEC_BOTTOMS);
    a = rng.int(1, 3);
  } while (gcd(a, b) !== 1);
  const dec = (a / b).toFixed(4);
  const unit = (1 / b).toFixed(4);
  const lead =
    a === 1
      ? `${dec} is ${pc(100 / b)}, the value of 1/${b}. So `
      : `Divide by the top: ${dec} ÷ ${a} ≈ ${unit}, which is ${pc(100 / b)}, the value of 1/${b}. So `;
  return {
    key: `fd:${dec}:${a}`,
    format: "tita-number",
    prompt: { text: `${dec} ≈ ${a}/?`, sentence: true },
    answer: { value: b },
    explanation: [lead, { hl: `${dec} ≈ ${a}/${b}` }],
  };
}

// x is 1/b more than y → y is 1/(b + 1) less than x, and the other way round
function moreLess(rng) {
  const b = rng.int(3, 12);
  const more = rng.chance(0.5);
  const p = pc(100 / b);
  const d = more ? b + 1 : b - 1;
  const value = 100 / d;
  const note = exact(1, d) ? "" : "To 2 decimal places: ";
  const text = more
    ? `${note}x is ${p} more than y, so y is less than x by`
    : `${note}x is ${p} less than y, so y is more than x by`;
  const lead = more
    ? `${p} more is 1/${b} more, so x = ${b + 1}/${b} of y. Then y = ${b}/${b + 1} of x, which is 1/${b + 1} less: `
    : `${p} less is 1/${b} less, so x = ${b - 1}/${b} of y. Then y = ${b}/${b - 1} of x, which is 1/${b - 1} more: `;
  return {
    key: `${more ? "fi" : "fe"}:${r2(100 / b)}`,
    format: "tita-number",
    prompt: { text, sentence: true, suffix: "%" },
    answer: { value, tol: TOL },
    explanation: [lead, { hl: `1/${d} = ${pc(value)}` }],
  };
}

function generate(level, rng) {
  switch (level) {
    case 1: {
      const b = rng.int(2, 10);
      return toPercent(1, b, unitExplain(b));
    }
    case 2: {
      const b = rng.int(11, 20);
      return toPercent(1, b, unitExplain(b));
    }
    case 3: {
      const [a, b] = pickMultiple(rng);
      return toPercent(a, b, multipleExplain(a, b));
    }
    case 4:
      return reverse(rng);
    default: {
      const kind = rng.next();
      if (kind < 0.35) return timesOf(rng);
      if (kind < 0.7) return decimalToFraction(rng);
      return moreLess(rng);
    }
  }
}

module.exports = { id: "qa-fractions", pars: PARS, generate };
