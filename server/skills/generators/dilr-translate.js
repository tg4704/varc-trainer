// dilr-translate: Translate the clue (MVP_PLAN.md §5.1). One clue in
// English; pick the picture or rule that says the same thing. The wrong
// options are the usual misreadings.
//
//   L1  a seat in a row, counted from an end                    par 10s
//   L2  pairs: immediately, somewhere, k between, next to        par 12s
//   L3  neither, not both, exactly one, at least one             par 15s
//   L4  if, only if, unless, if and only if                      par 20s
//   L5  round a table, facing in or out                          par 25s
//
// Every option is checked against the clue's meaning here in code: seat
// pictures by placing the people, rules by their truth table, so exactly one
// option can be right.
const { NAME_SETS, ORD, NUM } = require("../dilr/words");

const PARS = [10, 12, 15, 20, 25];
const ini = (name) => name[0];

function people(rng, k) {
  const names = rng.pick(NAME_SETS);
  const idx = rng.shuffle([...Array(6).keys()]).slice(0, k).sort((a, b) => a - b);
  return idx.map((i) => names[i]);
}

function options4(rng, right, wrongs) {
  const opts = rng.shuffle([right, ...rng.shuffle(wrongs).slice(0, 3)]);
  return { opts, index: opts.indexOf(right) };
}

// ── L1: a seat counted from an end ──────────────────────────────────────
function seatInRow(rng) {
  const n = rng.pick([5, 6, 7]);
  const [P] = people(rng, 1);
  const side = rng.pick(["left", "right"]);
  const k = rng.int(1, 3);
  const s = side === "left" ? k - 1 : n - k;
  const middle = n % 2 === 1 && rng.chance(0.2);
  const target = middle ? (n - 1) / 2 : s;
  const clue = middle
    ? `${P} sits in the middle seat.`
    : k === 1
      ? `${P} sits at the ${side} end.`
      : `${P} sits ${ORD[k]} from the ${side} end.`;
  // misreadings: counting from the other end, off by one either way
  const wrongSeats = new Set([n - 1 - target, target + (side === "left" ? 1 : -1), target - (side === "left" ? 1 : -1), n - 1 - target + (side === "left" ? -1 : 1)]);
  wrongSeats.delete(target);
  const wrong = [...wrongSeats].filter((x) => x >= 0 && x < n);
  const { opts, index } = options4(rng, target, wrong);
  const fig = (seat) => ({ kind: "seats", shape: "row", n, at: { [ini(P)]: seat } });
  return {
    key: `t1:${n}:${clue.length}:${target}`,
    lead: `${n} seats in a row, numbered 1 to ${n} from left to right. Everyone faces the same way, with seat 1 on their left. Which picture matches the clue?`,
    clue,
    options: opts.map((x) => `Seat ${x + 1} of ${n}`),
    optionFigs: opts.map(fig),
    index,
    explanation: [
      middle ? `With ${n} seats, the middle one has ${(n - 1) / 2} seats on each side: ` : k === 1 ? `The ${side} end is the last seat on that side: ` : `Count from the ${side} end, with the end seat as first: `,
      { hl: `${P} is in seat ${target + 1}` },
      `. The usual slips are counting from the wrong end and being off by one.`,
    ],
  };
}

// ── L2: two people in a row ─────────────────────────────────────────────
// A pattern is a picture: the two people `gap` seats apart (−1 = any gap,
// shown as dots), in one order or either.
const PAT = {
  imm: (a, b) => ({ text: `${a} ${b}`, at: [0, 1], gap: 0, either: false }),
  some: (a, b) => ({ text: `${a} … ${b}`, at: [0, 2], gap: -1, either: false }),
  gapEither: (a, b, k) => ({ text: `${a} ${"_ ".repeat(k)}${b}, either way round`, at: [0, k + 1], gap: k, either: true }),
  gapOne: (a, b, k) => ({ text: `${a} ${"_ ".repeat(k)}${b}`, at: [0, k + 1], gap: k, either: false }),
};
const patFig = (p, a, b) => {
  const fig = { kind: "seats", shape: "row", n: p.at[1] + 1, at: { [a]: p.at[0], [b]: p.at[1] } };
  if (p.gap < 0) fig.gaps = true;
  if (p.either) fig.either = true;
  return fig;
};
// does a placement (positions of a and b in a long row) fit the pattern?
const fitsPat = (p, pa, pb) => {
  const d = pb - pa;
  if (p.gap < 0) return d > 0;
  if (p.either) return Math.abs(d) === p.gap + 1;
  return d === p.gap + 1;
};

