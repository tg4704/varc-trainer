// Seating puzzles (MVP_PLAN.md §5.1): people in a row or round a table.
//
// A world is { shape: "row" | "circle", S seats, n people, names, facing }
// where facing is "front" (a row, everyone facing the same way, seat 1 on
// their left), "centre" (a circle, all facing in) or "mixed" (a circle, each
// person facing in or out, with exactly `outCount` facing out).
//
// Seats are numbered from 0 here (shown from 1). Round a table, seat 0 is
// the first person's, and seats run clockwise seen from above. Only the
// order matters round a table, so person 0 is always put in seat 0.
//
// Facing the centre, your right hand points to the next seat anticlockwise;
// facing out, clockwise. "B sits second to the right of A" counts from A, in
// A's right direction.
//
// A solution is { pos: [seat of each person], face: ["in" | "out", ...] }.
const { NUM, ORD, cap } = require("./words");

const mod = (x, S) => ((x % S) + S) % S;

function makeWorld(cfg, rng) {
  const names = rng.pick(require("./words").NAME_SETS).slice(0, cfg.n);
  return { shape: cfg.shape, S: cfg.S || cfg.n, n: cfg.n, names, facing: cfg.facing, outCount: 0 };
}

// A random arrangement that fits the world.
function randomSolution(w, rng) {
  let pos;
  if (w.shape === "circle") pos = [0, ...rng.shuffle([...Array(w.S).keys()].slice(1)).slice(0, w.n - 1)];
  else pos = rng.shuffle([...Array(w.S).keys()]).slice(0, w.n);
  let face = new Array(w.n).fill("in");
  if (w.facing === "mixed") {
    // two to four people face out, never all or none
    const k = rng.int(2, Math.min(4, w.n - 2));
    const out = new Set(rng.shuffle([...Array(w.n).keys()]).slice(0, k));
    face = face.map((_, i) => (out.has(i) ? "out" : "in"));
    w.outCount = k;
  }
  return { pos, face };
}

// ── Clues ────────────────────────────────────────────────────────────────
// Each clue type: which people it's about, what it means (sem), and how to
// say it. sem(c, w) returns (pos, face) => boolean, where pos(i) and face(i)
// read person i's seat and facing.

const neighbours = (w, a, b) => (w.shape === "row" ? Math.abs(a - b) === 1 : [1, w.S - 1].includes(mod(a - b, w.S)));
// k seats to q's right (k < 0: to the left), allowing for which way q faces
const rightOf = (w, qPos, qFace, k) => {
  if (w.shape === "row") return qPos + k;
  return mod(qPos + (qFace === "out" ? k : -k), w.S);
};
const kth = (k) => (k === 1 ? "immediately" : `${ORD[k]}`);

