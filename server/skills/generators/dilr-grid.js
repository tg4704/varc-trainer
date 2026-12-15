// dilr-grid: Grid deduction (MVP_PLAN.md §5.1), grouping, matching and
// scheduling, the most common CAT set. A puzzle with two questions; both have
// to be right. The tick-and-cross grid beside it is rough work and never
// marked.
//
//   L1  3 people, 2 attributes                                  par 60s
//   L2  3 people, 3 attributes                                  par 90s
//   L3  4 people, a day or floor and 1 attribute, with
//       comparisons ("earlier than", "two days apart")          par 120s
//   L4  4 people, a day or floor and 2 attributes, where
//       single clues stall and one case split is needed;
//       question 2 asks which statement is true                 par 180s
//   L5  the same with if-then and counting clues, one or two
//       splits; question 2 changes a clue and asks again        par 240s
//
// Every puzzle has exactly one solution (build() counts them). Levels 1 to 3
// must be finished by single clues; levels 4 and 5 must NOT be: the
// reasoner (dilr/reason.js) checks that reading one clue at a time leaves
// cells open, and that a case split then finishes it. Clues at those levels
// mostly describe people instead of naming them ("the tea drinker comes in
// the day after the person from Pune"), so no clue fills a cell by itself.
// (docs/DILR_CLUE_STUDY.md, 16 Dec 2026)
const G = require("../dilr/grid");
const { workingOrder, narrate } = require("../dilr/build");
const H = require("../dilr/hard");

const PARS = [60, 90, 120, 180, 240];

const ORD = { before: 2, next: 1.4, apart: 1.4, notNext: 0.8, ends: 0.8 };
const LEVELS = [
  { n: 3, k: 2, types: { has: 0.5, not: 1, link: 1.6, unlink: 0.8 }, max: 5, splits: [0, 0] },
  { n: 3, k: 3, types: { has: 0.4, not: 1, notTwo: 0.8, link: 1.6, unlink: 1 }, max: 7, splits: [0, 0] },
  { n: 4, k: 2, ordered: true, types: { not: 0.8, notTwo: 0.6, link: 1.2, unlink: 0.6, ...ORD }, max: 7, splits: [0, 0] },
  {
    n: 4, k: 3, ordered: true, max: 9, splits: [1, 1], fixed: 1, q2: "whichTrue",
    types: { has: 0.5, not: 0.6, notTwo: 0.4, link: 1, unlink: 0.6, either: 1, neither: 0.6, countBefore: 0.8, ...ORD },
  },
  {
    n: 4, k: 3, ordered: true, max: 9, splits: [1, 2], fixed: 1, q2: "replace", need: ["ifThen", "countBefore", "either"],
    types: { has: 0.4, not: 0.5, notTwo: 0.4, link: 0.8, unlink: 0.5, either: 1, neither: 0.5, ifThen: 1.6, countBefore: 1.2, ...ORD },
  },
];

const SAY = { has: 1, link: 1, before: 1, next: 1, apart: 1 };

// the cells a question reads, as reasoner vars (person × attribute)
const cellsOf = (w, q) => (q.kind === "fact" ? [q.f.p * w.k + q.f.a] : [q.p * w.k + q.a, q.p * w.k + q.b]);

// For "change a clue": a cell that differs between the two answers.
function askChanged(w, rng) {
  return (sol2, sol) => {
    const diff = [];
    for (let p = 0; p < w.n; p++) for (let a = 0; a < w.k; a++) if (sol2[a][p] !== sol[a][p]) diff.push({ p, a });
    if (!diff.length) return null;
    const { p, a } = rng.pick(diff);
    const A = w.attrs[a];
    const v = sol2[a][p];
    const opts = rng.shuffle(A.values.map((_, i) => i));
    const options = opts.map((i) => A.values[i]);
    return { text: A.ask.replace("{P}", w.names[p]), options, index: opts.indexOf(v), why: G.factText(w, { p, a, v }) };
  };
}

