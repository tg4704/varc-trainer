// Shared by the puzzle skills (grid, arrange, cases): making a puzzle of a
// set difficulty, and the CAT-style questions on it (docs/DILR_CLUE_STUDY.md).
//
// Difficulty is checked, not hoped for. Every puzzle has exactly one
// solution (build() counts them with the solver), and reason.js then solves
// it the way a student would:
//   splits 0   single clues finish it (the easier levels)
//   splits 1+  single clues stall with cells still open, and a case split is
//              needed: assume one value, follow it until a clue breaks
const { weightedOrder, build, solve, count } = require("./build");
const R = require("./reason");

// Makes a puzzle. `want` is { splits: [min, max], fixed } where fixed is how
// many cells single clues must settle before the stall (so the set has a
// way in, like a real one). Returns { w, sol, clues, r } with the clues in
// the order shown, and r the reasoner's result on that order, or null.
function makePuzzle({ W, cfg, types, maxClues, rng, want, attempts = 60, check, buildCap = 300 }) {
  for (let i = 0; i < attempts; i++) {
    const w = W.makeWorld({ ...cfg, S: cfg.S || cfg.n }, rng);
    const sol = W.randomSolution(w, rng);
    const cands = weightedOrder(W.candidates(w, sol, types, rng), types, rng);
    const res = build({ cands, problemFor: (cl) => W.problem(w, cl), maxClues, rng, cap: buildCap });
    if (!res) continue;
    const clues = rng.shuffle(res.clues);
    const P = W.reasonProblem(w, clues);
    // single clues first: cheap, and most rejects show up here
    const single = R.singleClues(P);
    if (want.splits[0] > 0 && (single.solved || single.steps.length < (want.fixed || 0))) continue;
    if (want.splits[1] === 0 && !single.solved) continue;
    const r = R.reason(P, { maxSplits: want.splits[1] });
    if (r.status !== "solved") continue;
    if (r.splits < want.splits[0] || r.splits > want.splits[1]) continue;
    if (r.splits > 0 && r.phases[0].steps.length < (want.fixed || 0)) continue;
    if (check && !check({ w, sol, clues, r })) continue;
    return { w, sol, clues, r };
  }
  return null;
}

// The reasoning, ready for an explanation.
const working = (W, w, r) => R.narrate(r, W.sayer(w));

// "Which of these is true?": one statement that holds in the answer and
// three that don't, none of them a clue.
function whichTrue({ W, w, sol, clues, sayTypes, rng }) {
  const said = new Set(clues.map((c) => W.text(w, c)));
  const yes = [];
  const no = [];
  for (const c of rng.shuffle(W.candidates(w, null, sayTypes, rng))) {
    const t = W.text(w, c);
    if (said.has(t) || yes.some((x) => x.t === t) || no.some((x) => x.t === t)) continue;
    (W.holds(w, sol, c) ? yes : no).push({ c, t });
  }
  if (!yes.length || no.length < 3) return null;
  const right = yes[0];
  const options = rng.shuffle([right, ...no.slice(0, 3)]);
  return {
    kind: "whichTrue",
    text: "Which of these is true?",
    options: options.map((x) => x.t.replace(/[.]$/, "")),
    index: options.indexOf(right),
    why: `only "${right.t.replace(/[.]$/, "")}" fits the arrangement`,
  };
}

// "Suppose clue 3 is changed to this. Then…": CAT's favourite last question.
// Drop one clue, find another arrangement the rest allow, and a new clue
// true of that one (false of the real answer) that pins it down alone. Then
// ask something whose answer changes. `ask(sol2, sol)` returns a question
// about sol2 whose answer differs in sol, or null.
function replaceQuestion({ W, w, sol, clues, types, rng, ask, tries = 12 }) {
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  for (let t = 0; t < tries; t++) {
    const k = rng.int(0, clues.length - 1);
    const rest = clues.filter((_, i) => i !== k);
    const alts = solve(W.problem(w, rest), { cap: 40, keep: 40 }).solutions.map((a) => W.decode(w, a)).filter((s) => !same(s, sol));
    if (!alts.length) continue;
    const sol2 = rng.pick(alts);
    const cands = rng.shuffle(W.candidates(w, sol2, types, rng).filter((c) => !W.holds(w, sol, c)));
    // prefer a clue of the same kind as the one it replaces
    cands.sort((a, b) => (b.t === clues[k].t) - (a.t === clues[k].t));
    for (const c of cands.slice(0, 30)) {
      const next = clues.map((x, i) => (i === k ? c : x));
      if (count(W.problem(w, next), 2) !== 1) continue;
      const q = ask(sol2, sol);
      if (!q) break;
      const said = W.text(w, c).replace(/[.]$/, "");
      return {
        ...q,
        kind: "replace",
        k,
        c,
        sol2,
        text: `Suppose clue ${k + 1} is changed to "${said}", and every other clue stays. ${q.text}`,
        why: `with the new clue ${k + 1} only one arrangement fits, a different one, and in it ${q.why}`,
      };
    }
  }
  return null;
}

// For the cases skill: the split the working shows, checked by the solver.
// The clue it breaks is one that matters: take it away and the assumption
// fits every other clue. Wrong options are clues that, taken
// away, still leave the assumption impossible, and that played no part in
// breaking it. Returns { culprit, decoys, ph, assume } or null.
function splitClues({ W, w, clues, r, assume }) {
  const ph = r.phases[1];
  if (!ph) return null;
  const fits = (cl) => {
    const P = W.problem(w, cl);
    P.cons.push({ vars: [ph.v], test: (a) => a[ph.v] === ph.val });
    return count(P, 1) > 0;
  };
  const rescue = [];
  const fail = [];
  for (let i = 0; i < clues.length; i++) (fits(clues.filter((_, j) => j !== i)) ? rescue : fail).push(i);
  if (!rescue.length) return null;
  // the clue the working says breaks has to be the answer
  if (typeof ph.wipe.by === "number" && ph.wipe.by >= 0 && !rescue.includes(ph.wipe.by)) return null;
  // when two clues clash, either one rescues; show only one of them
  const culprit = rescue.includes(ph.wipe.by) ? ph.wipe.by : rescue[0];
  // wrong options: clues whose removal doesn't help, the ones that played no
  // part in the case first
  const decoys = [...fail.filter((i) => !ph.used.has(i)), ...fail.filter((i) => ph.used.has(i))];
  return { culprit, decoys, ph, assume: assume(ph.v, ph.val) };
}

module.exports = { makePuzzle, working, whichTrue, replaceQuestion, splitClues };
