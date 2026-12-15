// The human-style reasoner (reason.js) and the harder puzzles built on it
// (docs/DILR_CLUE_STUDY.md), checked against the backtracking solver.
//
// The reasoner decides how hard a puzzle is and writes its working, so it
// must never cross out a value that some solution uses, and when it finishes
// it must land on the one solution. The generators then promise: levels 1 to
// 3 of Grid deduction and Arrangements are finished by single clues; levels
// 4 and 5, and every level of Test a case, are not, and need a case split.
const test = require("node:test");
const assert = require("node:assert/strict");
const { makeRng } = require("../../lib/rng");
const { count, solve, build, weightedOrder } = require("./build");
const R = require("./reason");
const S = require("./seats");
const G = require("./grid");

const all = (TYPES) => Object.fromEntries(Object.keys(TYPES).map((t) => [t, 1]));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

const WORLDS = [
  { name: "a 4×3 grid with days or floors", M: G, cfg: { n: 4, k: 3, ordered: true } },
  { name: "a 4×2 grid with days or floors", M: G, cfg: { n: 4, k: 2, ordered: true } },
  { name: "a 3×3 grid", M: G, cfg: { n: 3, k: 3 } },
  { name: "a row of 5", M: S, cfg: { shape: "row", n: 5, facing: "front" } },
  { name: "5 people, 7 seats", M: S, cfg: { shape: "row", n: 5, S: 7, facing: "front" } },
  { name: "a circle of 6 facing in", M: S, cfg: { shape: "circle", n: 6, facing: "centre" } },
  { name: "a circle of 6, mixed facing", M: S, cfg: { shape: "circle", n: 6, facing: "mixed" } },
];

function setup({ M, cfg }, seed) {
  const rng = makeRng(seed);
  const w = M.makeWorld({ ...cfg, S: cfg.S || cfg.n }, rng);
  const sol = M.randomSolution(w, rng);
  return { rng, w, sol };
}