function make(level, rng) {
  const L = LEVELS[level - 1];
  for (let attempt = 0; attempt < 30; attempt++) {
    const check = ({ clues }) => !L.need || clues.some((c) => L.need.includes(c.t));
    const puzzle = H.makePuzzle({ W: G, cfg: L, types: L.types, maxClues: L.max, rng, want: L, attempts: 20, check });
    if (!puzzle) continue;
    const { w, sol, clues, r } = puzzle;

    // question 1: about the grid; at the split levels, about a cell single
    // clues leave open, so it can't be answered without the split
    const qs = [];
    const nq = L.q2 ? 1 : 2;
    for (let t = 0; t < 40 && qs.length < nq; t++) {
      const kind = rng.pick(["whoHas", "whatHas", "linked"]);
      const q = G.QUESTIONS[kind](w, sol, rng);
      if (!q || G.givenAway(q, clues) || qs.some((x) => x.text === q.text || x.why === q.why)) continue;
      if (L.splits[0] > 0 && !cellsOf(w, q).some((v) => r.stall[v].length > 1)) continue;
      qs.push(q);
    }
    if (qs.length < nq) continue;
    if (L.q2 === "whichTrue") {
      const q = H.whichTrue({ W: G, w, sol, clues, sayTypes: SAY, rng });
      if (!q) continue;
      qs.push(q);
    }
    if (L.q2 === "replace") {
      const q = H.replaceQuestion({ W: G, w, sol, clues, types: L.types, rng, ask: askChanged(w, rng) });
      if (!q) continue;
      qs.push(q);
    }
    return { w, sol, clues, r, qs };
  }
  throw new Error(`dilr-grid L${level}: no puzzle after 30 tries`);
}

function generate(level, rng) {
  const { w, sol, clues, r, qs } = make(level, rng);
  const figure = { kind: "puzzle", setup: G.setup(w), clues: clues.map((c) => G.text(w, c)), board: G.board(w) };
  const explanation = [
    `${H.working(G, w, r)} The grid that fits every clue: `,
    { hl: G.describe(w, sol) },
    ` Question 1: ${qs[0].why}. Question 2: ${qs[1].why}.`,
  ];
  const key = `gr${level}:${sol.map((row) => row.join("")).join("")}:${clues.length}${qs[1].kind === "replace" ? `r${qs[1].k}` : ""}`;
  return {
    key,
    format: "multi",
    prompt: { text: "Use the clues to answer both questions.", questions: qs.map((q) => ({ text: q.text, options: q.options })), figure },
    answer: { indices: qs.map((q) => q.index) },
    explanation,
  };
}

// The technique card (techniques.js merges it in). Examples name seeds.
const CARD = {
  intro: "Draw a grid with the people down the side and a column for each thing. Fill in what each clue settles on its own, cross out what it rules out, and keep going until nothing more moves. In a real CAT set that point comes early: then pick a cell with two options left, assume one, and follow it until a clue breaks.",
  levels: [
    { title: "3 people, 2 things", how: "Write the definite clues straight into the grid. A clue that links two things, like 'the person from Mumbai drives the blue car', fills in as soon as you know either half.", ex: ["seed:8"] },
    { title: "3 people, 3 things", how: "The same with a third column. When two people are ruled out of something, the third one has it.", ex: ["seed:21"] },
    { title: "Days and floors", how: "Now one column has an order. 'Earlier than' rules out the last day for the first person and the first day for the second. 'Three days apart' with four days means Monday and Thursday, so one of them comes first and the other last.", ex: ["seed:20"] },
    { title: "When single clues stall", how: "Most clues now describe people instead of naming them, so they only help once you know who's who. When nothing more moves, find a cell with two options left. Assume one, follow the clues, and if one breaks, the other option is right.", ex: ["seed:18"] },
    { title: "If-then, counts and changed clues", how: "An if-then clue does nothing until you know its first half, but it also works backwards: when the second half is false, so is the first. For 'suppose clue 3 is changed', keep the other clues' work and redo only what clue 3 decided.", ex: ["seed:7"] },
  ],
};

module.exports = { id: "dilr-grid", pars: PARS, generate, make, card: CARD, contractSeeds: 25, LEVELS };
