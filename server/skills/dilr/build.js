// Building a DILR puzzle from a hidden solution (MVP_PLAN.md §5.1):
// add clues that are true of it until the number of solutions is in range
// (exactly one for most skills, two to four for Cases and certainty), then
// drop every clue the others make unnecessary.
const { solve, count } = require("./solve");

// Orders candidates at random, favouring some types: each gets the key
// u^(1/weight) for a uniform u, highest first (weighted sampling without
// replacement). Ties keep their order, so the result depends only on rng.
function weightedOrder(cands, weights, rng) {
  return cands
    .map((c, i) => ({ c, i, k: Math.pow(rng.next(), 1 / (weights[c.t] || 1)) }))
    .sort((a, b) => b.k - a.k || a.i - b.i)
    .map((x) => x.c);
}

// Returns { clues, count } or null if this ordering couldn't get there
// within maxClues (the caller tries another solution).
//
// Counting stops at `cap`, so while there are more solutions than that a
// clue's effect can't be seen. Those early clues are taken on trust; the
// pruning pass at the end drops any that turn out not to matter.
function build({ cands, problemFor, lo = 1, hi = 1, maxClues = 12, rng, cap = 300 }) {
  let clues = [];
  let cnt = count(problemFor([]), cap);
  for (const c of cands) {
    if (cnt >= lo && cnt <= hi) break;
    const next = count(problemFor([...clues, c]), cap);
    if (next < lo) continue;
    if (next >= cnt && !(next === cap && cnt === cap)) continue;
    clues.push(c);
    cnt = next;
    if (clues.length > maxClues + 6) return null;
  }
  if (cnt < lo || cnt > hi) return null;
  const small = hi + 1;
  for (const c of rng.shuffle(clues)) {
    const rest = clues.filter((x) => x !== c);
    if (count(problemFor(rest), small) === cnt) clues = rest;
  }
  if (clues.length > maxClues) return null;
  return { clues, count: cnt };
}

// The clues in a good working order: each step takes the clue that leaves
// the fewest solutions with the ones already used. Returns the order (as
// indexes into `clues`) and the count after each step (capped at `cap`).
function workingOrder(clues, problemFor, cap = 300) {
  const left = clues.map((_, i) => i);
  const used = [];
  const counts = [];
  while (left.length) {
    let best = null;
    for (const i of left) {
      const n = count(problemFor([...used, i].map((j) => clues[j])), cap);
      if (!best || n < best.n) best = { i, n };
      if (n === 1) break;
    }
    used.push(best.i);
    counts.push(best.n);
    left.splice(left.indexOf(best.i), 1);
    if (best.n === 1) break; // anything after this changes nothing
  }
  return { order: used, counts, cap };
}

// "Start with clue 3: it leaves 24 arrangements. Clue 1 cuts that to 6, and
// clue 4 to 2. Clue 2 leaves just one." Opening clues that still leave too
// many to count are folded together. `noun` is the plural ("arrangements").
function narrate({ order, counts, cap }, noun) {
  const n1 = (n) => (n === 1 ? "one" : `${n} ${noun}`);
  let k = 0;
  while (k < order.length - 1 && counts[k] >= cap) k++;
  const first = order.slice(0, k + 1).map((i) => i + 1);
  const firstList = first.length === 1 ? `clue ${first[0]}` : `clues ${first.slice(0, -1).join(", ")} and ${first[first.length - 1]}`;
  const parts = [
    first.length === 1
      ? `Start with ${firstList}: ${counts[k] === 1 ? "it settles everything on its own." : `it leaves ${n1(counts[k])}.`}`
      : `Start with ${firstList}: together they leave ${n1(counts[k])}.`,
  ];
  for (let j = k + 1; j < order.length; j++) {
    parts.push(counts[j] === 1 ? `Clue ${order[j] + 1} leaves just one.` : `Clue ${order[j] + 1} cuts that to ${counts[j]}.`);
  }
  return parts.join(" ");
}

module.exports = { weightedOrder, build, workingOrder, narrate, solve, count };