for (const W of WORLDS) {
  test(`${W.name}: single clues never cross out a value a solution uses`, () => {
    for (let seed = 1; seed <= 25; seed++) {
      const { rng, w, sol } = setup(W, seed);
      const clues = rng.shuffle(W.M.candidates(w, sol, all(W.M.TYPES), rng)).slice(0, rng.int(2, 6));
      const P = W.M.reasonProblem(w, clues);
      const doms = P.vars.map((v) => v.domain.slice());
      const r = R.closure(R.prepare(P), doms);
      assert.ok(r.ok, `seed ${seed}: clues true of an answer can't contradict`);
      const { solutions } = solve(W.M.problem(w, clues), { cap: 400, keep: 400 });
      for (const a of solutions) a.forEach((x, v) => assert.ok(doms[v].includes(x), `seed ${seed}: var ${v} lost ${x}`));
    }
  });

  test(`${W.name}: a built puzzle the reasoner finishes lands on its one solution`, () => {
    let finished = 0;
    for (let seed = 1; seed <= 30; seed++) {
      const { rng, w, sol } = setup(W, seed);
      const types = all(W.M.TYPES);
      const cands = weightedOrder(W.M.candidates(w, sol, types, rng), types, rng);
      const res = build({ cands, problemFor: (cl) => W.M.problem(w, cl), maxClues: 12, rng, cap: 60 });
      if (!res) continue;
      const r = R.reason(W.M.reasonProblem(w, res.clues));
      assert.notEqual(r.status, "none", `seed ${seed}: a puzzle with an answer can't be contradictory`);
      if (r.status !== "solved") continue;
      finished++;
      assert.ok(same(W.M.decode(w, r.doms.map((d) => d[0])), sol), `seed ${seed}: the reasoner's answer is the hidden one`);
      // and the working reads as words, with no gaps
      const text = R.narrate(r, W.M.sayer(w));
      assert.doesNotMatch(text, /undefined|NaN|\[object|—|–/, `seed ${seed}: ${text}`);
    }
    assert.ok(finished >= 10, `only ${finished} finished`);
  });
}

// ── The generators keep their promises ──────────────────────────────────
const grid = require("../generators/dilr-grid");
const arrange = require("../generators/dilr-arrange");
const cases = require("../generators/dilr-cases");

const SEEDS = 8;

for (const { gen, M } of [{ gen: grid, M: G }, { gen: arrange, M: S }]) {
  test(`${gen.id}: one solution at every level; levels 1 to 3 need no split, 4 and 5 stall without one`, () => {
    for (let level = 1; level <= 5; level++) {
      for (let seed = 1; seed <= SEEDS; seed++) {
        const label = `L${level} seed ${seed}`;
        const { w, sol, clues, r, qs } = gen.make(level, makeRng(seed));
        assert.equal(count(M.problem(w, clues), 5), 1, `${label}: exactly one solution`);
        assert.equal(r.status, "solved", `${label}: the reasoner finishes it`);
        assert.ok(same(M.decode(w, r.doms.map((d) => d[0])), sol), `${label}: on the hidden answer`);
        const single = R.singleClues(M.reasonProblem(w, clues));
        if (level <= 3) assert.ok(single.solved, `${label}: single clues finish it`);
        else {
          assert.ok(!single.solved && single.open >= 2, `${label}: single clues must leave cells open (${single.open})`);
          assert.ok(r.splits >= 1, `${label}: a case split is needed`);
        }
        // question 2 at level 5 changes a clue: the new set has one answer,
        // a different one, and the asked answer differs too
        if (level === 5) {
          const q = qs[1];
          assert.equal(q.kind, "replace", `${label}: question 2 changes a clue`);
          const next = clues.map((c, i) => (i === q.k ? q.c : c));
          const { solutions } = solve(M.problem(w, next), { cap: 5, keep: 5 });
          assert.equal(solutions.length, 1, `${label}: the changed set has one answer`);
          assert.ok(same(M.decode(w, solutions[0]), q.sol2), `${label}: and it's the one asked about`);
          assert.ok(!same(q.sol2, sol), `${label}: a different arrangement`);
          assert.ok(!M.holds(w, sol, q.c), `${label}: the new clue is false of the old answer`);
        }
        if (level === 4) {
          const q = qs[1];
          assert.equal(q.kind, "whichTrue");
        }
      }
    }
  });
}

test("dilr-cases: every set stalls, and question 1's clue is the one that breaks", () => {
  for (let level = 1; level <= 5; level++) {
    const L = cases.LEVELS[level - 1];
    const M = L.W === "grid" ? G : S;
    for (let seed = 1; seed <= SEEDS; seed++) {
      const label = `L${level} seed ${seed}`;
      const { w, sol, clues, r, split } = cases.make(level, makeRng(seed));
      assert.equal(count(M.problem(w, clues), 5), 1, `${label}: exactly one solution`);
      assert.ok(!R.singleClues(M.reasonProblem(w, clues)).solved, `${label}: single clues stall`);
      const { ph, culprit, decoys } = split;
      // the assumption is false in the answer
      assert.notEqual(r.doms[ph.v][0], ph.val, `${label}: the assumption is the wrong case`);
      const fits = (cl) => {
        const P = M.problem(w, cl);
        P.cons.push({ vars: [ph.v], test: (a) => a[ph.v] === ph.val });
        return count(P, 1) > 0;
      };
      assert.ok(!fits(clues), `${label}: the assumption breaks the set`);
      assert.ok(fits(clues.filter((_, i) => i !== culprit)), `${label}: without the right clue it fits`);
      for (const d of decoys.slice(0, 3)) assert.ok(!fits(clues.filter((_, i) => i !== d)), `${label}: without clue ${d + 1} it still fails`);
      assert.ok(decoys.length >= 2, `${label}: at least two wrong options`);
      assert.ok(sol);
    }
  }
});
