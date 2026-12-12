// dilr-anchor: Find the anchor (MVP_PLAN.md §5.1). A seating set with five
// to seven clues: which one do you start with? The right answer is the clue
// that on its own leaves the fewest arrangements, counted by the solver, and
// a puzzle is only kept when that clue leaves at most half as many as any
// other.
//
//   L1  a row of 4, 5 clues                          par 30s
//   L2  a row of 5, 5 or 6 clues                     par 35s
//   L3  a row of 6, 6 clues                          par 40s
//   L4  a circle of 6 facing the centre, 6 clues     par 45s
//   L5  a circle of 8 facing the centre, 7 clues     par 45s
const S = require("../dilr/seats");
const { weightedOrder, build, count } = require("../dilr/build");

const PARS = [30, 35, 40, 45, 45];

const ROW = { atSeat: 0.5, notAtSeat: 0.6, atEnd: 1, notEnd: 1, fromEnd: 0.8, leftOf: 1.4, immLeft: 1.4, adjacent: 1.4, notAdjacent: 1.2, between: 1.4 };
const CIRCLE = { side: 1.6, opposite: 1.2, adjacent: 1.4, notAdjacent: 1.2, notSide: 1, notOpposite: 1 };
const LEVELS = [
  { shape: "row", n: 4, facing: "front", types: ROW, clues: [5, 5] },
  { shape: "row", n: 5, facing: "front", types: ROW, clues: [5, 6] },
  { shape: "row", n: 6, facing: "front", types: ROW, clues: [6, 6] },
  { shape: "circle", n: 6, facing: "centre", types: CIRCLE, clues: [6, 6] },
  { shape: "circle", n: 8, facing: "centre", types: CIRCLE, clues: [7, 7] },
];

// Why the winner cuts so much, by its type.
const WHY = {
  atSeat: "A clue that puts someone in a fixed seat cuts the most.",
  atEnd: "An end seat leaves only two places for that person.",
  fromEnd: "A clue that counts from an end fixes a seat, or nearly.",
  immLeft: "A pair that must sit side by side, in a set order, leaves few places for both.",
  adjacent: "A pair that must sit side by side leaves few places for both.",
  between: "A fixed gap between two people leaves few places for the pair.",
  side: "A clue that places one person a set number of seats from another fixes the pair together.",
  opposite: "Opposite seats fix the pair together.",
  leftOf: "Even a loose order between two people halves the options.",
  notEnd: "Keeping someone off both ends rules out a good share.",
  notAdjacent: "Keeping two people apart rules out a good share.",
  notAtSeat: "Ruling out one seat rules out only a small share.",
  notSide: "Ruling out one seat next to someone rules out only a small share.",
  notOpposite: "Ruling out one seat rules out only a small share.",
};

// The set: true clues about a random arrangement. One is the anchor; every
// other clue leaves at least twice as many arrangements on its own. The set
// isn't always enough to pin down one arrangement: the question is only
// where to start.
function make(level, rng) {
  const L = LEVELS[level - 1];
  for (let attempt = 0; attempt < 60; attempt++) {
    const w = S.makeWorld({ ...L, S: L.n }, rng);
    const sol = S.randomSolution(w, rng);
    const cands = weightedOrder(S.candidates(w, sol, L.types, rng), L.types, rng).slice(0, 40);
    const problemFor = (clues) => S.problem(w, clues);
    const counted = cands.map((c) => ({ c, n: count(problemFor([c]), Infinity), text: S.text(w, c) }));
    const want = rng.int(L.clues[0], L.clues[1]);
    // the anchor: any clue that leaves at most half as many as enough others
    for (const a of counted) {
      const others = [];
      const texts = new Set([a.text]);
      for (const o of counted) {
        if (o === a || o.n < 2 * a.n || texts.has(o.text)) continue;
        // not too many of one type, so the set reads like a real one
        if (others.filter((x) => x.c.t === o.c.t).length >= 2) continue;
        others.push(o);
        texts.add(o.text);
        if (others.length === want - 1) break;
      }
      if (others.length < want - 1) continue;
      const shown = rng.shuffle([a, ...others]);
      const winner = shown.indexOf(a);
      const pick = rng.shuffle(shown.map((_, i) => i).filter((i) => i !== winner)).slice(0, 3);
      const opts = [winner, ...pick].sort((x, y) => x - y);
      return { w, shown: shown.map((x) => x.c), alone: shown.map((x) => x.n), winner, opts };
    }
  }
  throw new Error(`dilr-anchor L${level}: no puzzle after 60 tries`);
}

function generate(level, rng) {
  const { w, shown, alone, winner, opts } = make(level, rng);
  const texts = shown.map((c) => S.text(w, c));
  const figure = { kind: "puzzle", setup: S.setup(w), clues: texts };
  const noun = (n) => (n === 1 ? "1 arrangement" : `${n} arrangements`);
  const rest = opts.filter((i) => i !== winner).map((i) => `clue ${i + 1} leaves ${alone[i]}`);
  const explanation = [
    `Count what each clue allows on its own. `,
    { hl: `Clue ${winner + 1} alone leaves ${noun(alone[winner])}` },
    `, while ${rest.slice(0, -1).join(", ")} and ${rest[rest.length - 1]}. ${WHY[shown[winner].t]}`,
  ];
  const options = opts.map((i) => `Clue ${i + 1}: ${texts[i]}`);
  return {
    key: `an${level}:${texts[winner].slice(0, 30)}`,
    format: "mcq",
    prompt: { text: "Which clue should you start with?", options, figure },
    answer: { index: opts.indexOf(winner) },
    explanation,
  };
}

// The technique card (techniques.js merges it in). Examples name seeds.
const CARD = {
  intro: "Before you draw anything, pick the clue that cuts the most. A clue that fixes a seat or ties two people together beats a pile of loose ones, and starting there keeps your cases few.",
  levels: [
    { title: "A row of 4", how: "Look for a fixed seat first, then an end seat, then a pair that must sit together in a set order. A clue that says someone doesn't sit somewhere rules out very little.", ex: ["seed:2"] },
    { title: "A row of 5", how: "The same order of strength. A clue that counts from an end, like second from the right, is as good as a fixed seat.", ex: ["seed:28"] },
    { title: "A row of 6", how: "An end clue leaves two places out of six, which is strong. Several 'doesn't sit' clues about one person are still weak one at a time.", ex: ["seed:9"] },
    { title: "A circle of 6", how: "A circle has no fixed seats until you place someone. The best start ties two people together: one sits second to the right of another, or opposite. Clues about who isn't next to whom come last.", ex: ["seed:1"] },
    { title: "A circle of 8", how: "The same rule with more seats. Two people who sit next to each other leave the second only two places out of seven. A 'not opposite' clue still leaves six.", ex: ["seed:28"] },
  ],
};

module.exports = { id: "dilr-anchor", pars: PARS, generate, card: CARD, contractSeeds: 25, LEVELS };