function pairInRow(rng) {
  const [A, B] = people(rng, 2);
  const [a, b] = [ini(A), ini(B)];
  const kind = rng.pick(["imm", "immR", "some", "between", "next"]);
  let clue, right, wrongs, sem, why;
  if (kind === "imm" || kind === "immR") {
    clue = kind === "imm" ? `${A} sits immediately to the left of ${B}.` : `${B} sits immediately to the right of ${A}.`;
    right = PAT.imm(a, b);
    wrongs = [PAT.imm(b, a), PAT.some(a, b), PAT.gapEither(a, b, 0), PAT.gapOne(a, b, 1)];
    sem = (pa, pb) => pb - pa === 1;
    why = `"Immediately" means no seat between them, and the order is fixed: ${a} then ${b}.`;
  } else if (kind === "some") {
    clue = rng.chance(0.5) ? `${A} sits somewhere to the left of ${B}.` : `${B} sits somewhere to the right of ${A}.`;
    right = PAT.some(a, b);
    wrongs = [PAT.imm(a, b), PAT.some(b, a), PAT.gapOne(a, b, 1), PAT.gapEither(a, b, 1)];
    sem = (pa, pb) => pb > pa;
    why = `"Somewhere" allows any gap, even none. Only the order is fixed.`;
  } else if (kind === "between") {
    const k = rng.int(1, 3);
    clue = `Exactly ${NUM[k]} ${k > 1 ? "people sit" : "person sits"} between ${A} and ${B}.`;
    right = PAT.gapEither(a, b, k);
    wrongs = [PAT.gapOne(a, b, k), PAT.gapEither(a, b, k - 1), PAT.gapEither(a, b, k + 1), PAT.gapOne(b, a, k + 1)];
    sem = (pa, pb) => Math.abs(pb - pa) === k + 1;
    why = `${NUM[k][0].toUpperCase() + NUM[k].slice(1)} between means the pair is ${k + 1} seats apart, and the clue doesn't say who is on the left.`;
  } else {
    clue = rng.chance(0.5) ? `${A} and ${B} sit next to each other.` : `${A} sits next to ${B}.`;
    right = PAT.gapEither(a, b, 0);
    wrongs = [PAT.imm(a, b), PAT.imm(b, a), PAT.gapEither(a, b, 1), PAT.some(a, b)];
    sem = (pa, pb) => Math.abs(pb - pa) === 1;
    why = `"Next to" fixes the gap but not the order: either can be on the left.`;
  }
  // keep wrong options that really are wrong, and differ from each other
  const ok = (p) => {
    // a pattern matches the clue if it allows exactly the same placements
    for (let pa = 0; pa < 9; pa++) for (let pb = 0; pb < 9; pb++) if (pa !== pb && fitsPat(p, pa, pb) !== sem(pa, pb)) return false;
    return true;
  };
  wrongs = wrongs.filter((p, i) => !ok(p) && wrongs.findIndex((q) => q.text === p.text) === i && p.text !== right.text);
  const { opts, index } = options4(rng, right, wrongs);
  return {
    key: `t2:${kind}:${a}${b}:${right.text.length}`,
    lead: `A row of seats, everyone facing the same way, left as they see it. Which picture matches the clue?`,
    clue,
    options: opts.map((p) => p.text),
    optionFigs: opts.map((p) => patFig(p, a, b)),
    index,
    explanation: [`${why} `, { hl: `It's ${right.text}` }, `.`],
    check: ok(right),
  };
}

// ── L3 and L4: rules about two people being picked ──────────────────────
// A rule is a truth table over (A picked, B picked): rows TT, TF, FT, FF.
const T = {
  both: [1, 0, 0, 0],
  neither: [0, 0, 0, 1],
  notBoth: [0, 1, 1, 1],
  exactlyOne: [0, 1, 1, 0],
  atLeastOne: [1, 1, 1, 0],
  aToB: [1, 0, 1, 1],
  bToA: [1, 1, 0, 1],
  same: [1, 0, 0, 1],
};
const same = (x, y) => x.every((v, i) => v === y[i]);

// How to write each rule on the rough sheet. ✓ is picked, ✗ is left out.
function notations(a, b) {
  return [
    { t: T.both, s: `${a} ✓ and ${b} ✓` },
    { t: T.neither, s: `${a} ✗ and ${b} ✗` },
    { t: T.notBoth, s: `At most one of ${a}, ${b} ✓` },
    { t: T.exactlyOne, s: `Exactly one of ${a}, ${b} ✓` },
    { t: T.atLeastOne, s: `At least one of ${a}, ${b} ✓` },
    { t: T.aToB, s: `${a} ✓ → ${b} ✓`, arrow: true },
    { t: T.aToB, s: `${b} ✗ → ${a} ✗`, arrow: true, contra: true },
    { t: T.bToA, s: `${b} ✓ → ${a} ✓`, arrow: true },
    { t: T.bToA, s: `${a} ✗ → ${b} ✗`, arrow: true, contra: true },
    { t: T.atLeastOne, s: `${b} ✗ → ${a} ✓`, arrow: true },
    { t: T.notBoth, s: `${a} ✓ → ${b} ✗`, arrow: true },
    { t: T.same, s: `${a} ✓ ↔ ${b} ✓`, arrow: true },
  ];
}

