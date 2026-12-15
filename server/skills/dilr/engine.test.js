// The DILR puzzle engine (MVP_PLAN.md §5.1), checked against brute force.
//
// The solver prunes as it goes, so a bug in a clue's constraint (checked
// too early, or against the wrong variable) would quietly change how many
// arrangements a puzzle allows. Here every arrangement is listed the slow
// way and each clue is checked with holds(), which reads the plain meaning
// of the clue. The two counts have to agree, and a built puzzle has to
// leave exactly the number of arrangements it claims, with no spare clue.
const test = require("node:test");
const assert = require("node:assert/strict");
const { makeRng } = require("../../lib/rng");
const { count, solve, build, weightedOrder } = require("./build");
const S = require("./seats");
const G = require("./grid");

const BIG = 1e7;
const all = (TYPES) => Object.fromEntries(Object.keys(TYPES).map((t) => [t, 1]));

// every ordered pick of k items from xs
function* picks(xs, k) {
  if (k === 0) return yield [];
  for (let i = 0; i < xs.length; i++) {
    const rest = [...xs.slice(0, i), ...xs.slice(i + 1)];
    for (const tail of picks(rest, k - 1)) yield [xs[i], ...tail];
  }
}
function* subsets(n, k, from = 0) {
  if (k === 0) return yield [];
  for (let i = from; i <= n - k; i++) for (const tail of subsets(n, k - 1, i + 1)) yield [i, ...tail];
}

// Seats: in a row, any n distinct seats; round a table, person 0 in seat 0
// and the rest anywhere else; with mixed facing, exactly outCount face out.
function* seatings(w) {
  const seats = [...Array(w.S).keys()];
  const posList = w.shape === "circle" ? [...picks(seats.slice(1), w.n - 1)].map((p) => [0, ...p]) : [...picks(seats, w.n)];
  const faces =
    w.facing === "mixed"
      ? [...subsets(w.n, w.outCount)].map((out) => [...Array(w.n).keys()].map((i) => (out.includes(i) ? "out" : "in")))
      : [new Array(w.n).fill("in")];
  for (const pos of posList) for (const face of faces) yield { pos, face };
}

// Grids: one ordering of the values for each attribute.
function* grids(w) {
  const perms = [...picks([...Array(w.n).keys()], w.n)];
  function* go(a) {
    if (a === w.k) return yield [];
    for (const p of perms) for (const rest of go(a + 1)) yield [p, ...rest];
  }
  yield* go(0);
}

const WORLDS = [
  { name: "a row of 4", M: S, cfg: { shape: "row", n: 4, facing: "front" }, seeds: 40 },
  { name: "a row of 6", M: S, cfg: { shape: "row", n: 6, facing: "front" }, seeds: 15 },
  { name: "5 people, 7 seats", M: S, cfg: { shape: "row", n: 5, S: 7, facing: "front" }, seeds: 15 },
  { name: "a circle of 6 facing in", M: S, cfg: { shape: "circle", n: 6, facing: "centre" }, seeds: 30 },
  { name: "a circle of 6, mixed facing", M: S, cfg: { shape: "circle", n: 6, facing: "mixed" }, seeds: 20 },
  { name: "a circle of 8, mixed facing", M: S, cfg: { shape: "circle", n: 8, facing: "mixed" }, seeds: 2 },
  { name: "a 3×3 grid", M: G, cfg: { n: 3, k: 3 }, seeds: 40 },
  { name: "a 4×2 grid", M: G, cfg: { n: 4, k: 2 }, seeds: 30 },
  { name: "a 4×3 grid", M: G, cfg: { n: 4, k: 3 }, seeds: 6 },
  // comparisons on a day or floor, if-then and either-or seats (16 Dec)
  { name: "a 4×2 grid with days or floors", M: G, cfg: { n: 4, k: 2, ordered: true }, seeds: 30 },
  { name: "a 3×2 grid with days or floors", M: G, cfg: { n: 3, k: 2, ordered: true }, seeds: 30 },
];

function setupWorld({ M, cfg }, seed) {
  const rng = makeRng(seed);
  const w = M.makeWorld({ ...cfg, S: cfg.S || cfg.n }, rng);
  const sol = M.randomSolution(w, rng);
  return { rng, w, sol };
}

function brute(M, w, clues) {
  const all = M === S ? seatings(w) : grids(w);
  const hits = [];
  let n = 0;
  for (const sol of all) {
    if (clues.every((c) => M.holds(w, sol, c))) {
      n++;
      if (hits.length < 5) hits.push(sol);
    }
  }
  return { n, hits };
}

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

