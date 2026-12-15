// Grid puzzles (MVP_PLAN.md §5.1): grouping and assignment, CAT's most
// common set. Each of n people has one value in each of k attributes (city,
// drink…), and no two people share a value.
//
// A world is { n, names, attrs: [attribute from words.js, trimmed to n values] }.
// A solution is val[a][p]: the index of person p's value in attribute a.
//
// Clues are about facts: a fact is { p, a, v }, "person p has value v of
// attribute a". The clue types:
//   has, not        one fact, or its negation
//   notTwo          p has neither v nor w (same attribute)
//   link, unlink    whoever has v (attribute a) has / doesn't have w (attribute b)
//   either          exactly one of two facts holds
//   neither         neither of two facts holds (about two people)
//   ifThen          if the first fact holds, so does the second (said as
//                   "if… then", "only if" or "unless", which all mean it)
//
// With an ordered attribute (a day or a floor, cfg.ordered), comparisons
// between two subjects. A subject is a person { p } or whoever has a value
// { a, v } ("the tea drinker"), so a clue can tie two unknown people
// together without naming either:
//   before          s1 comes earlier (lower) than s2
//   next            s2 comes straight after s1
//   apart           s1 and s2 are exactly k apart
//   notNext         s1 and s2 are not next to each other
//   ends            s1 comes first or last
//   countBefore     exactly k of the listed people come before value t
const { NAME_SETS, ATTRS, ORDERED, cap, list } = require("./words");

function makeWorld(cfg, rng) {
  const names = rng.pick(NAME_SETS).slice(0, cfg.n);
  const plain = cfg.ordered ? cfg.k - 1 : cfg.k;
  const attrs = rng.shuffle(ATTRS).slice(0, plain).map((A) => ({ ...A, values: rng.shuffle(A.values).slice(0, cfg.n).sort() }));
  // the ordered attribute comes first, its values in order
  if (cfg.ordered) attrs.unshift({ ...rng.pick(ORDERED), values: undefined });
  if (cfg.ordered) attrs[0].values = ORDERED.find((O) => O.id === attrs[0].id).values.slice(0, cfg.n);
  return { n: cfg.n, k: cfg.k, names, attrs, ord: cfg.ordered ? 0 : -1 };
}

function randomSolution(w, rng) {
  return w.attrs.map(() => rng.shuffle([...Array(w.n).keys()]));
}

const has = (sol, f) => sol[f.a][f.p] === f.v;
const factText = (w, f, neg) => (neg ? w.attrs[f.a].not : w.attrs[f.a].has)(w.names[f.p], w.attrs[f.a].values[f.v]);
const who = (w, a, v, variant) => w.attrs[a].who[variant % 2](w.attrs[a].values[v]);
// "drinks tea", "doesn't drink tea": a fact about whoever, without the name
const pred = (w, a, v, neg) => {
  const t = (neg ? w.attrs[a].not : w.attrs[a].has)("@", w.attrs[a].values[v]);
  return t.replace(/^@ /, "");
};

