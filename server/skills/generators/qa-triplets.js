// qa-triplets: Pythagorean triplets (MVP_PLAN.md §4.1). Typed answers, and
// yes/no for "right triangle or not?" at L4.
//
//   L1  base triplets from memory: legs → hypotenuse (3-4-5 … 33-56-65)  par 4s
//   L2  multiples: legs → hypotenuse (15-20-25, 10-24-26)            par 5s
//   L3  missing leg from hypotenuse and a leg (41, 9 → 40)            par 6s
//   L4  right triangle or not? (near misses like 6, 8, 11), and
//       word problems: a rectangle's diagonal, a ladder, two boats   par 6s
//   L5  legs 20 and x, hypotenuse x + 8 → x = 21                     par 20s

const PARS = [4, 5, 6, 6, 20];

const BASE = [
  [3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29],
  [9, 40, 41], [12, 35, 37], [11, 60, 61], [28, 45, 53], [33, 56, 65],
];

// every triplet with hypotenuse up to `max`, as { sides, base, k }
function triplets(max, withBase = true) {
  const out = [];
  for (const t of BASE) {
    for (let k = withBase ? 1 : 2; k * t[2] <= max && k <= 10; k++) out.push({ sides: t.map((x) => x * k), base: t, k });
  }
  return out;
}
const UP_TO_100 = triplets(100);
const UP_TO_150 = triplets(150);
const MULTIPLES = triplets(150, false);

const name = (t) => t.join(", ");
const what = ({ sides, base, k }) => (k === 1 ? `${name(sides)} is a base triplet` : `${name(sides)} is ${name(base)} scaled by ${k}`);

// How to remember a base triplet.
function remember([a, b, c]) {
  if (a % 2 && c - b === 1) {
    return [
      `${a}, ${b}, ${c} is a base triplet to know by heart. If it slips, rebuild it: for an odd leg a, the other two sides are (a² − 1)/2 and (a² + 1)/2: `,
      `(${a * a} − 1)/2 = ${b} and (${a * a} + 1)/2 = ${c}`,
    ];
  }
  if (a % 2 === 0 && c - b === 2) {
    const m = a / 2;
    return [
      `${a}, ${b}, ${c} is a base triplet to know by heart. If it slips, rebuild it: for an even leg 2m, the other two sides are m² − 1 and m² + 1. Here m = ${m}: `,
      `${m * m} − 1 = ${b} and ${m * m} + 1 = ${c}`,
    ];
  }
  return [`${a}, ${b}, ${c} is a base triplet to learn by heart. Check it: `, `${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c} = ${c}²`];
}

const tita = (key, text, value, explanation, suffix) => ({
  key,
  format: "tita-number",
  prompt: suffix ? { text, sentence: true, suffix } : { text, sentence: true },
  answer: { value },
  explanation,
});

// L1, L2: legs → hypotenuse
function hypotenuse(t, rng) {
  const [a, b, c] = t.sides;
  const [x, y] = rng.chance(0.5) ? [a, b] : [b, a];
  let explanation;
  if (t.k === 1) {
    const [lead, hl] = remember(t.base);
    explanation = [lead, { hl }];
  } else {
    const [a0, b0, c0] = t.base;
    const [x0, y0] = x === a ? [a0, b0] : [b0, a0];
    explanation = [
      `${x} = ${t.k} × ${x0} and ${y} = ${t.k} × ${y0}, so it's ${name(t.base)} scaled by ${t.k}: `,
      { hl: `the hypotenuse is ${t.k} × ${c0} = ${c}` },
    ];
  }
  return tita(`th:${x}:${y}`, `Legs ${x} and ${y}. Hypotenuse?`, c, explanation);
}

// L3: hypotenuse and one leg → the other leg
function missingLeg(t, rng) {
  const [a, b, c] = t.sides;
  const [g, x] = rng.chance(0.5) ? [a, b] : [b, a];
  const explanation =
    t.k === 1
      ? [
          `${name(t.sides)} is a base triplet. Check with a difference of squares: `,
          { hl: `${c}² − ${g}² = (${c} − ${g})(${c} + ${g}) = ${c - g} × ${c + g} = ${x * x} = ${x}²` },
        ]
      : [
          `${c} and ${g} are ${t.k} × ${t.base[2]} and ${t.k} × ${g / t.k}, so it's ${name(t.base)} scaled by ${t.k}: `,
          { hl: `the other leg is ${t.k} × ${x / t.k} = ${x}` },
        ];
  return tita(`tl:${c}:${g}`, `Hypotenuse ${c}, one leg ${g}. Other leg?`, x, explanation);
}

