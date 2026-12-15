// Solving a DILR puzzle the way a person does (docs/DILR_CLUE_STUDY.md), as
// opposed to solve.js, which counts solutions by brute backtracking.
//
// Two moves:
//
//   Single clues. Each cell keeps a list of what it could still be. A clue
//   crosses out a value when no choice for the other cells it talks about
//   makes it true. "No two people share a value" fills a cell when it has one
//   value left, and puts a value in the only cell that can still take it.
//   This runs until nothing changes. It is the most a student can get by
//   reading one clue at a time, so a puzzle it finishes needs no real
//   inference: that's what the higher levels must NOT be.
//
//   A case split. When single clues stall, take an open cell, assume one of
//   its values and run single clues again. If that breaks a clue, the value
//   is wrong, cross it out and carry on.
//
// reason() records every step, so the working can show the reasoning in
// order, including the case that fails and the clue it breaks.
//
// A problem is solve.js's { vars, groups, cons }, with each constraint
// tagged `ci`: the index of the clue it came from (-1 for a rule of the
// setup, like "two of them face out").

// A clue whose check takes more steps than this is skipped (treated as
// crossing nothing out). Clues are checked whole, over every cell they
// touch, so "Chetan and the juice drinker come in three days apart" can put
// Chetan on the first or last day before anyone knows who drinks juice.
const STEP_CAP = 40000;

function prepare(problem) {
  const n = problem.vars.length;
  const groupOf = new Array(n).fill(-1);
  (problem.groups || []).forEach((g, gi) => g.forEach((v) => (groupOf[v] = gi)));
  const cons = problem.cons.map((c) => ({ ...c, vs: [...new Set(c.vars)] }));
  // a group is "tight" when it has exactly as many cells as values, so each
  // value has to go somewhere (a grid column; seats with none empty)
  const tight = (problem.groups || []).map((g) => {
    const vals = new Set();
    for (const v of g) for (const x of problem.vars[v].domain) vals.add(x);
    return vals.size === g.length ? [...vals] : null;
  });
  return { n, groupOf, cons, groups: problem.groups || [], tight };
}

// Which values each cell of clue c can still take, given the current lists:
// every way to fill the clue's cells is tried once, and a value survives if
// some way that uses it makes the clue true. Returns a list of Sets, one per
// cell in c.vs, or null when the check runs past STEP_CAP (no cut).
function supports(P, doms, c) {
  const vs = c.vs;
  const ok = vs.map(() => new Set());
  const a = [];
  let budget = STEP_CAP;
  const go = (i) => {
    if (--budget < 0) return false;
    if (i === vs.length) {
      if (c.test(a)) vs.forEach((v, j) => ok[j].add(a[v]));
      return true;
    }
    const v = vs[i];
    const g = P.groupOf[v];
    for (const y of doms[v]) {
      // two cells of one group can't share a value
      if (g >= 0) {
        let clash = false;
        for (let j = 0; j < i; j++) if (P.groupOf[vs[j]] === g && a[vs[j]] === y) clash = true;
        if (clash) continue;
      }
      a[v] = y;
      if (!go(i + 1)) return false;
    }
    a[v] = undefined;
    return true;
  };
  return go(0) ? ok : null;
}

