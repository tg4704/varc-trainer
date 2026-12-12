// dilr-grid: Grid deduction (MVP_PLAN.md §5.1), grouping and assignment,
// the most common CAT set. A puzzle with two questions; both have to be
// right. The tick-and-cross grid beside it is rough work and never marked.
//
//   L1  3 people, 2 attributes, direct clues                    par 60s
//   L2  3 people, 3 attributes                                  par 90s
//   L3  4 people, 2 attributes                                  par 120s
//   L4  4 people, 2 attributes, with "either… or" and "neither"  par 150s
//   L5  4 people, 3 attributes, with "if… then" as well         par 180s
//
// The plan had 4 × 3 at L3 and 5 × 3 at L5. Those need 11 and 15 to 20
// clues, too long to read in a 2 or 3 minute drill, so the sizes step up more
// gently (MVP_PLAN §12, 13 Dec).
//
// Made from a seed: a random grid, clues true of it until exactly one grid
// fits, then every clue the others make unnecessary is dropped
// (dilr/build.js).
const G = require("../dilr/grid");
const { weightedOrder, build, workingOrder, narrate } = require("../dilr/build");

const PARS = [60, 90, 120, 150, 180];

const LEVELS = [
  { n: 3, k: 2, types: { has: 0.5, not: 1, link: 1.6, unlink: 0.8 }, max: 5 },
  { n: 3, k: 3, types: { has: 0.4, not: 1, notTwo: 0.8, link: 1.6, unlink: 1 }, max: 7 },
  { n: 4, k: 2, types: { has: 0.3, not: 1, notTwo: 1, link: 1.6, unlink: 1 }, max: 8 },
  { n: 4, k: 2, types: { has: 0.2, not: 0.8, notTwo: 0.8, link: 1.2, unlink: 0.8, either: 1.8, neither: 1.4 }, max: 8 },
  { n: 4, k: 3, types: { has: 0.2, not: 0.6, notTwo: 0.8, link: 1.2, unlink: 0.8, either: 1.4, neither: 1, ifThen: 2.2 }, max: 12 },
];

function make(level, rng) {
  const L = LEVELS[level - 1];
  for (let attempt = 0; attempt < 40; attempt++) {
    const w = G.makeWorld(L, rng);
    const sol = G.randomSolution(w, rng);
    const cands = weightedOrder(G.candidates(w, sol, L.types, rng), L.types, rng);
    const problemFor = (clues) => G.problem(w, clues);
    const res = build({ cands, problemFor, maxClues: L.max, rng });
    if (!res) continue;
    // the harder levels must use the clue types they're for
    if (level === 4 && !res.clues.some((c) => c.t === "either" || c.t === "neither")) continue;
    if (level === 5 && !res.clues.some((c) => c.t === "ifThen")) continue;

    const qs = [];
    for (let t = 0; t < 30 && qs.length < 2; t++) {
      const kind = rng.pick(["whoHas", "whatHas", "linked"]);
      const q = G.QUESTIONS[kind](w, sol, rng);
      if (!q || G.givenAway(q, res.clues) || qs.some((x) => x.text === q.text || x.why === q.why)) continue;
      qs.push(q);
    }
    if (qs.length < 2) continue;
    return { w, sol, clues: rng.shuffle(res.clues), qs, problemFor };
  }
  throw new Error(`dilr-grid L${level}: no puzzle after 40 tries`);
}

function generate(level, rng) {
  const { w, sol, clues, qs, problemFor } = make(level, rng);
  const figure = { kind: "puzzle", setup: G.setup(w), clues: clues.map((c) => G.text(w, c)), board: G.board(w) };
  const explanation = [
    `${narrate(workingOrder(clues, problemFor), "grids")} The grid that fits every clue: `,
    { hl: G.describe(w, sol) },
    ` Question 1: ${qs[0].why}. Question 2: ${qs[1].why}.`,
  ];
  const key = `gr${level}:${sol.map((r) => r.join("")).join("")}:${clues.length}`;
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
  intro: "Draw a grid with the people down the side and a column for each thing. Write in every definite clue first, cross out what each one rules out, and only then work on the either-or and if-then clues.",
  levels: [
    { title: "3 people, 2 things", how: "Write the definite clues straight into the grid. A clue that links two things, like 'the person from Mumbai drives the blue car', fills in as soon as you know either half.", ex: ["seed:8"] },
    { title: "3 people, 3 things", how: "The same with a third column. When two people are ruled out of something, the third one has it.", ex: ["seed:21"] },
    { title: "4 people, 2 things", how: "With four people a single cross rarely settles anything. Look for a column where three of the four are crossed out.", ex: ["seed:20"] },
    { title: "Either-or and neither", how: "Leave an either-or clue until other clues have filled a cell it mentions. Then test one side: if it breaks another clue, the other side holds.", ex: ["seed:18"] },
    { title: "If-then", how: "An if-then clue says nothing until you know its first half. 'A only if B' means A needs B. Use it backwards too: once B is false, A is false.", ex: ["seed:7"] },
  ],
};

module.exports = { id: "dilr-grid", pars: PARS, generate, card: CARD, contractSeeds: 25, LEVELS };
