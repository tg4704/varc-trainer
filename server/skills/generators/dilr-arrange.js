// dilr-arrange: Arrangements (MVP_PLAN.md §5.1). A seating puzzle with one
// or two questions; both have to be right. The seat board beside it is rough
// work and never marked.
//
//   L1  a row of 4                                   1 question   par 60s
//   L2  a row of 5 or 6                              2 questions  par 90s
//   L3  a row of 7 seats with 2 empty                2 questions  par 120s
//   L4  a circle of 6, all facing the centre         2 questions  par 150s
//   L5  a circle of 8, some facing outward           2 questions  par 180s
//
// Puzzles are made from a seed like every other generated skill: a random
// arrangement, then clues true of it until exactly one arrangement fits,
// then every clue the others make unnecessary is dropped (dilr/build.js).
const S = require("../dilr/seats");
const { weightedOrder, build, workingOrder, narrate } = require("../dilr/build");

const PARS = [60, 90, 120, 150, 180];

const ROW = { atSeat: 0.4, notAtSeat: 0.3, atEnd: 1, notEnd: 0.8, fromEnd: 0.8, leftOf: 1.2, immLeft: 2, adjacent: 2, notAdjacent: 1, between: 1.6 };
const LEVELS = [
  { shape: "row", n: 4, facing: "front", types: ROW, max: 5, nq: 1, qs: ["seat", "right", "between", "where"] },
  { shape: "row", n: [5, 6], facing: "front", types: ROW, max: 7, nq: 2, qs: ["seat", "right", "between", "where"] },
  { shape: "row", n: 5, S: 7, facing: "front", types: { ...ROW, alone: 1.4, between: 1.8 }, max: 8, nq: 2, qs: ["seat", "where", "between", "right"] },
  { shape: "circle", n: 6, facing: "centre", types: { side: 2, opposite: 1.4, adjacent: 1.2, notAdjacent: 1 }, max: 7, nq: 2, qs: ["right", "opposite"] },
  { shape: "circle", n: 8, facing: "mixed", types: { side: 2, opposite: 1.2, adjacent: 0.8, notAdjacent: 0.6, faces: 1.2, sameWay: 0.8 }, max: 10, nq: 2, qs: ["right", "opposite", "facing"] },
];

function make(level, rng) {
  const L = LEVELS[level - 1];
  for (let attempt = 0; attempt < 40; attempt++) {
    const n = Array.isArray(L.n) ? rng.pick(L.n) : L.n;
    const w = S.makeWorld({ ...L, n, S: L.S || n }, rng);
    const sol = S.randomSolution(w, rng);
    const cands = weightedOrder(S.candidates(w, sol, L.types, rng), L.types, rng);
    const problemFor = (clues) => S.problem(w, clues);
    const res = build({ cands, problemFor, maxClues: L.max, rng });
    if (!res) continue;

    const qs = [];
    for (let t = 0; t < 20 && qs.length < L.nq; t++) {
      const kind = L.qs[(qs.length + t) % L.qs.length];
      const q = S.QUESTIONS[kind](w, sol, rng);
      if (!q || q.options.length < 3 || S.givenAway(q, res.clues)) continue;
      if (qs.some((x) => x.kind === q.kind || x.text === q.text)) continue;
      qs.push(q);
    }
    if (qs.length < L.nq) continue;
    // shown in a random order, so the list isn't the order to solve in
    return { w, sol, clues: rng.shuffle(res.clues), qs, problemFor };
  }
  throw new Error(`dilr-arrange L${level}: no puzzle after 40 tries`);
}

function generate(level, rng) {
  const { w, sol, clues, qs, problemFor } = make(level, rng);
  const figure = { kind: "puzzle", setup: S.setup(w), clues: clues.map((c) => S.text(w, c)), board: S.board(w) };
  const why = qs.map((q) => q.why);
  const explanation = [
    `${S.sidesNote(w)}${narrate(workingOrder(clues, problemFor), "arrangements")} `,
    { hl: S.describe(w, sol) },
    why.length === 2 ? ` Question 1: ${why[0]}. Question 2: ${why[1]}.` : ` So ${why[0]}.`,
  ];
  const key = `ar${level}:${sol.pos.join("")}${w.facing === "mixed" ? sol.face.map((f) => (f === "out" ? 1 : 0)).join("") : ""}:${clues.length}`;
  if (qs.length === 1) {
    const q = qs[0];
    return { key, format: "mcq", prompt: { text: q.text, options: q.options, figure }, answer: { index: q.index }, explanation };
  }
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
  intro: "Draw the seats before you read the clues. Place the strongest clue first, then the clues about people you've already placed, and write out both cases when a clue allows two.",
  levels: [
    { title: "A row of 4", how: "Start with a clue that ties two people together. Try it both ways round, and let the next clue knock one out.", ex: ["seed:9"] },
    { title: "A row of 5 or 6", how: "A pair joined by 'immediately' moves as one block. Slide the block along the row and see where the other clues let it sit.", ex: ["seed:27"] },
    { title: "Empty seats", how: "With more seats than people, track the empty seats too. 'One seat between' can be an empty seat. 'One person between' means someone sits there.", ex: ["seed:40"] },
    { title: "A circle of 6", how: "Facing the centre, a person's right is the next seat anticlockwise. A circle has no first seat, so put anyone at the bottom and build round them.", ex: ["seed:30"] },
    { title: "Facing in and out", how: "Mark each person's facing as soon as you know it. For someone facing out, right and left swap: their right is clockwise.", ex: ["seed:14"] },
  ],
};

module.exports = { id: "dilr-arrange", pars: PARS, generate, card: CARD, contractSeeds: 25, LEVELS };