// Meaning: sem(c) returns (get) => boolean, where get(p, a) reads a cell.
// cells(c, w) lists the cells it reads, as [p, a] pairs.
const isF = (get, f) => get(f.p, f.a) === f.v;
const TYPES = {
  has: { cells: (c) => [[c.f.p, c.f.a]], sem: (c) => (get) => isF(get, c.f), say: (c, w) => [`${cap(factText(w, c.f))}.`] },
  not: { cells: (c) => [[c.f.p, c.f.a]], sem: (c) => (get) => !isF(get, c.f), say: (c, w) => [`${cap(factText(w, c.f, true))}.`] },
  notTwo: {
    cells: (c) => [[c.p, c.a]],
    sem: (c) => (get) => get(c.p, c.a) !== c.v && get(c.p, c.a) !== c.v2,
    say: (c, w) => [`${cap(w.attrs[c.a].neither(w.names[c.p], w.attrs[c.a].values[c.v], w.attrs[c.a].values[c.v2]))}.`],
  },
  link: {
    // split per person when turned into constraints (see problem())
    perPerson: (c) => (get, p) => (get(p, c.a) === c.v) === (get(p, c.b) === c.w),
    say: (c, w) => [`${cap(who(w, c.a, c.v, 0))} ${pred(w, c.b, c.w)}.`, `${cap(who(w, c.b, c.w, 1))} ${pred(w, c.a, c.v)}.`],
  },
  unlink: {
    perPerson: (c) => (get, p) => !(get(p, c.a) === c.v && get(p, c.b) === c.w),
    say: (c, w) => [`${cap(who(w, c.a, c.v, 0))} ${pred(w, c.b, c.w, true)}.`, `${cap(who(w, c.b, c.w, 1))} ${pred(w, c.a, c.v, true)}.`],
  },
  either: {
    cells: (c) => [[c.f.p, c.f.a], [c.g.p, c.g.a]],
    sem: (c) => (get) => isF(get, c.f) !== isF(get, c.g),
    say: (c, w) => {
      // the same value for two people reads naturally as "either A or B"
      if (c.f.a === c.g.a && c.f.v === c.g.v) {
        const t = factText(w, { ...c.f, p: 0 }).replace(w.names[0], `either ${w.names[c.f.p]} or ${w.names[c.g.p]}`);
        return [`${cap(t)}.`];
      }
      return [`Either ${factText(w, c.f)} or ${factText(w, c.g)}, but not both.`];
    },
  },
  neither: {
    cells: (c) => [[c.f.p, c.f.a], [c.g.p, c.g.a]],
    sem: (c) => (get) => !isF(get, c.f) && !isF(get, c.g),
    say: (c, w) => {
      if (c.f.a === c.g.a && c.f.v === c.g.v) {
        const t = factText(w, { ...c.f, p: 0 }).replace(w.names[0], `neither ${w.names[c.f.p]} nor ${w.names[c.g.p]}`);
        return [`${cap(t)}.`];
      }
      return [`${cap(factText(w, c.f, true))}, and ${factText(w, c.g, true)}.`];
    },
  },
  ifThen: {
    cells: (c) => [[c.f.p, c.f.a], [c.g.p, c.g.a]],
    sem: (c) => (get) => !isF(get, c.f) || isF(get, c.g),
    say: (c, w) => [
      `If ${factText(w, c.f)}, then ${factText(w, c.g)}.`,
      `${cap(factText(w, c.f))} only if ${factText(w, c.g)}.`,
      // "A unless B" means "if not B, then A": here, if not g then not f
      `${cap(factText(w, c.f, true))} unless ${factText(w, c.g)}.`,
    ],
  },
  before: { rel: (x, y) => x < y, say: (c, w) => w.attrs[c.o].before(subj(w, c.s1), subj(w, c.s2)) },
  next: { rel: (x, y) => y === x + 1, say: (c, w) => w.attrs[c.o].next(subj(w, c.s1), subj(w, c.s2)) },
  apart: { rel: (x, y, c) => Math.abs(x - y) === c.k, say: (c, w) => w.attrs[c.o].apart(subj(w, c.s1), subj(w, c.s2), c.k) },
  notNext: { rel: (x, y) => Math.abs(x - y) !== 1, say: (c, w) => w.attrs[c.o].notNext(subj(w, c.s1), subj(w, c.s2)) },
  ends: { one: (x, w) => x === 0 || x === w.n - 1, say: (c, w) => w.attrs[c.o].ends(subj(w, c.s1)) },
  countBefore: {
    cells: (c) => c.ps.map((p) => [p, c.o]),
    sem: (c) => (get) => c.ps.filter((p) => get(p, c.o) < c.t).length === c.k,
    say: (c, w) => [`${w.attrs[c.o].countBefore(c.ps.map((p) => w.names[p]), c.k, w.attrs[c.o].values[c.t])}.`],
  },
};

// A subject in words: a name, or "the tea drinker".
const subj = (w, s) => (s.p !== undefined ? w.names[s.p] : who(w, s.a, s.v, 0));
// Who a subject is in a solution (get reads a cell), or -1.
const whoIs = (w, get, s) => {
  if (s.p !== undefined) return s.p;
  for (let p = 0; p < w.n; p++) if (get(p, s.a) === s.v) return p;
  return -1;
};
const isPair = (T) => !!T.rel;
const isOne = (T) => !!T.one;

const text = (w, c) => {
  const forms = TYPES[c.t].say(c, w).map((f) => (/[.]$/.test(f) ? f : `${cap(f)}.`));
  return forms[c.ph % forms.length];
};

const holds = (w, sol, c) => holdsGet(w, (p, a) => sol[a][p], c);

function holdsGet(w, get, c) {
  const T = TYPES[c.t];
  if (isPair(T)) {
    const p1 = whoIs(w, get, c.s1);
    const p2 = whoIs(w, get, c.s2);
    return p1 >= 0 && p2 >= 0 && p1 !== p2 && T.rel(get(p1, c.o), get(p2, c.o), c);
  }
  if (isOne(T)) {
    const p1 = whoIs(w, get, c.s1);
    return p1 >= 0 && T.one(get(p1, c.o), w);
  }
  if (T.perPerson) {
    const f = T.perPerson(c);
    for (let p = 0; p < w.n; p++) if (!f(get, p)) return false;
    return true;
  }
  return T.sem(c)(get);
}