const TYPES = {
  atSeat: {
    who: (c) => [c.p],
    sem: (c) => (pos) => pos(c.p) === c.s,
    say: (c, w) => [`${w.names[c.p]} sits in seat ${c.s + 1}.`, `${w.names[c.p]} has seat ${c.s + 1}.`],
  },
  notAtSeat: {
    who: (c) => [c.p],
    sem: (c) => (pos) => pos(c.p) !== c.s,
    say: (c, w) => [`${w.names[c.p]} doesn't sit in seat ${c.s + 1}.`],
  },
  atEnd: {
    who: (c) => [c.p],
    sem: (c, w) => (pos) => pos(c.p) === 0 || pos(c.p) === w.S - 1,
    say: (c, w) => [`${w.names[c.p]} sits at one of the two ends.`, `${w.names[c.p]} sits at an end of the row.`],
  },
  notEnd: {
    who: (c) => [c.p],
    sem: (c, w) => (pos) => pos(c.p) !== 0 && pos(c.p) !== w.S - 1,
    say: (c, w) => [`${w.names[c.p]} doesn't sit at either end.`, `Neither end seat is ${w.names[c.p]}'s.`],
  },
  fromEnd: {
    // k-th seat from the left or right end (k ≥ 2; the end seat itself is atSeat)
    who: (c) => [c.p],
    sem: (c, w) => (pos) => pos(c.p) === (c.side === "left" ? c.k - 1 : w.S - c.k),
    say: (c, w) => [`${w.names[c.p]} sits ${ORD[c.k]} from the ${c.side} end.`],
  },
  leftOf: {
    who: (c) => [c.p, c.q],
    sem: (c) => (pos) => pos(c.p) < pos(c.q),
    say: (c, w) => [`${w.names[c.p]} sits somewhere to the left of ${w.names[c.q]}.`, `${w.names[c.q]} sits somewhere to the right of ${w.names[c.p]}.`],
  },
  // row: p immediately left of q
  immLeft: {
    who: (c) => [c.p, c.q],
    sem: (c) => (pos) => pos(c.q) - pos(c.p) === 1,
    say: (c, w) => [`${w.names[c.p]} sits immediately to the left of ${w.names[c.q]}.`, `${w.names[c.q]} sits immediately to the right of ${w.names[c.p]}.`],
  },
  adjacent: {
    who: (c) => [c.p, c.q],
    sem: (c, w) => (pos) => neighbours(w, pos(c.p), pos(c.q)),
    say: (c, w) => [`${w.names[c.p]} and ${w.names[c.q]} sit next to each other.`, `${w.names[c.p]} sits next to ${w.names[c.q]}.`],
  },
  notAdjacent: {
    who: (c) => [c.p, c.q],
    sem: (c, w) => (pos) => !neighbours(w, pos(c.p), pos(c.q)),
    say: (c, w) => [`${w.names[c.p]} doesn't sit next to ${w.names[c.q]}.`, `${w.names[c.p]} and ${w.names[c.q]} are not neighbours.`],
  },
  // row: exactly k people (or, with empty seats, k seats) between p and q
  between: {
    who: (c) => [c.p, c.q],
    sem: (c) => (pos) => Math.abs(pos(c.p) - pos(c.q)) === c.k + 1,
    say: (c, w) =>
      w.S > w.n
        ? [`There ${c.k > 1 ? "are" : "is"} exactly ${NUM[c.k]} seat${c.k > 1 ? "s" : ""} between ${w.names[c.p]} and ${w.names[c.q]}.`]
        : [
            `Exactly ${NUM[c.k]} ${c.k > 1 ? "people sit" : "person sits"} between ${w.names[c.p]} and ${w.names[c.q]}.`,
            `There ${c.k > 1 ? "are" : "is"} exactly ${NUM[c.k]} ${c.k > 1 ? "people" : "person"} between ${w.names[c.p]} and ${w.names[c.q]}.`,
          ],
  },
  // row with empty seats: no one sits next to p
  alone: {
    who: (c, w) => [...Array(w.n).keys()],
    sem: (c, w) => (pos) => {
      for (let j = 0; j < w.n; j++) if (j !== c.p && Math.abs(pos(j) - pos(c.p)) === 1) return false;
      return true;
    },
    say: (c, w) => [`No one sits next to ${w.names[c.p]}.`, `${w.names[c.p]} has no one sitting beside them.`],
  },
  // circle: p sits k-th to the right (dir 1) or left (dir −1) of q
  side: {
    who: (c) => [c.p, c.q],
    facingOf: (c) => [c.q],
    sem: (c, w) => (pos, face) => pos(c.p) === rightOf(w, pos(c.q), face(c.q), c.dir * c.k),
    say: (c, w) => {
      const side = c.dir > 0 ? "right" : "left";
      if (c.k === 1) return [`${w.names[c.p]} sits immediately to the ${side} of ${w.names[c.q]}.`, `${w.names[c.p]} is ${w.names[c.q]}'s neighbour on the ${side}.`];
      return [`${w.names[c.p]} sits ${kth(c.k)} to the ${side} of ${w.names[c.q]}.`];
    },
  },
  // circle: p is not immediately to q's right (dir 1) or left (dir −1)
  notSide: {
    who: (c) => [c.p, c.q],
    facingOf: (c) => [c.q],
    sem: (c, w) => (pos, face) => pos(c.p) !== rightOf(w, pos(c.q), face(c.q), c.dir),
    say: (c, w) => [`${w.names[c.p]} doesn't sit immediately to the ${c.dir > 0 ? "right" : "left"} of ${w.names[c.q]}.`],
  },
  notOpposite: {
    who: (c) => [c.p, c.q],
    sem: (c, w) => (pos) => mod(pos(c.p) - pos(c.q), w.S) !== w.S / 2,
    say: (c, w) => [`${w.names[c.p]} doesn't sit opposite ${w.names[c.q]}.`],
  },
  opposite: {
    who: (c) => [c.p, c.q],
    sem: (c, w) => (pos) => mod(pos(c.p) - pos(c.q), w.S) === w.S / 2,
    say: (c, w) => [`${w.names[c.p]} sits directly opposite ${w.names[c.q]}.`, `${w.names[c.p]} sits opposite ${w.names[c.q]}.`],
  },
  faces: {
    who: () => [],
    facingOf: (c) => [c.p],
    sem: (c) => (pos, face) => face(c.p) === c.f,
    say: (c, w) => (c.f === "out" ? [`${w.names[c.p]} faces outward.`, `${w.names[c.p]} faces away from the centre.`] : [`${w.names[c.p]} faces the centre.`]),
  },
  sameWay: {
    who: () => [],
    facingOf: (c) => [c.p, c.q],
    sem: (c) => (pos, face) => (face(c.p) === face(c.q)) === c.same,
    say: (c, w) => (c.same ? [`${w.names[c.p]} and ${w.names[c.q]} face the same way.`] : [`${w.names[c.p]} and ${w.names[c.q]} face opposite ways.`]),
  },
};

