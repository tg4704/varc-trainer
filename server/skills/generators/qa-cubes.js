// qa-cubes: Cubes & cube roots (MVP_PLAN.md §4.1). Rapid fire, typed answers.
// Each item names the trick that gets it fast and shows the working.
//
//   L1  n³ for 2–10                                     par 4s
//   L2  n³ for 11 to 15, from memory                    par 5s
//   L3  n³ for 16 to 20, from memory                    par 6s
//   L4  ∛ of perfect cubes up to 8000 (roots 2–19)      par 8s
//   L5  ∛ of 4 to 6 digit perfect cubes (roots 21–99)   par 12s
//
// Cube roots use the unit-digit map (a cube ending in 3 has a root ending in
// 7) and then bracket what's left after dropping the last three digits.

const PARS = [4, 5, 6, 8, 12];

const cb = (n) => `${n}³`;

function small(n) {
  if (n === 10) return ["Write three zeros after the 1: ", { hl: "10³ = 1000" }];
  return ["Square it, then multiply once more: ", { hl: `${cb(n)} = ${n * n} × ${n} = ${n ** 3}` }];
}

// 11 to 20: recall (Dec 2026, after review: expanding (10 + x)³ or (20 − x)³
// took longer than the 5 and 6 second pars). The working says to learn them,
// and shows how to rebuild one: its square times ten, plus its square times
// the units digit. 16 and 20 have shortcuts of their own.
function byHeart(n) {
  if (n === 20) return ["2³ = 8, then write three zeros: ", { hl: "20³ = 8000" }];
  if (n === 16) return ["16 is 2⁴, so ", { hl: "16³ = 2¹² = 4 × 1024 = 4096" }];
  const u = n - 10;
  const sq = n * n;
  return [
    `Learn the cubes up to 20 by heart, so this is recall. If one slips, take its square, ${sq}, times ${n}: that's ${sq} × 10 plus ${sq} × ${u}. `,
    { hl: `${cb(n)} = ${sq * 10} + ${sq * u} = ${n ** 3}` },
  ];
}

// Every digit's cube ends in a different digit, so the last digit of a cube
// gives the last digit of its root: 0→0, 1→1, 2→8, 3→7, 4→4, 5→5, 6→6, 7→3, 8→2, 9→9.
const ROOT_END = { 0: 0, 1: 1, 2: 8, 3: 7, 4: 4, 5: 5, 6: 6, 7: 3, 8: 2, 9: 9 };

function root(N, r) {
  const u = N % 10;
  const e = ROOT_END[u];
  if (N < 1000) {
    return [
      `It's under 1000, so the root is one digit, and ${e} is the only digit whose cube ends in ${u}: `,
      { hl: `${cb(e)} = ${e ** 3}, so ∛${N} = ${r}` },
    ];
  }
  const head = Math.floor(N / 1000);
  let t = 1;
  while ((t + 1) ** 3 <= head) t++;
  return [
    `It ends in ${u}, so the root ends in ${e} (${cb(e)} = ${e ** 3}). Drop the last three digits to get ${head}. `,
    { hl: `${head} is between ${cb(t)} = ${t ** 3} and ${cb(t + 1)} = ${(t + 1) ** 3}, so ∛${N} = ${r}` },
  ];
}

const cube = (n, explain) => ({
  key: `cu:${n}`,
  format: "tita-number",
  prompt: { text: cb(n) },
  answer: { value: n ** 3 },
  explanation: explain(n),
});

const rootItem = (r) => ({
  key: `cr:${r ** 3}`,
  format: "tita-number",
  prompt: { text: `∛${r ** 3}` },
  answer: { value: r },
  explanation: root(r ** 3, r),
});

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
      return cube(rng.int(2, 10), small);
    case 2:
      return cube(rng.int(11, 15), byHeart);
    case 3:
      return cube(rng.int(16, 20), byHeart);
    case 4:
      return rootItem(rng.chance(0.7) ? rng.int(11, 19) : rng.int(2, 9));
    default:
      return rootItem(notRound(rng, 21, 99));
  }
}

module.exports = { id: "qa-cubes", pars: PARS, generate };