function plainRule(rng) {
  const [A, B] = people(rng, 2);
  const forms = [
    { t: T.neither, say: `Neither ${A} nor ${B} is picked.`, why: `"Neither… nor" rules both out.` },
    { t: T.notBoth, say: `${A} and ${B} are not both picked.`, why: `"Not both" still allows one of them, or neither.` },
    { t: T.notBoth, say: `${A} and ${B} can't both be picked.`, why: `"Can't both" still allows one of them, or neither.` },
    { t: T.exactlyOne, say: `Either ${A} or ${B} is picked, but not both.`, why: `"But not both" makes it exactly one.` },
    { t: T.atLeastOne, say: `At least one of ${A} and ${B} is picked.`, why: `"At least one" allows both.` },
    { t: T.atLeastOne, say: `${A} or ${B} is picked, or both are.`, why: `"Or both" makes it at least one.` },
  ];
  return ruleItem(rng, 3, A, B, rng.pick(forms), (n) => !n.arrow);
}

function conditional(rng) {
  const [A, B] = people(rng, 2);
  const forms = [
    { t: T.aToB, say: `If ${A} is picked, ${B} is picked.`, why: `"If ${A}, then ${B}" puts ${A} on the left of the arrow.` },
    { t: T.aToB, say: `${A} is picked only if ${B} is picked.`, why: `"Only if" points forward: ${A} needs ${B}, so ${A} ✓ → ${B} ✓.` },
    { t: T.aToB, say: `${A} isn't picked unless ${B} is.`, why: `"Not ${A} unless ${B}" means ${A} needs ${B}: ${A} ✓ → ${B} ✓.` },
    { t: T.aToB, say: `${B} is picked whenever ${A} is.`, why: `"Whenever ${A}" puts ${A} on the left of the arrow.` },
    { t: T.bToA, say: `${A} is picked if ${B} is picked.`, why: `"${A} if ${B}" puts ${B} on the left: ${B} ✓ → ${A} ✓. Reading it as ${A} → ${B} is the classic slip.` },
    { t: T.atLeastOne, say: `${A} is picked unless ${B} is.`, why: `"${A} unless ${B}" means if ${B} is out, ${A} is in. So at least one of them is picked.` },
    { t: T.notBoth, say: `If ${A} is picked, ${B} is not.`, why: `This rules out only the case where both are picked.` },
    { t: T.same, say: `${A} is picked if and only if ${B} is.`, why: `"If and only if" ties them: both in or both out.` },
  ];
  return ruleItem(rng, 4, A, B, rng.pick(forms), (n) => n.arrow);
}