// Compound clues join two simple ones ("atoms"): if-then, only-if and
// either-or. An atom is a clue object of one of these types.
const ATOMS = { atSeat: 1, atEnd: 1, notEnd: 1, adjacent: 1, notAdjacent: 1, opposite: 1, side: 1, faces: 1 };
const atomText = (w, c) => TYPES[c.t].say(c, w)[0].replace(/[.]$/, "");
Object.assign(TYPES, {
  ifThen: {
    who: (c, w) => [...new Set([...TYPES[c.f.t].who(c.f, w), ...TYPES[c.g.t].who(c.g, w)])],
    facingOf: (c) => [...new Set([...(TYPES[c.f.t].facingOf || (() => []))(c.f), ...(TYPES[c.g.t].facingOf || (() => []))(c.g)])],
    sem: (c, w) => {
      const f = TYPES[c.f.t].sem(c.f, w);
      const g = TYPES[c.g.t].sem(c.g, w);
      return (pos, face) => !f(pos, face) || g(pos, face);
    },
    say: (c, w) => [`If ${atomText(w, c.f)}, then ${atomText(w, c.g)}.`, `${atomText(w, c.f)} only if ${atomText(w, c.g)}.`],
  },
  eitherOr: {
    who: (c, w) => TYPES.ifThen.who(c, w),
    facingOf: (c) => TYPES.ifThen.facingOf(c),
    sem: (c, w) => {
      const f = TYPES[c.f.t].sem(c.f, w);
      const g = TYPES[c.g.t].sem(c.g, w);
      return (pos, face) => f(pos, face) !== g(pos, face);
    },
    say: (c, w) => [`Either ${atomText(w, c.f)} or ${atomText(w, c.g)}, but not both.`],
  },
});

const holds = (w, sol, c) => TYPES[c.t].sem(c, w)((i) => sol.pos[i], (i) => sol.face[i]);
const text = (w, c) => {
  const forms = TYPES[c.t].say(c, w);
  return forms[c.ph % forms.length];
};

