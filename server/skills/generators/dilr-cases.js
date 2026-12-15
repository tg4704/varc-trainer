// dilr-cases: Test a case (new 16 Dec 2026, docs/DILR_CLUE_STUDY.md). The
// move that separates real CAT sets from filling in a grid: single clues
// stall, so you assume one option, follow it, and watch which clue breaks.
//
// Every set here is checked to stall: reading one clue at a time leaves cells
// open (dilr/reason.js), and one case split then finishes it. Two questions,
// both have to be right:
//   1. "Suppose X. Which clue does that break?" X is the wrong option of the
//      split. The right clue is checked by the solver: take it away and X
//      fits every other clue. Taking any wrong option away still leaves X
//      impossible (clues that played no part in the case come first).
//   2. A question about a cell that only the split settles.
//
//   L1  a row of 4                                   par 60s
//   L2  3 people, 3 attributes                       par 75s
//   L3  a row of 5 or 6                              par 90s
//   L4  4 people, a day or floor and 1 attribute     par 120s
//   L5  a circle of 6 facing in, with if-then        par 150s
const S = require("../dilr/seats");
const G = require("../dilr/grid");
const H = require("../dilr/hard");

const PARS = [60, 75, 90, 120, 150];

const ROW = { notAtSeat: 0.3, atEnd: 0.5, notEnd: 0.8, leftOf: 1.4, immLeft: 1.2, adjacent: 1.4, notAdjacent: 1.2, between: 1.4, ifThen: 1.6, eitherOr: 1.4 };
const ORD = { before: 2, next: 1.4, apart: 1.4, notNext: 0.8, ends: 0.8 };
const LEVELS = [
  { W: "seats", shape: "row", n: 4, facing: "front", types: ROW, max: 6, qs: ["seat", "where", "right"] },
  { W: "grid", n: 3, k: 3, types: { not: 1, notTwo: 0.8, link: 1.4, unlink: 1, either: 1, neither: 0.6 }, max: 8, qs: ["whoHas", "whatHas", "linked"] },
  { W: "seats", shape: "row", n: [5, 6], facing: "front", types: ROW, max: 8, qs: ["seat", "where", "right", "between"] },
  { W: "grid", n: 4, k: 2, ordered: true, types: { has: 0.3, not: 0.8, notTwo: 0.6, link: 1, unlink: 0.6, either: 0.8, ...ORD }, max: 8, qs: ["whoHas", "whatHas", "linked"] },
  {
    W: "seats", shape: "circle", n: 6, facing: "centre", max: 7, qs: ["right", "opposite"],
    types: { side: 1.2, opposite: 1, adjacent: 1, notAdjacent: 1, notSide: 0.6, notOpposite: 0.6, ifThen: 1.6, eitherOr: 1.2 },
  },
];
const WORLDS = { seats: S, grid: G };

// the reasoner vars a question is about
function varsOf(W, w, q) {
  if (W === G) return q.kind === "fact" ? [q.f.p * w.k + q.f.a] : [q.p * w.k + q.a, q.p * w.k + q.b];
  const L = S.layout(w);
  return [q.p, q.q].filter((x) => x !== undefined).map(L.pv);
}

function make(level, rng) {
  const L = LEVELS[level - 1];
  const W = WORLDS[L.W];
  for (let attempt = 0; attempt < 40; attempt++) {
    const n = Array.isArray(L.n) ? rng.pick(L.n) : L.n;
    let split = null;
    const check = ({ w, clues, r }) => {
      split = H.splitClues({ W, w, clues, r, assume: W.sayer(w).fact });
      return split && split.decoys.length >= 2;
    };
    const puzzle = H.makePuzzle({ W, cfg: { ...L, n }, types: L.types, maxClues: L.max, rng, want: { splits: [1, level >= 3 ? 2 : 1], fixed: level >= 4 ? 1 : 0 }, attempts: 20, check });
    if (!puzzle) continue;
    const { w, sol, clues, r } = puzzle;

    // question 2: something only the split settles
    let q2 = null;
    for (let t = 0; t < 40 && !q2; t++) {
      const q = W.QUESTIONS[rng.pick(L.qs)](w, sol, rng);
      if (!q || q.options.length < 3 || W.givenAway(q, clues)) continue;
      if (!varsOf(W, w, q).some((v) => r.stall[v].length > 1)) continue;
      q2 = q;
    }
    if (!q2) continue;
    return { W, w, sol, clues, r, split, q2 };
  }
  throw new Error(`dilr-cases L${level}: no puzzle after 40 tries`);
}

function generate(level, rng) {
  const { W, w, sol, clues, r, split, q2 } = make(level, rng);
  const figure = { kind: "puzzle", setup: W.setup(w), clues: clues.map((c) => W.text(w, c)), board: W.board(w) };
  const k = split.culprit;
  const shown = [k, ...split.decoys.slice(0, 3)].sort((a, b) => a - b);
  const q1 = {
    text: `Single clues stall on this set. Suppose ${split.assume}. Which clue does that break?`,
    options: shown.map((i) => `Clue ${i + 1}`),
    index: shown.indexOf(k),
  };
  const others = shown.filter((i) => i !== k).map((i) => String(i + 1));
  const otherList = others.length > 1 ? `${others.slice(0, -1).join(", ")} or ${others[others.length - 1]}` : others[0];
  const start = W === S && w.shape === "circle" ? S.startNote(w) : "";
  const explanation = [
    `${start}${H.working(W, w, r)} The answer: `,
    { hl: W.describe(w, sol) },
    ` Question 1: clue ${k + 1}. Take it away and the assumption fits every other clue; take away clue ${otherList} and it still fails. Question 2: ${q2.why}.`,
  ];
  return {
    key: `cs${level}:${String(W === S ? sol.pos.join("") : sol.map((row) => row.join("")).join("")).slice(0, 24)}:${k}`,
    format: "multi",
    prompt: { text: "Use the clues to answer both questions.", questions: [q1, q2].map((q) => ({ text: q.text, options: q.options })), figure },
    answer: { indices: [q1.index, q2.index] },
    explanation,
  };
}

// The technique card (techniques.js merges it in). Examples name seeds.
const CARD = {
  intro: "In a real CAT set, the clues you can use one at a time run out early, and some cells still have two or three options. Pick the cell with the fewest, assume one option and follow the clues from there. If a clue breaks, cross that option out. Write the case down rather than holding it in your head.",
  levels: [
    { title: "A row of 4", how: "When two people could each sit at either end, try one way round. Follow the 'next to' and 'somewhere left of' clues until one can't be met.", ex: ["seed:3"] },
    { title: "3 people, 3 things", how: "An either-or clue is a split waiting to happen. Assume the first half and fill in what follows. When two people end up needing the same thing, the case is dead.", ex: ["seed:5"] },
    { title: "A row of 5 or 6", how: "Split on the person with the fewest possible seats, not the first name in the list. Two options beat three.", ex: ["seed:12"] },
    { title: "Days and floors", how: "Comparisons only help once you know who's who. Assume one person's day and the 'earlier than' and 'two days apart' clues start placing everyone else, until one of them can't be met.", ex: ["seed:4"] },
    { title: "A circle with if-then", how: "An if-then clue says nothing until its first half is true. Assume a case where it is, and it becomes a plain clue you can use.", ex: ["seed:6"] },
  ],
};

module.exports = { id: "dilr-cases", pars: PARS, generate, make, card: CARD, contractSeeds: 25, LEVELS };