const isSquare = (n) => Number.isInteger(Math.sqrt(n));

// L4, yes/no: three sides, shortest first
function rightOrNot(rng) {
  const t = rng.pick(UP_TO_100);
  let sides = t.sides;
  if (rng.chance(0.5)) {
    // a near miss: nudge one side by 1 or 2
    for (;;) {
      const i = rng.int(0, 2);
      const d = rng.pick([-2, -1, 1, 2]);
      const s = t.sides.map((x, j) => (j === i ? x + d : x)).sort((p, q) => p - q);
      if (s[0] > 0 && s[0] + s[1] > s[2] && s[0] ** 2 + s[1] ** 2 !== s[2] ** 2 && new Set(s).size === 3) {
        sides = s;
        break;
      }
    }
  }
  const [a, b, c] = sides;
  const sum = a * a + b * b;
  const right = sum === c * c;
  let explanation;
  if (right) {
    explanation = [`${what(t)}: `, { hl: `${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c} = ${c}²` }];
  } else if (isSquare(sum)) {
    explanation = [`${a} and ${b} go with ${Math.sqrt(sum)}, not ${c}: `, { hl: `${a}² + ${b}² = ${sum} = ${Math.sqrt(sum)}², but ${c}² = ${c * c}` }];
  } else {
    explanation = ["Check the two shorter sides against the longest: ", { hl: `${a}² + ${b}² = ${a * a} + ${b * b} = ${sum}, but ${c}² = ${c * c}` }];
  }
  return {
    key: `tr:${a}:${b}:${c}`,
    format: "yes-no",
    prompt: { text: `${a}, ${b}, ${c}`, yes: "Right-angled", no: "Not right-angled" },
    answer: { yes: right },
    explanation,
  };
}

// L4, typed: the same idea in words
function wordProblem(rng) {
  const t = rng.pick(UP_TO_100);
  const [a, b, c] = t.sides;
  const kind = rng.int(0, 2);
  if (kind === 0) {
    return tita(`tgr:${a}:${b}`, `A rectangle is ${a} by ${b}. How long is its diagonal?`, c, [
      `The diagonal makes a right triangle with two sides, and ${what(t)}: `,
      { hl: `√(${a}² + ${b}²) = √${c * c} = ${c}` },
    ]);
  }
  if (kind === 1) {
    const [g, x] = rng.chance(0.5) ? [a, b] : [b, a];
    return tita(
      `tgl:${c}:${g}`,
      `A ${c} m ladder leans on a wall with its foot ${g} m from the wall. How high up the wall does it reach?`,
      x,
      [`The ladder is the hypotenuse, and ${what(t)}: `, { hl: `√(${c}² − ${g}²) = √${x * x} = ${x}` }],
      "m"
    );
  }
  return tita(
    `tgs:${a}:${b}`,
    `Two boats leave a harbour, one going ${a} km north and the other ${b} km east. How far apart are they then?`,
    c,
    [`North and east are at right angles, and ${what(t)}: `, { hl: `√(${a}² + ${b}²) = √${c * c} = ${c}` }],
    "km"
  );
}

// L5: legs g and x, hypotenuse x + d → (x + d)² − x² = 2dx + d² = g²
function algebra(rng) {
  const t = rng.pick(UP_TO_150);
  const [a, b, c] = t.sides;
  const [g, x] = rng.chance(0.5) ? [a, b] : [b, a];
  const d = c - x;
  return tita(`tx:${g}:${d}`, `A right triangle has legs ${g} and x, and hypotenuse x + ${d}. What is x?`, x, [
    `The hypotenuse squared minus x² is ${g}², and (x + ${d})² − x² = ${2 * d}x + ${d * d}. So `,
    { hl: `${2 * d}x + ${d * d} = ${g * g}, and x = ${g * g - d * d} ÷ ${2 * d} = ${x}` },
    `. The sides are ${name(t.sides)}.`,
  ]);
}

function generate(level, rng) {
  switch (level) {
    case 1: {
      const t = rng.pick(BASE);
      return hypotenuse({ sides: t, base: t, k: 1 }, rng);
    }
    case 2:
      return hypotenuse(rng.pick(MULTIPLES), rng);
    case 3: {
      const t = rng.pick(BASE);
      return missingLeg(rng.chance(0.6) ? { sides: t, base: t, k: 1 } : rng.pick(MULTIPLES), rng);
    }
    case 4:
      return rng.chance(0.65) ? rightOrNot(rng) : wordProblem(rng);
    default:
      return algebra(rng);
  }
}

module.exports = { id: "qa-triplets", pars: PARS, generate };
