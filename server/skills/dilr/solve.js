// The DILR solver (MVP_PLAN.md §5.1): counts the solutions of a puzzle, up
// to a cap, by backtracking.
//
// A problem is plain data plus test functions:
//   vars     [{ domain: [values] }]       the unknowns, in the order they're tried
//   groups   [[var index, ...]]           sets of vars that must all differ
//   cons     [{ vars: [var index], test(a) }]
//            a constraint is checked as soon as its last var has a value;
//            `a` is the assignment array (a[i] is var i's value)
//
// A clue is turned into one or more constraints by the world that owns it
// (seats.js, grid.js). Splitting "the person from Delhi drinks tea" into one
// small constraint per person is what keeps this fast: each one is checked
// as soon as that person's two cells are filled.

function prepare(problem) {
  const { vars, groups = [], cons } = problem;
  const n = vars.length;
  const checkAt = Array.from({ length: n }, () => []);
  for (const c of cons) {
    if (!c.vars.length) continue;
    checkAt[Math.max(...c.vars)].push(c.test);
  }
  const groupOf = new Array(n).fill(-1);
  groups.forEach((g, gi) => g.forEach((v) => (groupOf[v] = gi)));
  return { n, vars, checkAt, groupOf, groups };
}

// Counts solutions, stopping at `cap`. With `keep`, also returns them (each
// a copy of the assignment array), up to `keep` of them.
function solve(problem, { cap = 50, keep = 0 } = {}) {
  const p = prepare(problem);
  const a = new Array(p.n);
  const used = p.groups.map(() => new Set());
  const found = [];
  let count = 0;

  function step(i) {
    if (i === p.n) {
      count++;
      if (found.length < keep) found.push(a.slice());
      return count >= cap;
    }
    const g = p.groupOf[i];
    const tests = p.checkAt[i];
    for (const v of p.vars[i].domain) {
      if (g >= 0 && used[g].has(v)) continue;
      a[i] = v;
      let ok = true;
      for (let t = 0; t < tests.length; t++) {
        if (!tests[t](a)) { ok = false; break; }
      }
      if (!ok) continue;
      if (g >= 0) used[g].add(v);
      const stop = step(i + 1);
      if (g >= 0) used[g].delete(v);
      if (stop) return true;
    }
    a[i] = undefined;
    return false;
  }
  step(0);
  return { count, solutions: found };
}

const count = (problem, cap = 50) => solve(problem, { cap }).count;

module.exports = { solve, count };