for (const W of WORLDS) {
  test(`${W.name}: the solver's count matches brute force`, () => {
    for (let seed = 1; seed <= W.seeds; seed++) {
      const { rng, w, sol } = setupWorld(W, seed);
      // half the time clues true of a hidden answer, half the time any clues
      // at all, so puzzles with no answer are checked too
      const truthful = seed % 2 === 0;
      const pool = W.M.candidates(w, truthful ? sol : null, all(W.M.TYPES), rng);
      const clues = rng.shuffle(pool).slice(0, rng.int(1, 6));
      const want = brute(W.M, w, clues).n;
      const got = count(W.M.problem(w, clues), BIG);
      assert.equal(got, want, `seed ${seed}: ${clues.map((c) => W.M.text(w, c)).join(" / ")}`);
      if (truthful) assert.ok(want >= 1, `seed ${seed}: clues true of an answer must allow it`);
    }
  });

  test(`${W.name}: every candidate clue is true of the hidden answer`, () => {
    for (let seed = 1; seed <= Math.min(W.seeds, 10); seed++) {
      const { rng, w, sol } = setupWorld(W, seed);
      for (const c of W.M.candidates(w, sol, all(W.M.TYPES), rng)) assert.ok(W.M.holds(w, sol, c), `seed ${seed}: ${W.M.text(w, c)}`);
    }
  });

  test(`${W.name}: the solver's answers satisfy every clue`, () => {
    for (let seed = 1; seed <= Math.min(W.seeds, 10); seed++) {
      const { rng, w, sol } = setupWorld(W, seed);
      const clues = rng.shuffle(W.M.candidates(w, sol, all(W.M.TYPES), rng)).slice(0, 4);
      const { solutions } = solve(W.M.problem(w, clues), { cap: BIG, keep: 20 });
      assert.ok(solutions.length >= 1);
      for (const a of solutions) {
        const s = W.M.decode(w, a);
        for (const c of clues) assert.ok(W.M.holds(w, s, c), `seed ${seed}: ${W.M.text(w, c)}`);
      }
    }
  });
}

// build() is what the skills use. For a one-answer puzzle and for a 2 to 4
// case puzzle, brute force has to find exactly that many arrangements, one
// of them the hidden answer, and taking away any clue has to let in more.
const BUILDS = [
  { W: WORLDS[0], lo: 1, hi: 1 },
  { W: WORLDS[2], lo: 1, hi: 1 },
  { W: WORLDS[3], lo: 1, hi: 1 },
  { W: WORLDS[4], lo: 1, hi: 1 },
  { W: WORLDS[6], lo: 1, hi: 1 },
  { W: WORLDS[7], lo: 1, hi: 1 },
  { W: WORLDS[0], lo: 2, hi: 4 },
  { W: WORLDS[3], lo: 2, hi: 4 },
  { W: WORLDS[7], lo: 2, hi: 4 },
  { W: WORLDS[9], lo: 1, hi: 1 },
  { W: WORLDS[9], lo: 2, hi: 4 },
];

for (const { W, lo, hi } of BUILDS) {
  test(`build(): ${W.name}, ${lo === hi ? "one answer" : `${lo} to ${hi} cases`}, checked by brute force`, () => {
    let built = 0;
    for (let seed = 1; seed <= 60 && built < 12; seed++) {
      const { rng, w, sol } = setupWorld(W, seed);
      const types = all(W.M.TYPES);
      const cands = weightedOrder(W.M.candidates(w, sol, types, rng), types, rng);
      const res = build({ cands, problemFor: (cl) => W.M.problem(w, cl), lo, hi, maxClues: 14, rng });
      if (!res) continue;
      built++;
      const { n, hits } = brute(W.M, w, res.clues);
      assert.equal(n, res.count, `seed ${seed}: build says ${res.count}, brute force finds ${n}`);
      assert.ok(n >= lo && n <= hi, `seed ${seed}: ${n} arrangements`);
      if (n <= 5) assert.ok(hits.some((h) => same(h, sol)), `seed ${seed}: the hidden answer isn't among them`);
      else assert.ok(res.clues.every((c) => W.M.holds(w, sol, c)));
      for (const c of res.clues) {
        const rest = res.clues.filter((x) => x !== c);
        assert.notEqual(brute(W.M, w, rest).n, n, `seed ${seed}: "${W.M.text(w, c)}" adds nothing`);
      }
    }
    assert.ok(built >= 6, `only ${built} puzzles built in 60 tries`);
  });
}