// Every clue of the allowed types that is true of `sol` (with no `sol`,
// every one that could be said, true or not). `types` maps a
// type to how much to favour it; ks are the distances allowed for between
// and side clues.
function candidates(w, sol, types, rng) {
  const out = [];
  const add = (c) => {
    if (!(c.t in types)) return;
    c.ph = rng.int(0, 5); // which wording to use
    if (!sol || holds(w, sol, c)) out.push(c);
  };
  const people = [...Array(w.n).keys()];
  for (const p of people) {
    if (w.shape === "row") {
      for (let s = 0; s < w.S; s++) add({ t: s === 0 || s === w.S - 1 || rng.chance(0.5) ? "atSeat" : "notAtSeat", p, s });
      add({ t: "atEnd", p });
      add({ t: "notEnd", p });
      for (const k of [2, 3]) for (const side of ["left", "right"]) if (k <= Math.ceil(w.S / 2)) add({ t: "fromEnd", p, k, side });
      if (w.S > w.n) add({ t: "alone", p });
    }
    if (w.facing === "mixed") add({ t: "faces", p, f: sol ? sol.face[p] : rng.pick(["in", "out"]) });
    for (const q of people) {
      if (q === p) continue;
      if (w.shape === "row") {
        add({ t: "leftOf", p, q });
        add({ t: "immLeft", p, q });
        if (p < q) for (let k = 1; k <= Math.min(4, w.S - 2); k++) add({ t: "between", p, q, k });
      } else {
        for (let k = 1; k <= 3; k++) for (const dir of [1, -1]) add({ t: "side", p, q, k, dir });
        for (const dir of [1, -1]) add({ t: "notSide", p, q, dir });
        if (w.S % 2 === 0 && p < q) add({ t: "opposite", p, q });
        if (w.S % 2 === 0 && p < q) add({ t: "notOpposite", p, q });
        if (w.facing === "mixed" && p < q) add({ t: "sameWay", p, q, same: sol ? sol.face[p] === sol.face[q] : rng.chance(0.5) });
      }
      if (p < q) {
        add({ t: "adjacent", p, q });
        add({ t: "notAdjacent", p, q });
      }
    }
  }
  // compound clues: a sample of pairs of atoms about different people, kept
  // when true (if-then also when its first half is false: that's the clue
  // that only bites once you've ruled something out)
  if ("ifThen" in types || "eitherOr" in types) {
    const atoms = [];
    const take = (c) => { if (c.t in ATOMS) atoms.push(c); };
    for (const c of candidates(w, null, Object.fromEntries(Object.keys(ATOMS).map((t) => [t, 1])), rng)) take(c);
    const people = (c) => new Set(TYPES[c.t].who(c, w).concat((TYPES[c.t].facingOf || (() => []))(c)));
    for (let i = 0; i < 12 * w.n; i++) {
      const f = rng.pick(atoms);
      const g = rng.pick(atoms);
      const pf = people(f);
      if ([...people(g)].some((x) => pf.has(x))) continue;
      add({ t: rng.chance(0.6) ? "ifThen" : "eitherOr", f: { ...f, ph: 0 }, g: { ...g, ph: 0 } });
    }
    // the same pair can come up twice
    const seen = new Set();
    return out.filter((c) => {
      const k = JSON.stringify({ ...c, ph: 0 });
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  }
  return out;
}

// ── The solver's view ────────────────────────────────────────────────────
function layout(w) {
  const mixed = w.facing === "mixed";
  // facings first: there are few ways to choose who faces out, and once
  // they're known every left/right clue can be checked as seats fill in
  return { pv: (i) => (mixed ? w.n + i : i), fv: (i) => (mixed ? i : -1), size: mixed ? 2 * w.n : w.n };
}

function problem(w, clues, opts = {}) {
  const L = layout(w);
  const vars = new Array(L.size);
  const seats = [...Array(w.S).keys()];
  for (let i = 0; i < w.n; i++) {
    vars[L.pv(i)] = { domain: w.shape === "circle" ? (i === 0 ? [0] : seats.slice(1)) : seats };
    if (w.facing === "mixed") vars[L.fv(i)] = { domain: ["in", "out"] };
  }
  const groups = [[...Array(w.n).keys()].map(L.pv)];
  const pos = (a) => (i) => a[L.pv(i)];
  const face = (a) => (i) => (w.facing === "mixed" ? a[L.fv(i)] : "in");
  const cons = clues.map((c, ci) => {
    const T = TYPES[c.t];
    const f = T.sem(c, w);
    const vs = [...T.who(c, w).map(L.pv), ...(w.facing === "mixed" && T.facingOf ? T.facingOf(c).map(L.fv) : [])];
    return { vars: vs, test: (a) => f(pos(a), face(a)), ci };
  });
  if (w.facing === "mixed" && opts.whole) {
    // for the reasoner: the facing count as one rule of the setup
    const fvs = [...Array(w.n).keys()].map(L.fv);
    cons.push({ vars: fvs, test: (a) => fvs.filter((v) => a[v] === "out").length === w.outCount, ci: -1 });
  } else if (w.facing === "mixed") {
    // exactly outCount face out, checked as the facings fill in: never more
    // than outCount so far, and never too few left to reach it
    const fvs = [...Array(w.n).keys()].map(L.fv);
    fvs.forEach((_, j) => {
      const upto = fvs.slice(0, j + 1);
      const left = fvs.length - j - 1;
      cons.push({
        vars: upto,
        test: (a) => {
          let out = 0;
          for (const v of upto) if (a[v] === "out") out++;
          return out <= w.outCount && out + left >= w.outCount;
        },
        ci: -1,
      });
    });
  }
  return { vars, groups, cons };
}

// The reasoner's view (reason.js): already one constraint per clue.
const reasonProblem = (w, clues) => problem(w, clues, { whole: true });

// How the reasoner talks about cells. Round a table, seats are counted
// clockwise from the first person's.
function sayer(w) {
  const L = layout(w);
  const who = (v) => {
    for (let i = 0; i < w.n; i++) if (L.pv(i) === v) return { i, pos: true };
    for (let i = 0; i < w.n; i++) if (L.fv(i) === v) return { i, pos: false };
    return null;
  };
  // facing the centre, clockwise is the first person's left, so seats read
  // the way the clues do: "second to the left of Aman"
  const place = (val) => {
    if (w.shape === "row") return `seat ${val + 1}`;
    if (val * 2 === w.S) return `opposite ${w.names[0]}`;
    if (w.facing === "centre") {
      const [k, side] = val * 2 < w.S ? [val, "left"] : [w.S - val, "right"];
      return `${k === 1 ? "immediately" : ORD[k]} to the ${side} of ${w.names[0]}`;
    }
    return `${NUM[val]} seat${val > 1 ? "s" : ""} clockwise from ${w.names[0]}`;
  };
  const sits = (val) => (w.shape === "row" ? `sits in ${place(val)}` : `sits ${place(val)}`);
  return {
    fact: (v, val) => {
      const x = who(v);
      if (x.pos) return `${w.names[x.i]} ${sits(val)}`;
      return `${w.names[x.i]} ${val === "out" ? "faces outward" : "faces the centre"}`;
    },
    not: (v, val) => {
      const x = who(v);
      if (x.pos) return `${w.names[x.i]} doesn't ${sits(val).replace(/^sits/, "sit")}`;
      return `${w.names[x.i]} ${val === "out" ? "faces the centre" : "faces outward"}`;
    },
    owner: (v) => w.names[who(v).i],
    clash: (u, v) => `${w.names[who(u).i]} and ${w.names[who(v).i]} would need the same seat`,
    name: (v) => {
      const x = who(v);
      return x.pos ? `${w.names[x.i]}'s seat` : `the way ${w.names[x.i]} faces`;
    },
    value: (v, val) => {
      const x = who(v);
      if (!x.pos) return val === "out" ? "outward" : "towards the centre";
      return place(val);
    },
    clue: (ci) => (ci < 0 ? "the setup" : `clue ${ci + 1}`),
  };
}

function decode(w, a) {
  const L = layout(w);
  return {
    pos: [...Array(w.n).keys()].map((i) => a[L.pv(i)]),
    face: [...Array(w.n).keys()].map((i) => (w.facing === "mixed" ? a[L.fv(i)] : "in")),
  };
}

// ── Words around the puzzle ──────────────────────────────────────────────
function setup(w) {
  const who = `${cap(NUM[w.n])} friends, ${require("./words").list(w.names)},`;
  if (w.shape === "row") {
    const empty = w.S - w.n;
    return (
      `${who} sit in a row of ${w.S} seats numbered 1 to ${w.S} from left to right. They all face the same way, with seat 1 on their left.` +
      (empty ? ` ${cap(NUM[empty])} seat${empty > 1 ? "s are" : " is"} empty.` : "")
    );
  }
  if (w.facing === "centre") return `${who} sit around a round table, evenly spaced, all facing the centre.`;
  return `${who} sit around a round table, evenly spaced. ${cap(NUM[w.S - w.outCount])} of them face the centre and ${NUM[w.outCount]} face outward.`;
}

const board = (w) => ({ kind: w.shape, seats: w.S });

// The arrangement in one line, for the working.
function describe(w, sol) {
  if (w.shape === "row") {
    const at = new Array(w.S).fill("empty");
    sol.pos.forEach((s, i) => (at[s] = w.names[i]));
    return `Seats 1 to ${w.S}: ${at.join(", ")}.`;
  }
  const order = [...Array(w.n).keys()].sort((a, b) => sol.pos[a] - sol.pos[b]);
  const label = (i) => (w.facing === "mixed" ? `${w.names[i]} (${sol.face[i] === "out" ? "facing out" : "facing in"})` : w.names[i]);
  return `Clockwise, seen from above: ${order.map(label).join(", ")}.`;
}

// A note on left and right for the working, where it matters.
function sidesNote(w) {
  if (w.shape === "row") return "";
  if (w.facing === "centre") return "Facing the centre, a person's right is the next seat anticlockwise. ";
  return "Facing the centre, your right is anticlockwise; facing out, it's clockwise. ";
}

// How the working starts round a table: where to put the first person.
function startNote(w) {
  if (w.shape !== "circle") return "";
  const how = w.facing === "centre" ? "place everyone else from there" : "count the others clockwise from there";
  return `${sidesNote(w)}Put ${w.names[0]} in any seat and ${how}. `;
}

// ── Questions ────────────────────────────────────────────────────────────
// Each returns { text, options, index, why } or null when it doesn't fit.
// `others` picks wrong options from the people left over.
function pickOptions(rng, right, pool, n = 4) {
  const wrong = rng.shuffle(pool.filter((x) => x !== right)).slice(0, n - 1);
  const options = rng.shuffle([right, ...wrong]);
  return { options, index: options.indexOf(right) };
}

function whoAt(w, sol, s) {
  return sol.pos.indexOf(s);
}

const QUESTIONS = {
  seat: (w, sol, rng) => {
    if (w.shape !== "row") return null;
    const s = rng.pick(sol.pos);
    const p = whoAt(w, sol, s);
    return { kind: "seat", p, text: `Who sits in seat ${s + 1}?`, ...pickOptions(rng, w.names[p], w.names), why: `${w.names[p]} is in seat ${s + 1}` };
  },
  where: (w, sol, rng) => {
    if (w.shape !== "row") return null;
    const p = rng.int(0, w.n - 1);
    const seats = [...Array(w.S).keys()].map((s) => `Seat ${s + 1}`);
    return { kind: "where", p, text: `Which seat is ${w.names[p]}'s?`, ...pickOptions(rng, `Seat ${sol.pos[p] + 1}`, seats), why: `${w.names[p]} sits in seat ${sol.pos[p] + 1}` };
  },
  between: (w, sol, rng) => {
    if (w.shape !== "row") return null;
    const p = rng.int(0, w.n - 1);
    let q = rng.int(0, w.n - 2);
    if (q >= p) q++;
    const [lo, hi] = [Math.min(sol.pos[p], sol.pos[q]), Math.max(sol.pos[p], sol.pos[q])];
    const k = sol.pos.filter((s) => s > lo && s < hi).length;
    const nums = [...Array(w.n - 1).keys()].map(String);
    return {
      kind: "between", p, q,
      text: `How many people sit between ${w.names[p]} and ${w.names[q]}?`,
      ...pickOptions(rng, String(k), nums),
      why: `${k === 0 ? "no one sits" : k === 1 ? "one person sits" : `${NUM[k]} people sit`} between ${w.names[p]} and ${w.names[q]}`,
    };
  },
  right: (w, sol, rng) => {
    const q = rng.int(0, w.n - 1);
    const dir = rng.chance(0.5) ? 1 : -1;
    const k = w.shape === "circle" && rng.chance(0.4) ? 2 : 1;
    const s = rightOf(w, sol.pos[q], sol.face[q], dir * k);
    const p = sol.pos.indexOf(s);
    if (p < 0) return null; // off the end of the row, or an empty seat
    const side = dir > 0 ? "right" : "left";
    const where = k === 1 ? `immediately to the ${side} of` : `second to the ${side} of`;
    return {
      kind: "right", p, q,
      text: `Who sits ${where} ${w.names[q]}?`,
      ...pickOptions(rng, w.names[p], w.names.filter((_, i) => i !== q)),
      why: `${w.names[p]} sits ${where} ${w.names[q]}`,
    };
  },
  opposite: (w, sol, rng) => {
    if (w.shape !== "circle" || w.S % 2) return null;
    const q = rng.int(0, w.n - 1);
    const p = sol.pos.indexOf(mod(sol.pos[q] + w.S / 2, w.S));
    if (p < 0) return null;
    return { kind: "opposite", p, q, text: `Who sits opposite ${w.names[q]}?`, ...pickOptions(rng, w.names[p], w.names.filter((_, i) => i !== q)), why: `${w.names[p]} sits opposite ${w.names[q]}` };
  },
  facing: (w, sol, rng) => {
    if (w.facing !== "mixed") return null;
    const outs = [...Array(w.n).keys()].filter((i) => sol.face[i] === "out");
    const ins = [...Array(w.n).keys()].filter((i) => sol.face[i] === "in");
    const ask = rng.chance(0.5) ? "out" : "in";
    const [one, rest] = ask === "out" ? [outs, ins] : [ins, outs];
    if (rest.length < 3) return null;
    const p = rng.pick(one);
    const opts = [w.names[p], ...rng.shuffle(rest).slice(0, 3).map((i) => w.names[i])];
    const options = rng.shuffle(opts);
    return {
      kind: "facing", p,
      text: ask === "out" ? "Which of these people faces outward?" : "Which of these people faces the centre?",
      options, index: options.indexOf(w.names[p]),
      why: `of the four, only ${w.names[p]} faces ${ask === "out" ? "outward" : "the centre"}`,
    };
  },
};

// A question is too easy if one clue says the same thing outright.
function givenAway(q, clues) {
  return clues.some((c) => {
    if (q.kind === "seat" || q.kind === "where") return c.t === "atSeat" && c.p === q.p;
    if (q.kind === "right") return (c.t === "side" || c.t === "immLeft") && ((c.p === q.p && c.q === q.q) || (c.p === q.q && c.q === q.p));
    if (q.kind === "opposite") return c.t === "opposite" && [c.p, c.q].includes(q.p) && [c.p, c.q].includes(q.q);
    if (q.kind === "between") return c.t === "between" && [c.p, c.q].includes(q.p) && [c.p, c.q].includes(q.q);
    if (q.kind === "facing") return c.t === "faces" && c.p === q.p;
    return false;
  });
}

module.exports = { TYPES, ATOMS, sayer, startNote, reasonProblem, layout, makeWorld, randomSolution, candidates, holds, text, problem, decode, setup, board, describe, sidesNote, QUESTIONS, givenAway, rightOf, mod };
