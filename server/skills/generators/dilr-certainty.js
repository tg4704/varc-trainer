// dilr-certainty: Cases and certainty (MVP_PLAN.md §5.1). The clues leave
// two to four possibilities on purpose; the student sorts four statements
// into Must be true, Could be true and Cannot be true. All four have to be
// right. It trains CAT's favourite question stems, and the habit of writing
// out both cases and moving on.
//
//   L1  a row of 4, 2 cases                          par 45s
//   L2  a row of 5, 2 or 3 cases                     par 60s
//   L3  3 people, 2 attributes, 2 or 3 cases         par 75s
//   L4  a circle of 6 facing in, 2 to 4 cases        par 90s
//   L5  4 people, a day or floor and 1 attribute,    par 120s
//       with "either… or" and comparisons, 2 to 4 cases
const S = require("../dilr/seats");
const G = require("../dilr/grid");
const { weightedOrder, build, solve } = require("../dilr/build");

const PARS = [45, 60, 75, 90, 120];
const BUCKETS = ["Must be true", "Could be true", "Cannot be true"];

const ROW = { atSeat: 0.4, notAtSeat: 0.3, atEnd: 1, notEnd: 0.8, leftOf: 1.2, immLeft: 2, adjacent: 2, notAdjacent: 1, between: 1.6 };
const ROW_SAY = { atSeat: 1, atEnd: 1, leftOf: 1, immLeft: 1, adjacent: 1, between: 1 };
const LEVELS = [
  { world: "seats", shape: "row", n: 4, facing: "front", types: ROW, say: ROW_SAY, hi: 2, max: 4 },
  { world: "seats", shape: "row", n: 5, facing: "front", types: ROW, say: ROW_SAY, hi: 3, max: 5 },
  { world: "grid", n: 3, k: 2, types: { not: 1, link: 1.4, unlink: 1 }, say: { has: 1, link: 1 }, hi: 3, max: 4 },
  { world: "seats", shape: "circle", n: 6, facing: "centre", types: { side: 2, opposite: 1.4, adjacent: 1.2, notAdjacent: 1 }, say: { side: 1, opposite: 1, adjacent: 1 }, hi: 4, max: 5 },
  {
    world: "grid", n: 4, k: 2, ordered: true, hi: 4, max: 6,
    types: { not: 0.6, notTwo: 0.6, link: 1, unlink: 0.6, either: 1.4, neither: 0.8, before: 1.6, next: 1.2, apart: 1.2, notNext: 0.6 },
    say: { has: 1, link: 1, before: 1, next: 1 },
  },
];

const WORLDS = { seats: S, grid: G };

function make(level, rng) {
  const L = LEVELS[level - 1];
  const W = WORLDS[L.world];
  for (let attempt = 0; attempt < 60; attempt++) {
    const w = W.makeWorld({ ...L, S: L.n }, rng);
    const sol = W.randomSolution(w, rng);
    const cands = weightedOrder(W.candidates(w, sol, L.types, rng), L.types, rng);
    const problemFor = (clues) => W.problem(w, clues);
    const res = build({ cands, problemFor, lo: 2, hi: L.hi, maxClues: L.max, rng });
    if (!res) continue;
    const cases = solve(problemFor(res.clues), { cap: L.hi + 1, keep: L.hi }).solutions.map((a) => W.decode(w, a));

    // statements: sorted by how they fare across the cases
    const said = new Set(res.clues.map((c) => W.text(w, c)));
    const sorted = [[], [], []];
    for (const c of rng.shuffle(W.candidates(w, null, L.say, rng))) {
      const text = W.text(w, c);
      if (said.has(text)) continue;
      const yes = cases.filter((s) => W.holds(w, s, c)).length;
      const b = yes === cases.length ? 0 : yes === 0 ? 2 : 1;
      sorted[b].push({ c, text, b, yes: cases.map((s) => W.holds(w, s, c)) });
    }
    // one of each, plus one more from whichever has the most to offer
    if (sorted.some((x) => !x.length)) continue;
    const picks = [sorted[0][0], sorted[1][0], sorted[2][0]];
    const extra = rng.pick([0, 1, 1, 2]);
    if (!sorted[extra][1]) continue;
    picks.push(sorted[extra][1]);
    if (new Set(picks.map((x) => x.text)).size < 4) continue;
    return { w, W, cases, clues: rng.shuffle(res.clues), statements: rng.shuffle(picks) };
  }
  throw new Error(`dilr-certainty L${level}: no puzzle after 60 tries`);
}

const NUMW = ["", "one", "two", "three", "four"];

function generate(level, rng) {
  const { w, W, cases, clues, statements } = make(level, rng);
  const figure = { kind: "puzzle", setup: W.setup(w), clues: clues.map((c) => W.text(w, c)), board: W.board(w) };
  const noun = W === S ? "arrangements" : "grids";
  // one case to a line (the client keeps line breaks inside the highlight)
  const caseLines = cases.map((s, i) => `Case ${i + 1}: ${W.describe(w, s)}`).join("\n");
  const verdict = (st, i) => {
    const inCases = st.yes.map((y, k) => (y ? k + 1 : 0)).filter(Boolean);
    if (st.b === 0) return `Statement ${i + 1} holds in every case, so it must be true.`;
    if (st.b === 2) return `Statement ${i + 1} holds in no case, so it cannot be true.`;
    const where = inCases.length === 1 ? `case ${inCases[0]}` : `cases ${inCases.slice(0, -1).join(", ")} and ${inCases[inCases.length - 1]}`;
    return `Statement ${i + 1} holds in ${where} but not every case, so it could be true.`;
  };
  const explanation = [
    `The clues leave ${NUMW[cases.length]} ${noun}. Write them all out: `,
    { hl: caseLines },
    ` ${statements.map(verdict).join(" ")}`,
  ];
  const key = `ce${level}:${statements.map((s) => s.text.slice(0, 6)).join("")}`.slice(0, 40);
  return {
    key,
    format: "buckets",
    prompt: {
      text: "The clues allow more than one possibility. For each statement, is it a must, a could, or a cannot?",
      statements: statements.map((s) => s.text.replace(/\.$/, "")),
      buckets: BUCKETS,
      figure,
    },
    answer: { buckets: statements.map((s) => s.b) },
    explanation,
  };
}

// The technique card (techniques.js merges it in). Examples name seeds.
const CARD = {
  intro: "Some sets leave more than one arrangement. Don't hunt for a single answer: write out every case the clues allow, then check each statement against all of them.",
  levels: [
    { title: "A row of 4, two cases", how: "True in every case means it must be true. True in no case means it cannot be. True in some cases means it could be.", ex: ["seed:13"] },
    { title: "A row of 5", how: "The same three tests. A statement can sound like a clue and still hold in only one case, so check every case.", ex: ["seed:14"] },
    { title: "A small grid", how: "Fill the grid as far as the clues go. Where two rows could swap, write both versions side by side and test each statement on both.", ex: ["seed:7"] },
    { title: "A circle of 6", how: "Seat one person, then list every way the rest can sit. A clue read from the other person's side, like 'Eshan is Divya's neighbour on the left', is still a must.", ex: ["seed:35"] },
    { title: "Days, floors and either-or", how: "Split on the either-or clue first, one case for each side. Then place people by the 'earlier than' and 'days apart' clues. Most cases die quickly, and the ones left are your list.", ex: ["seed:40"] },
  ],
};

module.exports = { id: "dilr-certainty", pars: PARS, generate, card: CARD, contractSeeds: 25, LEVELS };
