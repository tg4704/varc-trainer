// dilr-arrange: Arrangements (MVP_PLAN.md §5.1). A seating puzzle with one
// or two questions; both have to be right. The seat board beside it is rough
// work and never marked.
//
//   L1  a row of 4                                    1 question   par 60s
//   L2  a row of 5 or 6                               2 questions  par 90s
//   L3  a row of 7 seats with 2 empty                 2 questions  par 120s
//   L4  a circle of 6 facing the centre, with if-then
//       and either-or clues; single clues stall and
//       one case split is needed. Question 2: which
//       statement is true                             2 questions  par 180s
//   L5  a circle of 8, some facing outward, with
//       if-then clues; one or two splits. Question 2
//       changes a clue and asks again                 2 questions  par 240s
//
// Every puzzle has exactly one solution (build() counts them). Levels 1 to 3
// must be finished by single clues; levels 4 and 5 must not be: the reasoner
// (dilr/reason.js) checks that reading one clue at a time leaves seats open
// and that a case split finishes the job (docs/DILR_CLUE_STUDY.md).
const S = require("../dilr/seats");
const H = require("../dilr/hard");

const PARS = [60, 90, 120, 180, 240];

const ROW = { atSeat: 0.4, notAtSeat: 0.3, atEnd: 1, notEnd: 0.8, fromEnd: 0.8, leftOf: 1.2, immLeft: 2, adjacent: 2, notAdjacent: 1, between: 1.6 };
const LEVELS = [
  { shape: "row", n: 4, facing: "front", types: ROW, max: 5, nq: 1, qs: ["seat", "right", "between", "where"], splits: [0, 0] },
  { shape: "row", n: [5, 6], facing: "front", types: ROW, max: 7, nq: 2, qs: ["seat", "right", "between", "where"], splits: [0, 0] },
  { shape: "row", n: 5, S: 7, facing: "front", types: { ...ROW, atSeat: 0.1, alone: 1.4, between: 1.8 }, max: 8, nq: 2, qs: ["seat", "where", "between", "right"], splits: [0, 0] },
  {
    shape: "circle", n: 6, facing: "centre", max: 7, nq: 1, qs: ["right", "opposite"], splits: [1, 1], fixed: 1, q2: "whichTrue", need: ["ifThen", "eitherOr"],
    types: { side: 1.2, opposite: 1, adjacent: 1, notAdjacent: 1, notSide: 0.6, notOpposite: 0.6, ifThen: 1.6, eitherOr: 1.2 },
    say: { side: 1, opposite: 1, adjacent: 1 },
  },
  {
    shape: "circle", n: 8, facing: "mixed", max: 10, cap: 40, nq: 1, qs: ["right", "opposite", "facing"], splits: [1, 2], fixed: 1, q2: "replace", need: ["ifThen", "eitherOr"],
    types: { side: 2, opposite: 1.2, adjacent: 0.8, notAdjacent: 0.6, faces: 1, sameWay: 0.8, ifThen: 1.4, eitherOr: 0.8 },
  },
];

// the seat (and facing) vars a question is about
function varsOf(w, q) {
  const L = S.layout(w);
  const ps = [q.p, q.q].filter((x) => x !== undefined);
  return q.kind === "facing" ? [L.fv(q.p)] : ps.map(L.pv);
}

// For "change a clue": who sits next to or opposite someone, where the two
// arrangements differ.
function askChanged(w, rng) {
  return (sol2, sol) => {
    const tries = [];
    for (let q = 0; q < w.n; q++) {
      for (const dir of [1, -1]) {
        const at = (s) => s.pos.indexOf(S.rightOf(w, s.pos[q], s.face[q], dir));
        if (at(sol2) >= 0 && at(sol2) !== at(sol)) tries.push({ q, dir, p: at(sol2) });
      }
    }
    if (!tries.length) return null;
    const { q, dir, p } = rng.pick(tries);
    const side = dir > 0 ? "right" : "left";
    const others = rng.shuffle(w.names.filter((_, i) => i !== q && i !== p)).slice(0, 3);
    const options = rng.shuffle([w.names[p], ...others]);
    return {
      text: `Who sits immediately to the ${side} of ${w.names[q]}?`,
      options,
      index: options.indexOf(w.names[p]),
      why: `${w.names[p]} sits immediately to the ${side} of ${w.names[q]}`,
    };
  };
}

