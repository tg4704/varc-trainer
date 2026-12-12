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
const { NAME_SETS, ATTRS, cap, list } = require("./words");

function makeWorld(cfg, rng) {
  const names = rng.pick(NAME_SETS).slice(0, cfg.n);
  const attrs = rng.shuffle(ATTRS).slice(0, cfg.k).map((A) => ({ ...A, values: rng.shuffle(A.values).slice(0, cfg.n).sort() }));
  return { n: cfg.n, k: cfg.k, names, attrs };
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
};

const text = (w, c) => {
  const forms = TYPES[c.t].say(c, w);
  return forms[c.ph % forms.length];
};

function holds(w, sol, c) {
  const get = (p, a) => sol[a][p];
  const T = TYPES[c.t];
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
  for (const c of clues) {
    const T = TYPES[c.t];
    if (T.perPerson) {
      const f = T.perPerson(c);
      for (let p = 0; p < w.n; p++) {
        cons.push({ vars: [cellVar(w, p, c.a), cellVar(w, p, c.b)], test: (arr) => f((pp, a) => arr[cellVar(w, pp, a)], p) });
      }
    } else {
      const f = T.sem(c);
      cons.push({ vars: T.cells(c).map(([p, a]) => cellVar(w, p, a)), test: (arr) => f((pp, a) => arr[cellVar(w, pp, a)]) });
    }
  }
  return { vars, groups, cons };
}

function decode(w, arr) {
  return w.attrs.map((_, a) => [...Array(w.n).keys()].map((p) => arr[cellVar(w, p, a)]));
}

// ── Words around the puzzle ──────────────────────────────────────────────
const PLURAL = { City: "cities", Drink: "drinks", Subject: "subjects", Sport: "sports", Car: "car colours" };
const SINGULAR = { City: "city", Drink: "drink", Subject: "subject", Sport: "sport", Car: "car colour" };

// "Four friends, A, B, C and D, each have a different city and drink. The
// cities are Delhi, … and Pune. The drinks are …"
function setup(w) {
  const head = `${cap(require("./words").NUM[w.n])} friends, ${list(w.names)}, each have a different ${list(w.attrs.map((A) => SINGULAR[A.label]))}.`;
  return [head, ...w.attrs.map((A) => `The ${PLURAL[A.label]} are ${list(A.values)}.`)].join(" ");
}

const board = (w) => ({ kind: "grid", rows: w.names, cols: w.attrs.map((A) => ({ name: A.label, values: A.values })) });

function describe(w, sol) {
  return w.names.map((name, p) => `${name}: ${w.attrs.map((A, a) => A.values[sol[a][p]]).join(", ")}`).join(". ") + ".";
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

module.exports = { TYPES, makeWorld, randomSolution, candidates, holds, text, problem, decode, setup, board, describe, QUESTIONS, givenAway, factText, has };