// Every clue of the allowed types true of `sol` (with no `sol`, a set of
// statements that could be made, true or not). Compound clues are sampled,
// not listed in full: there are too many pairs of facts.
function candidates(w, sol, types, rng) {
  const out = [];
  const add = (c) => {
    if (!(c.t in types)) return;
    c.ph = rng.int(0, 5); // which wording to use
    if (!sol || holds(w, sol, c)) out.push(c);
  };
  const facts = [];
  for (let p = 0; p < w.n; p++) for (let a = 0; a < w.k; a++) for (let v = 0; v < w.n; v++) facts.push({ p, a, v });
  for (const f of facts) {
    add({ t: !sol || has(sol, f) ? "has" : "not", f });
  }
  for (let p = 0; p < w.n; p++)
    for (let a = 0; a < w.k; a++)
      for (let v = 0; v < w.n; v++) for (let v2 = v + 1; v2 < w.n; v2++) if (rng.chance(0.5)) add({ t: "notTwo", p, a, v, v2 });
  for (let a = 0; a < w.k; a++)
    for (let b = a + 1; b < w.k; b++)
      for (let v = 0; v < w.n; v++)
        for (let x = 0; x < w.n; x++) {
          const [a1, v1, b1, x1] = rng.chance(0.5) ? [a, v, b, x] : [b, x, a, v];
          add({ t: !sol || sol[a].indexOf(v) === sol[b].indexOf(x) ? "link" : "unlink", a: a1, v: v1, b: b1, w: x1 });
        }
  // compound clues: a sample of pairs of facts about two different people
  const tries = 40 * w.n;
  for (let i = 0; i < tries; i++) {
    const f = rng.pick(facts);
    let g = rng.pick(facts);
    if (g.p === f.p) continue;
    if (rng.chance(0.4)) g = { ...g, a: f.a, v: f.v }; // same value: "either A or B drinks tea"
    const t = rng.pick(["either", "neither", "ifThen"]);
    // "if A drinks tea, B drinks tea" only says A doesn't: keep conditionals
    // across two attributes, where they say something new
    if (t === "ifThen" && f.a === g.a) continue;
    add({ t, f, g });
  }
  // comparisons on the ordered attribute, between people and descriptions
  if (w.ord >= 0) {
    const o = w.ord;
    const subjects = [];
    for (let p = 0; p < w.n; p++) subjects.push({ p });
    for (let a = 0; a < w.k; a++) if (a !== o) for (let v = 0; v < w.n; v++) subjects.push({ a, v });
    const same = (x, y) => x.p !== undefined ? x.p === y.p : x.a === y.a && x.v === y.v;
    for (const s1 of subjects) {
      if (s1.p === undefined || rng.chance(0.5)) add({ t: "ends", o, s1 });
      for (const s2 of subjects) {
        if (same(s1, s2)) continue;
        // a name against a name says one cell outright: keep few of those
        if (s1.p !== undefined && s2.p !== undefined && rng.chance(0.6)) continue;
        add({ t: "before", o, s1, s2 });
        add({ t: "next", o, s1, s2 });
        if (subjects.indexOf(s1) < subjects.indexOf(s2)) {
          for (let k = 1; k < w.n; k++) add({ t: "apart", o, s1, s2, k });
          add({ t: "notNext", o, s1, s2 });
        }
      }
    }
    for (let i = 0; i < 2 * w.n; i++) {
      const ps = rng.shuffle([...Array(w.n).keys()]).slice(0, w.n - 1).sort((x, y) => x - y);
      const t = rng.int(1, w.n - 1);
      const k = sol ? ps.filter((p) => sol[o][p] < t).length : rng.int(1, w.n - 2);
      if (k === 0 || k === ps.length) continue;
      add({ t: "countBefore", o, ps, t, k });
    }
  }
  // the same clue can be sampled twice: keep the first
  const seen = new Set();
  return out.filter((c) => {
    const k = JSON.stringify({ ...c, ph: 0 });
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

// ── The solver's view ────────────────────────────────────────────────────
// One var per cell, person by person, so a clue about one person is checked
// as soon as that person's cells are filled.
const cellVar = (w, p, a) => p * w.k + a;

function problem(w, clues) {
  const vars = [];
  for (let p = 0; p < w.n; p++) for (let a = 0; a < w.k; a++) vars.push({ domain: [...Array(w.n).keys()] });
  const groups = w.attrs.map((_, a) => [...Array(w.n).keys()].map((p) => cellVar(w, p, a)));
  const cons = [];
  const cv = (p, a) => cellVar(w, p, a);
  clues.forEach((c, ci) => {
    const T = TYPES[c.t];
    const push = (vs, test) => cons.push({ vars: vs, test, ci });
    if (isPair(T)) {
      // one small constraint per way of picking the two people, so each is
      // checked as soon as its cells are filled
      const { o, s1, s2 } = c;
      const R = (x, y) => T.rel(x, y, c);
      const ps1 = s1.p !== undefined ? [s1.p] : [...Array(w.n).keys()];
      const ps2 = s2.p !== undefined ? [s2.p] : [...Array(w.n).keys()];
      const isS = (arr, s, p) => s.p !== undefined || arr[cv(p, s.a)] === s.v;
      const sv = (s, p) => (s.p !== undefined ? [] : [cv(p, s.a)]);
      for (const p1 of ps1) {
        for (const p2 of ps2) {
          if (p1 === p2) {
            // one person can't be both subjects
            if (s1.p !== undefined && s2.p !== undefined) push([], () => false);
            else push([...sv(s1, p1), ...sv(s2, p2)], (arr) => !(isS(arr, s1, p1) && isS(arr, s2, p2)));
            continue;
          }
          push([...sv(s1, p1), ...sv(s2, p2), cv(p1, o), cv(p2, o)], (arr) => !(isS(arr, s1, p1) && isS(arr, s2, p2)) || R(arr[cv(p1, o)], arr[cv(p2, o)]));
        }
      }
      // and the described person exists (always true: every value is taken)
      return;
    }
    if (isOne(T)) {
      const { o, s1 } = c;
      if (s1.p !== undefined) push([cv(s1.p, o)], (arr) => T.one(arr[cv(s1.p, o)], w));
      else for (let p = 0; p < w.n; p++) push([cv(p, s1.a), cv(p, o)], (arr) => arr[cv(p, s1.a)] !== s1.v || T.one(arr[cv(p, o)], w));
      return;
    }
    if (T.perPerson) {
      const f = T.perPerson(c);
      for (let p = 0; p < w.n; p++) {
        push([cv(p, c.a), cv(p, c.b)], (arr) => f((pp, a) => arr[cv(pp, a)], p));
      }
    } else {
      const f = T.sem(c);
      push(T.cells(c).map(([p, a]) => cv(p, a)), (arr) => f((pp, a) => arr[cv(pp, a)]));
    }
  });
  return { vars, groups, cons };
}

// The reasoner's view (reason.js): one constraint per clue, over every
// cell it touches, so a clue is read whole the way a student reads it.
function clueCells(w, c) {
  const T = TYPES[c.t];
  const all = (a) => [...Array(w.n).keys()].map((p) => [p, a]);
  if (isPair(T) || isOne(T)) {
    const out = [];
    for (const s of [c.s1, c.s2]) {
      if (!s) continue;
      if (s.p !== undefined) out.push([s.p, c.o]);
      else out.push(...all(s.a), ...all(c.o));
    }
    return out;
  }
  if (T.perPerson) return [...all(c.a), ...all(c.b)];
  return T.cells(c);
}

function reasonProblem(w, clues) {
  const { vars, groups } = problem(w, []);
  const cons = clues.map((c, ci) => ({
    vars: [...new Set(clueCells(w, c).map(([p, a]) => cellVar(w, p, a)))],
    test: (arr) => holdsGet(w, (p, a) => arr[cellVar(w, p, a)], c),
    ci,
  }));
  return { vars, groups, cons };
}

function decode(w, arr) {
  return w.attrs.map((_, a) => [...Array(w.n).keys()].map((p) => arr[cellVar(w, p, a)]));
}

// ── Words around the puzzle ──────────────────────────────────────────────
const PLURAL = { City: "cities", Drink: "drinks", Subject: "subjects", Sport: "sports", Car: "car colours", Day: "days", Floor: "floors" };
const SINGULAR = { City: "city", Drink: "drink", Subject: "subject", Sport: "sport", Car: "car colour", Day: "day", Floor: "floor" };

// "Four friends, A, B, C and D, each have a different city and drink. The
// cities are Delhi, … and Pune. The drinks are …"
function setup(w) {
  const plain = w.attrs.filter((A) => !A.ordered);
  const head = `${cap(require("./words").NUM[w.n])} friends, ${list(w.names)}, each have a different ${list(plain.map((A) => SINGULAR[A.label]))}.`;
  const lines = w.attrs.map((A) => (A.ordered ? A.setup(w.n, A.values) : `The ${PLURAL[A.label]} are ${list(A.values)}.`));
  return [head, ...lines].join(" ");
}

// How the reasoner (reason.js) talks about cells: a var is one person's
// value in one attribute.
function sayer(w) {
  const pa = (v) => [Math.floor(v / w.k), v % w.k];
  const valueName = (a, val) => (w.attrs[a].valueName ? w.attrs[a].valueName(w.attrs[a].values[val]) : w.attrs[a].values[val]);
  return {
    fact: (v, val) => { const [p, a] = pa(v); return factText(w, { p, a, v: val }); },
    not: (v, val) => { const [p, a] = pa(v); return factText(w, { p, a, v: val }, true); },
    name: (v) => { const [p, a] = pa(v); return `${w.names[p]}'s ${SINGULAR[w.attrs[a].label]}`; },
    owner: (v) => w.names[pa(v)[0]],
    clash: (u, v, val) => `${w.names[pa(u)[0]]} and ${w.names[pa(v)[0]]} would both have ${valueName(pa(v)[1], val)}`,
    value: (v, val) => valueName(pa(v)[1], val),
    clue: (ci) => (ci < 0 ? "the setup" : `clue ${ci + 1}`),
  };
}

const board = (w) => ({ kind: "grid", rows: w.names, cols: w.attrs.map((A) => ({ name: A.label, values: A.values })) });

function describe(w, sol) {
  const val = (A, x) => (A.valueName ? A.valueName(A.values[x]) : A.values[x]);
  // with an order, list people in that order
  const people = [...Array(w.n).keys()];
  if (w.ord >= 0) people.sort((p, q) => sol[w.ord][p] - sol[w.ord][q]);
  return people.map((p) => `${w.names[p]}: ${w.attrs.map((A, a) => val(A, sol[a][p])).join(", ")}`).join(". ") + ".";
}

// ── Questions ────────────────────────────────────────────────────────────
function pickOptions(rng, right, pool, n = 4) {
  const wrong = rng.shuffle(pool.filter((x) => x !== right)).slice(0, n - 1);
  const options = rng.shuffle([right, ...wrong]);
  return { options, index: options.indexOf(right) };
}

const QUESTIONS = {
  // "Who drinks tea?"
  whoHas: (w, sol, rng) => {
    const a = rng.int(0, w.k - 1);
    const v = rng.int(0, w.n - 1);
    const p = sol[a].indexOf(v);
    return { kind: "fact", f: { p, a, v }, text: w.attrs[a].askWho(w.attrs[a].values[v]), ...pickOptions(rng, w.names[p], w.names), why: factText(w, { p, a, v }) };
  },
  // "What does Bela drink?"
  whatHas: (w, sol, rng) => {
    const a = rng.int(0, w.k - 1);
    const p = rng.int(0, w.n - 1);
    const v = sol[a][p];
    const A = w.attrs[a];
    return { kind: "fact", f: { p, a, v }, text: A.ask.replace("{P}", w.names[p]), ...pickOptions(rng, A.values[v], A.values), why: factText(w, { p, a, v }) };
  },
  // "Which city is the tea drinker from?"
  linked: (w, sol, rng) => {
    if (w.k < 2) return null;
    const a = rng.int(0, w.k - 1);
    let b = rng.int(0, w.k - 2);
    if (b >= a) b++;
    const v = rng.int(0, w.n - 1);
    const p = sol[a].indexOf(v);
    const x = sol[b][p];
    const A = w.attrs[a];
    const B = w.attrs[b];
    const subject = who(w, a, v, 0);
    const text = B.ask.replace("{P}", subject);
    return { kind: "link", a, v, b, x, p, text, ...pickOptions(rng, B.values[x], B.values), why: `${subject} is ${w.names[p]}, who ${pred(w, b, x)}` };
  },
};

// Too easy if a clue states the asked fact outright.
function givenAway(q, clues) {
  return clues.some((c) => {
    if (q.kind === "fact") return c.t === "has" && c.f.p === q.f.p && c.f.a === q.f.a;
    if (q.kind === "link") return c.t === "link" && ((c.a === q.a && c.v === q.v && c.b === q.b) || (c.b === q.a && c.w === q.v && c.a === q.b));
    return false;
  });
}

module.exports = { TYPES, sayer, reasonProblem, makeWorld, randomSolution, candidates, holds, text, problem, decode, setup, board, describe, QUESTIONS, givenAway, factText, has };