// Runs single clues until nothing changes. Mutates doms. Returns
// { ok, steps, rounds, used } or { ok: false, wipe, steps, used } when a cell
// runs out of values. A step is { v, val, by, clues } with `by` the clue
// index that made the last cut, "taken" (every other value is used
// elsewhere) or "only" (no other cell can take this value), and `clues`
// every clue that has cut this cell so far. `why` (one Set per cell) carries
// those clue lists between calls.
function closure(P, doms, why = doms.map(() => new Set())) {
  const steps = [];
  const used = new Set();
  const fixed = doms.map((d) => d.length === 1);
  let rounds = 0;
  const note = (v, by) => {
    if (typeof by === "number") why[v].add(by);
    if (!fixed[v] && doms[v].length === 1) {
      fixed[v] = true;
      steps.push({ v, val: doms[v][0], by, clues: [...why[v]].sort((a, b) => a - b) });
    }
  };
  // two cells that would need the same value. A cell that only got there by
  // elimination is dropped from the steps: the clash is the news.
  const clash = (v, u, val) => {
    const keep = steps.filter((st) => !((st.v === v || st.v === u) && st.val === val && typeof st.by !== "number"));
    return { ok: false, wipe: { v, u, val, by: "clash" }, steps: keep, used, rounds };
  };
  for (;;) {
    rounds++;
    let changed = false;
    for (const c of P.cons) {
      const ok = supports(P, doms, c);
      if (!ok) continue;
      for (let j = 0; j < c.vs.length; j++) {
        const x = c.vs[j];
        const keep = doms[x].filter((val) => ok[j].has(val));
        if (keep.length === doms[x].length) continue;
        doms[x] = keep;
        changed = true;
        used.add(c.ci);
        if (!keep.length) return { ok: false, wipe: { v: x, by: c.ci }, steps, used, rounds };
        note(x, c.ci);
      }
    }
    for (let gi = 0; gi < P.groups.length; gi++) {
      const g = P.groups[gi];
      for (const v of g) {
        if (doms[v].length !== 1) continue;
        const val = doms[v][0];
        for (const u of g) {
          if (u === v || !doms[u].includes(val)) continue;
          doms[u] = doms[u].filter((y) => y !== val);
          changed = true;
          if (!doms[u].length) return clash(u, v, val);
          note(u, "taken");
        }
      }
      for (const val of P.tight[gi] || []) {
        const where = g.filter((v) => doms[v].includes(val));
        if (where.length === 1 && doms[where[0]].length > 1) {
          doms[where[0]] = [val];
          changed = true;
          note(where[0], "only");
        }
      }
    }
    for (let v = 0; v < P.n; v++) if (!doms[v].length) return { ok: false, wipe: { v, by: "taken" }, steps, used, rounds };
    for (let gi = 0; gi < P.groups.length; gi++) {
      const g = P.groups[gi];
      for (const val of P.tight[gi] || []) {
        if (!g.some((v) => doms[v].includes(val))) return { ok: false, wipe: { v: g[0], val, by: "nobody" }, steps, used, rounds };
      }
      // two cells left with one value each that's the same: also a clash
      const seen = new Map();
      for (const v of g) {
        if (doms[v].length !== 1) continue;
        if (seen.has(doms[v][0])) return clash(v, seen.get(doms[v][0]), doms[v][0]);
        seen.set(doms[v][0], v);
      }
    }
    if (!changed) return { ok: true, steps, used, rounds };
  }
}

const copy = (doms) => doms.map((d) => d.slice());
const copyWhy = (why) => why.map((x) => new Set(x));
const isSolved = (doms) => doms.every((d) => d.length === 1);
const openCount = (doms) => doms.filter((d) => d.length > 1).length;

// Single clues only: does that finish the puzzle?
function singleClues(problem) {
  const P = prepare(problem);
  const doms = problem.vars.map((v) => v.domain.slice());
  const r = closure(P, doms);
  return { ok: r.ok, solved: r.ok && isSolved(doms), open: openCount(doms), rounds: r.rounds, steps: r.steps };
}

// The best split at a stall: an open cell with the fewest values, and a value
// that breaks a clue in the fewest steps. `want(cand)` can veto a split.
function findSplit(P, doms, why, want) {
  const open = [];
  for (let v = 0; v < P.n; v++) if (doms[v].length > 1) open.push(v);
  open.sort((a, b) => doms[a].length - doms[b].length || a - b);
  let best = null;
  let found = 0;
  for (const v of open) {
    if (best && doms[v].length > doms[best.v].length) break;
    for (const val of doms[v]) {
      const trial = copy(doms);
      trial[v] = [val];
      const r = closure(P, trial, copyWhy(why));
      if (r.ok) continue;
      const cand = { v, val, others: doms[v].filter((y) => y !== val), chain: r.steps, wipe: r.wipe, used: r.used };
      if (want && !want(cand)) continue;
      if (!best || cand.chain.length < best.chain.length) best = cand;
      // a few candidates are enough to pick a short one
      if (++found >= 3) return best;
    }
  }
  return best;
}

