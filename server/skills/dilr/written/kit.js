// Small helpers for writing and checking the written sets.
"use strict";

// Every ordering of a list.
function perms(list) {
  if (list.length <= 1) return [list.slice()];
  const out = [];
  list.forEach((x, i) => {
    for (const p of perms([...list.slice(0, i), ...list.slice(i + 1)])) out.push([x, ...p]);
  });
  return out;
}

// Every way to pick one value from each list.
function product(lists) {
  return lists.reduce((acc, l) => acc.flatMap((a) => l.map((x) => [...a, x])), [[]]);
}

// Integers lo..hi.
const range = (lo, hi) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);

// Splits of a total into n parts, each within [lo, hi].
function splits(total, n, lo, hi) {
  return product(Array.from({ length: n }, () => range(lo, hi))).filter((p) => p.reduce((a, b) => a + b, 0) === total);
}

const uniq = (list) => [...new Set(list.map((x) => JSON.stringify(x)))].map((s) => JSON.parse(s));

// Working text: plain strings with { hl } for the line to remember.
const hl = (text) => ({ hl: text });

// A multi item: several questions on one set, each with its options.
function multi({ text, figure, lead, questions }) {
  return {
    format: "multi",
    prompt: { ...(lead ? { lead } : {}), figure, text, questions: questions.map((q) => ({ text: q.text, options: q.options, ...(q.optionFigs ? { optionFigs: q.optionFigs } : {}) })) },
    answer: { indices: questions.map((q) => q.answer) },
  };
}

module.exports = { perms, product, range, splits, uniq, hl, multi };

// A deduction set: a puzzle figure, its clues written twice (as text for the
// student and as `rules` for the checker, one per clue, same order), every
// possible world, and questions whose `calc(solution)` gives the right
// option index. verify() returns what the checker found so the test can
// compare it with the answer key.
//
//   set({ key, level, setup, clues, rules, world, questions, explanation,
//         text?, lead?, state?, board?, unique? })
//
// `unique: false` is for "partway through" sets that ask about the cases
// left rather than one answer; their questions get `calcAll(solutions)`.
function set(def) {
  if (def.rules && def.rules.length !== def.clues.length) throw new Error(`${def.key}: ${def.clues.length} clues, ${def.rules.length} rules`);
  const figure = {
    kind: "puzzle",
    setup: def.setup,
    clues: def.clues,
    ...(def.state ? { state: def.state } : {}),
    ...(def.board ? { board: def.board } : {}),
  };
  const item = multi({
    lead: def.lead,
    figure,
    text: def.text || "Answer from the set.",
    questions: def.questions,
  });
  return {
    key: def.key,
    level: def.level,
    ...item,
    explanation: def.explanation,
    verify() {
      const sols = def.world ? def.world().filter((w) => def.rules.every((r) => r(w))) : null;
      const indices = def.questions.map((q) => {
        if (q.calcAll) return q.calcAll(sols);
        if (q.calc) return sols && sols.length === 1 ? q.calc(sols[0]) : -1;
        if (q.want) return q.types.indexOf(q.want);
        if (q.check) return q.check();
        return null;
      });
      return { solutions: sols ? sols.length : null, unique: def.unique !== false, indices };
    },
  };
}

// A single question set (mcq), for "which grid" items.
function choice({ key, level, lead, text, figure, q, explanation }) {
  return {
    key,
    level,
    format: "mcq",
    prompt: { ...(lead ? { lead } : {}), ...(figure ? { figure } : {}), text: text || q.text, options: q.options, optionFigs: q.optionFigs },
    answer: { index: q.answer },
    explanation,
    verify: () => ({ solutions: null, unique: false, indices: [q.types.indexOf(q.want)] }),
  };
}

module.exports.set = set;
module.exports.choice = choice;

// Cases and certainty: statements sorted into Must, Could and Cannot be
// true. The checker files each statement by how many of the cases left it
// holds in: all of them, some, or none.
const BUCKETS = ["Must be true", "Could be true", "Cannot be true"];
function sort(def) {
  if (def.rules.length !== def.clues.length) throw new Error(`${def.key}: ${def.clues.length} clues, ${def.rules.length} rules`);
  return {
    key: def.key,
    level: def.level,
    format: "buckets",
    prompt: {
      text: def.text || "The clues leave more than one case open. For each statement, is it a must, a could, or a cannot?",
      statements: def.statements.map((s) => s.text),
      buckets: BUCKETS,
      figure: {
        kind: "puzzle",
        setup: def.setup,
        clues: def.clues,
        ...(def.state ? { state: def.state } : {}),
        ...(def.board ? { board: def.board } : {}),
      },
    },
    answer: { buckets: def.statements.map((s) => s.box) },
    explanation: def.explanation,
    verify() {
      const sols = def.world().filter((w) => def.rules.every((r) => r(w)));
      const indices = def.statements.map((s) => {
        const n = sols.filter(s.f).length;
        return n === sols.length ? 0 : n === 0 ? 2 : 1;
      });
      return { solutions: sols.length, unique: false, indices, cases: sols.length };
    },
  };
}
module.exports.sort = sort;
module.exports.BUCKETS = BUCKETS;