function make(level, rng) {
  const L = LEVELS[level - 1];
  for (let attempt = 0; attempt < 30; attempt++) {
    const n = Array.isArray(L.n) ? rng.pick(L.n) : L.n;
    const check = ({ clues }) => !L.need || clues.some((c) => L.need.includes(c.t));
    const puzzle = H.makePuzzle({ W: S, cfg: { ...L, n }, types: L.types, maxClues: L.max, rng, want: L, attempts: 20, check, buildCap: L.cap });
    if (!puzzle) continue;
    const { w, sol, clues, r } = puzzle;

    const qs = [];
    for (let t = 0; t < 30 && qs.length < L.nq; t++) {
      const kind = L.qs[(qs.length + t) % L.qs.length];
      const q = S.QUESTIONS[kind](w, sol, rng);
      if (!q || q.options.length < 3 || S.givenAway(q, clues)) continue;
      if (qs.some((x) => x.kind === q.kind || x.text === q.text)) continue;
      // at the split levels, ask about a seat single clues leave open
      if (L.splits[0] > 0 && !varsOf(w, q).some((v) => r.stall[v].length > 1)) continue;
      qs.push(q);
    }
    if (qs.length < L.nq) continue;
    if (L.q2 === "whichTrue") {
      const q = H.whichTrue({ W: S, w, sol, clues, sayTypes: L.say, rng });
      if (!q) continue;
      qs.push(q);
    }
    if (L.q2 === "replace") {
      const q = H.replaceQuestion({ W: S, w, sol, clues, types: L.types, rng, ask: askChanged(w, rng) });
      if (!q) continue;
      qs.push(q);
    }
    return { w, sol, clues, r, qs };
  }
  throw new Error(`dilr-arrange L${level}: no puzzle after 30 tries`);
}

function generate(level, rng) {
  const { w, sol, clues, r, qs } = make(level, rng);
  const figure = { kind: "puzzle", setup: S.setup(w), clues: clues.map((c) => S.text(w, c)), board: S.board(w) };
  const why = qs.map((q) => q.why);
  const start = w.shape === "circle" ? S.startNote(w) : "";
  const explanation = [
    `${start}${H.working(S, w, r)} `,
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
  intro: "Draw the seats before you read the clues. Place the strongest clue first, then the clues about people you've already placed. When nothing more fits for certain, write out both cases for the most constrained person and see which one breaks a clue.",
  levels: [
    { title: "A row of 4", how: "Start with a clue that ties two people together. Try it both ways round, and let the next clue knock one out.", ex: ["seed:9"] },
    { title: "A row of 5 or 6", how: "A pair joined by 'immediately' moves as one block. Slide the block along the row and see where the other clues let it sit.", ex: ["seed:27"] },
    { title: "Empty seats", how: "With more seats than people, track the empty seats too. 'One seat between' can be an empty seat. 'One person between' means someone sits there.", ex: ["seed:40"] },
    { title: "A circle of 6, with if-then", how: "Facing the centre, a person's right is the next seat anticlockwise. An either-or clue gives you two cases. Once the plain clues run out, try one side and see if it breaks another clue.", ex: ["seed:30"] },
    { title: "Facing in and out, and changed clues", how: "Mark each person's facing as soon as you know it: for someone facing out, right and left swap. When a question changes one clue, keep what the other clues settled and redo only that part.", ex: ["seed:14"] },
  ],
};

module.exports = { id: "dilr-arrange", pars: PARS, generate, make, card: CARD, contractSeeds: 25, LEVELS };