function ruleItem(rng, level, A, B, form, allowed) {
  const [a, b] = [ini(A), ini(B)];
  const all = notations(a, b).filter(allowed);
  const rights = all.filter((n) => same(n.t, form.t));
  // L4 sometimes shows the right rule as its contrapositive
  const right = level === 4 && rng.chance(0.35) && rights.find((n) => n.contra) ? rights.find((n) => n.contra) : rights.find((n) => !n.contra) || rights[0];
  // wrong options: different truth tables, none equal to each other
  const wrong = [];
  for (const n of rng.shuffle(all)) {
    if (same(n.t, form.t) || wrong.some((w) => same(w.t, n.t))) continue;
    wrong.push(n);
  }
  const { opts, index } = options4(rng, right, wrong);
  const plain = rights.find((n) => !n.contra);
  const explanation = right.contra
    ? [`${form.why}${form.why.includes("→") ? "" : ` That's ${plain.s}.`} Flip it and swap ✓ for ✗ on both sides (the contrapositive) and it's the same rule: `, { hl: right.s }, `.`]
    : [`${form.why} `, { hl: right.s }, `.`];
  return {
    key: `t${level}:${form.say.length}:${a}${b}:${right.s.length}`,
    lead: `Some of a group are picked for a team. ✓ means picked and ✗ means left out. Which rule says the same as the clue?`,
    clue: form.say,
    options: opts.map((n) => n.s),
    index,
    explanation,
  };
}

// ── L5: round a table ───────────────────────────────────────────────────
// Seat 0 is at the bottom of the picture; seats run clockwise.
function roundTable(rng) {
  const n = rng.pick([6, 8]);
  const [A, B, C] = people(rng, 3);
  const [a, b, c] = [ini(A), ini(B), ini(C)];
  const out = rng.chance(0.4);
  const dir = rng.pick([1, -1]); // 1 = right
  const k = rng.int(1, 3);
  const cw = (out ? 1 : -1) * dir; // clockwise steps for "right" when facing out
  const at = (steps) => ((steps % n) + n) % n;
  const bSeat = at(cw * k);
  const side = dir > 0 ? "right" : "left";
  const where = k === 1 ? `immediately to the ${side} of` : `${ORD[k]} to the ${side} of`;
  const compound = rng.chance(0.4);
  const facing = out ? `${A} faces outward. ` : "";
  let clue = `${facing}${B} sits ${where} ${A}.`;
  const right = { [a]: 0, [b]: bSeat };
  if (compound) {
    clue = `${facing}${B} sits ${where} ${A}, and ${C} sits opposite ${B}.`;
    right[c] = at(bSeat + n / 2);
  }
  // misreadings: the other direction, one seat short, one seat too far
  const variants = [
    { [b]: at(-cw * k) },
    { [b]: at(cw * (k - 1 || k + 2)) },
    { [b]: at(cw * (k + 1)) },
    { [b]: at(-cw * (k + 1)) },
  ].map((v) => {
    const pos = { [a]: 0, ...v };
    if (compound) pos[c] = at(pos[b] + n / 2);
    return pos;
  });
  const label = (pos) => {
    const steps = pos[b];
    const desc = steps <= n / 2 ? `${steps} clockwise` : `${n - steps} anticlockwise`;
    return `${b} ${desc} from ${a}${compound ? `, ${c} opposite ${b}` : ""}`;
  };
  const fig = (pos) => {
    const f = { kind: "seats", shape: "circle", n, at: pos };
    if (out) f.facing = { [a]: "out" };
    return f;
  };
  const key = (pos) => JSON.stringify(pos);
  const wrongs = variants.filter((v, i) => key(v) !== key(right) && variants.findIndex((x) => key(x) === key(v)) === i && v[b] !== 0);
  const { opts, index } = options4(rng, right, wrongs);
  const rule = out ? `Facing outward, ${A}'s right is clockwise and left is anticlockwise.` : `Facing the centre, ${A}'s right is anticlockwise and left is clockwise.`;
  return {
    key: `t5:${n}:${out ? 1 : 0}${dir}${k}${compound ? 1 : 0}:${a}${b}`,
    lead: `${NUM[n][0].toUpperCase() + NUM[n].slice(1)} people sit evenly round a table${out ? "" : ", facing the centre unless the clue says otherwise"}. In each picture, seats run clockwise from ${a} at the bottom. Which picture matches?`,
    clue,
    options: opts.map(label),
    optionFigs: opts.map(fig),
    index,
    explanation: [`${rule} Count from ${A}: `, { hl: label(right) }, compound ? `, and ${C} is ${n / 2} seats round from ${B}.` : `.`],
  };
}

const MAKERS = [seatInRow, pairInRow, plainRule, conditional, roundTable];

function generate(level, rng) {
  const it = MAKERS[level - 1](rng);
  const prompt = { text: it.clue, lead: it.lead, options: it.options };
  if (it.optionFigs) prompt.optionFigs = it.optionFigs;
  return { key: it.key.slice(0, 40), format: "mcq", prompt, answer: { index: it.index }, explanation: it.explanation };
}

// The technique card (techniques.js merges it in). Examples name seeds.
const CARD = {
  intro: "Most DILR slips happen before any working starts, with a clue read the wrong way round. Turn each clue into a mark on your rough sheet, and check the mark says no more and no less than the words.",
  levels: [
    { title: "Seats counted from an end", how: "The end seat counts as first. Count from the end the clue names. In a row of n seats, kth from the right is seat n − k + 1.", ex: ["seed:1"] },
    { title: "Two people in a row", how: "Immediately fixes the order and leaves no gap. Somewhere fixes only the order. Next to, and k people between, fix the gap but not the order, so draw it both ways round.", ex: ["seed:11", "seed:5"] },
    { title: "Neither, not both, at least one", how: "Not both allows one of them or neither. Either… or…, but not both, means exactly one. At least one, or 'or both', allows both. Neither… nor rules both out.", ex: ["seed:1"] },
    { title: "If, only if, unless", how: "'If A, then B' and 'A only if B' both give A ✓ → B ✓. 'A if B' runs the other way. 'A unless B' means at least one of them. Flip an arrow and swap ✓ for ✗ on both sides and it's the same rule.", ex: ["seed:10", "seed:5"] },
    { title: "Round a table", how: "Facing the centre, a person's right is the next seat anticlockwise. Facing out, it's clockwise. Count from the person the clue is about, then place anyone tied to them, like whoever sits opposite.", ex: ["seed:9"] },
  ],
};

module.exports = { id: "dilr-translate", pars: PARS, generate, card: CARD, T, notations };