// Solves with single clues, then at most `maxSplits` case splits (each one
// level deep: one assumption, then single clues). Returns
//   { status: "solved" | "stuck" | "none", direct, splits, open, phases, doms }
// where `open` is how many cells single clues alone leave open and phases
// are [{ kind: "direct", steps }, { kind: "split", v, val, others, chain,
// wipe, after }...].
function reason(problem, { maxSplits = 2, want } = {}) {
  const P = prepare(problem);
  const doms = problem.vars.map((v) => v.domain.slice());
  const why = doms.map(() => new Set());
  const first = closure(P, doms, why);
  if (!first.ok) return { status: "none" };
  const phases = [{ kind: "direct", steps: first.steps }];
  const open = openCount(doms);
  const stall = copy(doms); // what single clues alone leave
  let splits = 0;
  while (!isSolved(doms)) {
    if (splits >= maxSplits) return { status: "stuck", direct: false, splits, open, phases, doms, stall };
    const s = findSplit(P, doms, why, splits === 0 ? want : null);
    if (!s) return { status: "stuck", direct: false, splits, open, phases, doms, stall };
    doms[s.v] = s.others;
    const after = closure(P, doms, why);
    if (!after.ok) return { status: "none" };
    // the cell itself, once one value is left
    const steps = after.steps.slice();
    if (s.others.length === 1 && !steps.some((x) => x.v === s.v)) steps.unshift({ v: s.v, val: s.others[0], by: "split" });
    phases.push({ kind: "split", ...s, after: steps });
    splits++;
  }
  return { status: "solved", direct: splits === 0, splits, open, phases, doms, stall };
}

// ── The working in words ───────────────────────────────────────────────
// `say` knows the world: fact(v, val) "Bela drinks tea", not(v, val)
// "Bela doesn't drink tea", name(v) "Bela's drink", owner(v) "Bela",
// value(v, val) "tea",
// clue(ci) "clue 3" (ci -1 is a rule of the setup).

const join = (xs, word = "and") => (xs.length <= 1 ? xs.join("") : `${xs.slice(0, -1).join(", ")} ${word} ${xs[xs.length - 1]}`);
const capFirst = (s) => s.charAt(0).toUpperCase() + s.slice(1);

function cluesText(say, cis) {
  const real = cis.filter((ci) => ci >= 0);
  if (!real.length) return say.clue(-1);
  if (real.length === 1) return say.clue(real[0]);
  return `clues ${join(real.map((ci) => String(ci + 1)))}`;
}

function stepText(say, st) {
  const f = say.fact(st.v, st.val);
  if (typeof st.by === "number") return `${f} (${cluesText(say, st.clues)})`;
  if (st.by === "taken") return `${f} (the only option left)`;
  if (st.by === "only") return `${f} (no one else can)`;
  return f;
}

function stepsText(say, steps, max) {
  const shown = steps.slice(0, max).map((s) => stepText(say, s));
  if (steps.length > max) shown.push("the rest follow the same way");
  return join(shown);
}

function wipeText(say, w) {
  if (typeof w.by === "number") return `${say.clue(w.by)} breaks`;
  if (w.by === "nobody") return `no one is left for ${say.value(w.v, w.val)}`;
  if (w.by === "clash") return say.clash ? say.clash(w.u, w.v, w.val) : `${say.owner(w.u)} and ${say.owner(w.v)} would both need ${say.value(w.v, w.val)}`;
  return `nothing is left for ${say.name(w.v)}`;
}

// Returns the reasoning as one paragraph.
function narrate(res, say, { maxDirect = 8, maxChain = 4, maxAfter = 6 } = {}) {
  const out = [];
  const direct = res.phases[0].steps;
  if (direct.length) out.push(`One clue at a time: ${stepsText(say, direct, maxDirect)}.`);
  else out.push("No single clue fixes anything on its own.");
  for (const ph of res.phases.slice(1)) {
    const opts = [ph.val, ...ph.others].sort((a, b) => (typeof a === "number" ? a - b : 0)).map((x) => say.value(ph.v, x));
    const again = ph !== res.phases[1];
    out.push(`${again ? "They stall again" : "Single clues stall here"}, with ${say.name(ph.v)} still ${join(opts, "or")}.`);
    let chain;
    if (!ph.chain.length) chain = `: then ${wipeText(say, ph.wipe)} at once`;
    else if (ph.chain.length <= maxChain) chain = `. Then ${stepsText(say, ph.chain, maxChain)}, and ${wipeText(say, ph.wipe)}`;
    else chain = `. Then ${ph.chain.slice(0, maxChain - 1).map((st) => stepText(say, st)).join(", ")} and so on, until ${wipeText(say, ph.wipe)}`;
    out.push(`Suppose ${say.fact(ph.v, ph.val)}${chain}.`);
    const so = ph.others.length === 1 ? say.fact(ph.v, ph.others[0]) : say.not(ph.v, ph.val);
    out.push(`So that case fails: ${so}.`);
    const after = ph.after.filter((s) => s.by !== "split");
    if (after.length) out.push(`From there: ${stepsText(say, after, maxAfter)}.`);
  }
  return out.map(capFirst).join(" ");
}

module.exports = { reason, singleClues, narrate, closure, prepare };
