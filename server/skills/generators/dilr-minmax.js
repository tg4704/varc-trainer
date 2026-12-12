// dilr-minmax: Min-max reasoning (MVP_PLAN.md §5.1). Typed whole-number
// answers: the most or the least one number can be.
//
//   L1  one rule: every share at least m, or at most m, or only the total  par 30s
//   L2  all shares different                                               par 45s
//   L3  people in a set order, with limits on some of them                  par 60s
//   L4  overlaps of 2 or 3 groups                                          par 75s
//   L5  averages: the average gives the total, then push to one side       par 90s
//
// L1, L2, L3 and L5 are distributions: k shares in rank order (x[0] the
// largest), each within its own bounds, adding up to a total. extreme()
// finds the most or least one share can be, exactly, and every worked line
// is checked against it before an item is used. L4 builds its answer from
// the counting argument plus an arrangement that reaches it. The test file
// checks every answer again by brute force.

const PARS = [30, 45, 60, 75, 90];

const sum = (xs) => xs.reduce((s, x) => s + x, 0);
const plus = (xs) => xs.join(" + ");
const and = (xs) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);
const seq = (a, n, step) => Array.from({ length: n }, (_, i) => a + i * step);

function item(key, text, value, explanation, suffix) {
  return {
    key,
    format: "tita-number",
    prompt: suffix ? { text, sentence: true, suffix } : { text, sentence: true },
    answer: { value },
    explanation,
  };
}

// ── the distribution solver ──
// A model: { k, total, lo: [k], hi: [k], diff, r, want }. Shares run from
// the largest (rank 0) down; x[i] ≥ x[i + 1], or > when diff. The question
// is the most (want "max") or least ("min") that rank r can be.
function dist({ k, total, lo = 0, hi = total, diff = false, r, want, pin = {} }) {
  const los = Array(k).fill(lo);
  const his = Array(k).fill(hi);
  for (const [i, b] of Object.entries(pin)) {
    if (b.lo !== undefined) los[i] = b.lo;
    if (b.hi !== undefined) his[i] = b.hi;
  }
  return { k, total, lo: los, hi: his, diff, r, want };
}

// With rank r fixed at v: the least and most each rank can be. Every total
// between sum(min) and sum(max) can be reached (raise the top-most share
// that is below its most, one at a time), so ok is exact.
function spans(m, v) {
  const { k, lo, hi, r } = m;
  const d = m.diff ? 1 : 0;
  const min = Array(k);
  const max = Array(k);
  for (let i = k - 1; i >= 0; i--) {
    min[i] = i < k - 1 ? Math.max(lo[i], min[i + 1] + d) : lo[i];
    if (i === r) min[i] = Math.max(min[i], v);
  }
  for (let i = 0; i < k; i++) {
    max[i] = i > 0 ? Math.min(hi[i], max[i - 1] - d) : hi[i];
    if (i === r) max[i] = Math.min(max[i], v);
  }
  const ok = min.every((x, i) => x <= max[i]) && sum(min) <= m.total && m.total <= sum(max);
  return { min, max, ok };
}

function extreme(m) {
  const top = Math.min(m.hi[m.r], m.total);
  const bottom = m.lo[m.r];
  if (m.want === "max") {
    for (let v = top; v >= bottom; v--) if (spans(m, v).ok) return v;
  } else {
    for (let v = bottom; v <= top; v++) if (spans(m, v).ok) return v;
  }
  return null;
}

// One arrangement with rank r at v: start from the least of everything and
// hand out what's left from the top down.
function witness(m, v) {
  const { min, max } = spans(m, v);
  const x = min.slice();
  let extra = m.total - sum(x);
  for (let i = 0; i < m.k && extra > 0; i++) {
    const add = Math.min(extra, max[i] - x[i]);
    x[i] += add;
    extra -= add;
  }
  return x;
}

// ── L1, L2: shares with no names ──
const SHARES = [
  {
    unit: "marbles", one: "box", many: "boxes", top: "the fullest box", bottom: "the emptiest box",
    setup: (n, k) => `${n} marbles are put into ${k} boxes.`,
    atLeast: (m) => `Every box gets at least ${m}.`,
    atMost: (m) => `No box gets more than ${m}.`,
    diff: "No two boxes get the same number.",
    topMax: "What is the largest number of marbles one box can get?",
    topMin: "What is the smallest number of marbles the fullest box can have?",
    botMax: "What is the largest number of marbles the emptiest box can have?",
    botMin: "What is the smallest number of marbles a box can get?",
  },
  {
    unit: "books", one: "shelf", many: "shelves", top: "the fullest shelf", bottom: "the emptiest shelf",
    setup: (n, k) => `A librarian puts ${n} books on ${k} shelves.`,
    atLeast: (m) => `Every shelf gets at least ${m} books.`,
    atMost: (m) => `No shelf takes more than ${m} books.`,
    diff: "No two shelves hold the same number of books.",
    topMax: "What is the largest number of books one shelf can hold?",
    topMin: "What is the smallest number of books the fullest shelf can hold?",
    botMax: "What is the largest number of books the emptiest shelf can hold?",
    botMin: "What is the smallest number of books a shelf can hold?",
  },
  {
    unit: "sweets", one: "child", many: "children", top: "the child with the most", bottom: "the child with the fewest",
    setup: (n, k) => `${n} sweets are shared among ${k} children.`,
    atLeast: (m) => `Each child gets at least ${m}.`,
    atMost: (m) => `No child gets more than ${m}.`,
    diff: "No two children get the same number.",
    topMax: "What is the largest number of sweets one child can get?",
    topMin: "What is the smallest number of sweets the child with the most can have?",
    botMax: "What is the largest number of sweets the child with the fewest can have?",
    botMin: "What is the smallest number of sweets a child can get?",
  },
  {
    unit: "trainees", one: "city", many: "cities", top: "the city with the most", bottom: "the city with the fewest",
    setup: (n, k) => `A company sends ${n} new trainees to its offices in ${k} cities.`,
    atLeast: (m) => `Every city gets at least ${m}.`,
    atMost: (m) => `No city gets more than ${m}.`,
    diff: "No two cities get the same number.",
    topMax: "What is the largest number of trainees one city can get?",
    topMin: "What is the smallest number of trainees the city with the most can get?",
    botMax: "What is the largest number of trainees the city with the fewest can get?",
    botMin: "What is the smallest number of trainees a city can get?",
  },
  {
    unit: "runs", one: "batter", many: "batters", top: "the top scorer", bottom: "the lowest scorer",
    setup: (n, k) => `In a match, ${k} batters score ${n} runs between them.`,
    atLeast: (m) => `Each of them scores at least ${m}.`,
    atMost: (m) => `Nobody scores more than ${m}.`,
    diff: "No two of them score the same.",
    topMax: "What is the highest score any one of them can make?",
    topMin: "What is the lowest the top score can be?",
    botMax: "What is the highest the lowest score can be?",
    botMin: "What is the lowest score any one of them can make?",
  },
  {
    unit: "students", one: "hall", many: "halls", top: "the fullest hall", bottom: "the emptiest hall",
    setup: (n, k) => `${n} students sit an exam in ${k} halls.`,
    atLeast: (m) => `Every hall has at least ${m} students.`,
    atMost: (m) => `No hall seats more than ${m}.`,
    diff: "No two halls have the same number of students.",
    topMax: "What is the largest number of students one hall can have?",
    topMin: "What is the smallest number of students the fullest hall can have?",
    botMax: "What is the largest number of students the emptiest hall can have?",
    botMin: "What is the smallest number of students a hall can have?",
  },
];

const shares = (xs) => and(xs.map(String));

// L1: one rule
function oneRule(rng) {
  const s = rng.pick(SHARES);
  const kind = rng.int(0, 3);
  const k = rng.int(3, 6);
  if (kind === 0) {
    // every share at least m: the most one can get
    const m = rng.int(1, 8);
    const N = k * m + rng.int(8, 36);
    const model = dist({ k, total: N, lo: m, r: 0, want: "max" });
    const rest = (k - 1) * m;
    const v = N - rest;
    return {
      model,
      v,
      item: item(`m1a:${N}:${k}:${m}`, `${s.setup(N, k)} ${s.atLeast(m)} ${s.topMax}`, v, [
        `Give the other ${k - 1} ${s.many} as few as allowed, ${m} each: ${k - 1} × ${m} = ${rest}. That leaves `,
        { hl: `${N} − ${rest} = ${v}` },
        ` for one ${s.one}.`,
      ], s.unit),
    };
  }
  if (kind === 1) {
    // every share at most M: the least one can get
    const M = rng.int(8, 20);
    const v = rng.int(1, M - 2);
    const rest = (k - 1) * M;
    const N = rest + v;
    const model = dist({ k, total: N, hi: M, r: k - 1, want: "min" });
    return {
      model,
      v,
      item: item(`m1b:${N}:${k}:${M}`, `${s.setup(N, k)} ${s.atMost(M)} ${s.botMin}`, v, [
        `Fill the other ${k - 1} ${s.many} to the limit, ${M} each: ${k - 1} × ${M} = ${rest}. That still leaves `,
        { hl: `${N} − ${rest} = ${v}` },
        ` for the last ${s.one}.`,
      ], s.unit),
    };
  }
  // only the total: spread as evenly as possible
  let N;
  do N = rng.int(2 * k + 1, 9 * k); while (N % k === 0);
  const fl = Math.floor(N / k);
  const rem = N - fl * k;
  // the even spread shows both answers: rem of them get one more than the rest
  const even = Array.from({ length: k }, (_, i) => (i < rem ? fl + 1 : fl));
  if (kind === 2) {
    const v = fl + 1;
    const model = dist({ k, total: N, r: 0, want: "min" });
    return {
      model,
      v,
      item: item(`m1c:${N}:${k}`, `${s.setup(N, k)} ${s.topMin}`, v, [
        `Spread them as evenly as you can. ${N} ÷ ${k} is ${fl} with ${rem} left over. If every ${s.one} had ${fl} or fewer, that covers only ${k} × ${fl} = ${k * fl}. So `,
        { hl: `${s.top} has at least ${fl} + 1 = ${v}` },
        `, for example ${shares(even)}.`,
      ], s.unit),
    };
  }
  const v = fl;
  const model = dist({ k, total: N, r: k - 1, want: "max" });
  return {
    model,
    v,
    item: item(`m1d:${N}:${k}`, `${s.setup(N, k)} ${s.botMax}`, v, [
      `Spread them as evenly as you can. ${N} ÷ ${k} is ${fl} with ${rem} left over. If every ${s.one} had ${fl + 1} or more, that needs ${k} × ${fl + 1} = ${k * (fl + 1)}, more than ${N}. So `,
      { hl: `${s.bottom} has at most ${v}` },
      `, for example ${shares(even)}.`,
    ], s.unit),
  };
}

// "x − 1, x − 2 and x − 3"
const offsets = (n, sign) => and(seq(1, n, 1).map((j) => `x ${sign} ${j}`));

// L2: all shares different
function allDifferent(rng) {
  const s = rng.pick(SHARES);
  const kind = rng.int(0, 3);
  const k = rng.int(3, 6);
  const T = (k * (k - 1)) / 2; // 1 + 2 + ... + (k − 1)
  if (kind === 0) {
    // different, each at least m: the most one can get
    const m = rng.int(1, 6);
    const low = seq(m, k - 1, 1);
    const rest = sum(low);
    const v = rng.int(m + k, m + k + 28); // above every other share
    const N = rest + v;
    const model = dist({ k, total: N, lo: m, diff: true, r: 0, want: "max" });
    return {
      model,
      v,
      item: item(`m2a:${N}:${k}:${m}`, `${s.setup(N, k)} ${s.atLeast(m)} ${s.diff} ${s.topMax}`, v, [
        `The other ${k - 1} ${s.many} must all be different and get at least ${m}, so the least they can take is ${plus(low)} = ${rest}. That leaves `,
        { hl: `${N} − ${rest} = ${v}` },
        ` for one ${s.one}.`,
      ], s.unit),
    };
  }
  if (kind === 1) {
    // different: the least the largest can be
    const N = rng.int(T + 2 * k, T + 12 * k);
    const v = Math.ceil((N + T) / k);
    const model = dist({ k, total: N, diff: true, r: 0, want: "min" });
    return {
      model,
      v,
      item: item(`m2b:${N}:${k}`, `${s.setup(N, k)} ${s.diff} ${s.topMin}`, v, [
        `Say ${s.top} has x. The others are different and below x, so at most ${offsets(k - 1, "−")}, and the total is at most ${k}x − ${T}. `,
        { hl: `${k}x − ${T} ≥ ${N} gives ${k}x ≥ ${N + T}, so x is at least ${v}` },
        `, for example ${shares(witness(model, v))}.`,
      ], s.unit),
    };
  }
  if (kind === 2) {
    // different: the most the smallest can be
    const N = rng.int(T + 2 * k, T + 12 * k);
    const v = Math.floor((N - T) / k);
    const model = dist({ k, total: N, diff: true, r: k - 1, want: "max" });
    return {
      model,
      v,
      item: item(`m2c:${N}:${k}`, `${s.setup(N, k)} ${s.diff} ${s.botMax}`, v, [
        `Say ${s.bottom} has x. The others are different and above x, so at least ${offsets(k - 1, "+")}, and the total is at least ${k}x + ${T}. `,
        { hl: `${k}x + ${T} ≤ ${N} gives ${k}x ≤ ${N - T}, so x is at most ${v}` },
        `, for example ${shares(witness(model, v))}.`,
      ], s.unit),
    };
  }
  // different, each at most M: the least one can get
  const M = rng.int(k + 6, 24);
  const high = seq(M, k - 1, -1);
  const rest = sum(high);
  const v = rng.int(1, M - k + 1);
  const N = rest + v;
  const model = dist({ k, total: N, hi: M, diff: true, r: k - 1, want: "min" });
  return {
    model,
    v,
    item: item(`m2d:${N}:${k}:${M}`, `${s.setup(N, k)} ${s.atMost(M)} ${s.diff} ${s.botMin}`, v, [
      `The other ${k - 1} ${s.many} must all be different and get at most ${M}, so the most they can take is ${plus(high)} = ${rest}. That still leaves `,
      { hl: `${N} − ${rest} = ${v}` },
      ` for the last ${s.one}.`,
    ], s.unit),
  };
}

// ── L3: named people in a set order ──
const PEOPLE = ["Aarav", "Bhavna", "Chirag", "Divya", "Eshan", "Farah", "Gaurav", "Hema", "Ishaan", "Jaya", "Kabir", "Lata", "Manav", "Neha", "Rohan", "Tara"];
const CITIES = ["Pune", "Delhi", "Chennai", "Kolkata", "Jaipur", "Kochi", "Indore", "Patna", "Surat", "Nagpur"];

const ORDERED = [
  {
    unit: "sweets", names: PEOPLE,
    setup: (who, n) => `${who} have ${n} sweets between them.`,
    more: "has more sweets than", same: "has at least as many sweets as", short: "more than", sameShort: "at least as many as",
    floor: (m) => `Everyone has at least ${m}.`,
    cap: (x, h) => `${x} has at most ${h}.`,
    askMax: (z) => `What is the largest number of sweets ${z} can have?`,
    askMin: (z) => `What is the smallest number of sweets ${z} can have?`,
  },
  {
    unit: "points", names: PEOPLE,
    setup: (who, n) => `In a quiz, ${who} scored ${n} points in all.`,
    more: "scored more than", same: "scored at least as much as", short: "more than", sameShort: "at least as much as",
    floor: (m) => `Everyone scored at least ${m}.`,
    cap: (x, h) => `${x} scored at most ${h}.`,
    askMax: (z) => `What is the highest score ${z} could have got?`,
    askMin: (z) => `What is the lowest score ${z} could have got?`,
  },
  {
    unit: "runs", names: PEOPLE,
    setup: (who, n) => `In a match, ${who} made ${n} runs between them.`,
    more: "made more runs than", same: "made at least as many runs as", short: "more than", sameShort: "at least as many as",
    floor: (m) => `Each of them made at least ${m}.`,
    cap: (x, h) => `${x} made at most ${h}.`,
    askMax: (z) => `What is the largest number of runs ${z} could have made?`,
    askMin: (z) => `What is the smallest number of runs ${z} could have made?`,
  },
  {
    unit: "books", names: PEOPLE,
    setup: (who, n) => `Over the holidays, ${who} read ${n} books in all.`,
    more: "read more books than", same: "read at least as many books as", short: "more than", sameShort: "at least as many as",
    floor: (m) => `Each of them read at least ${m}.`,
    cap: (x, h) => `${x} read at most ${h}.`,
    askMax: (z) => `What is the largest number of books ${z} could have read?`,
    askMin: (z) => `What is the smallest number of books ${z} could have read?`,
  },
  {
    unit: "staff", names: CITIES,
    setup: (who, n) => `A firm has ${n} staff across its offices in ${who}.`,
    more: "has more staff than", same: "has at least as many staff as", short: "more than", sameShort: "at least as many as",
    floor: (m) => `Every office has at least ${m}.`,
    cap: (x, h) => `${x} has at most ${h}.`,
    askMax: (z) => `What is the largest number of staff the ${z} office can have?`,
    askMin: (z) => `What is the smallest number of staff the ${z} office can have?`,
  },
];

const lineup = (names, xs) => and(names.map((nm, i) => `${nm} ${xs[i]}`));

function ordered(rng) {
  for (;;) {
    const c = rng.pick(ORDERED);
    const k = rng.int(4, 6);
    const names = rng.shuffle(c.names).slice(0, k); // names[0] has the most
    const diff = rng.chance(0.7);
    const d = diff ? 1 : 0;
    const want = rng.chance(0.5) ? "max" : "min";
    const capped = want === "min" || rng.chance(0.7); // with no cap, the least is just the floor
    const m = rng.int(1, 6);
    const r = rng.int(1, k - 2);
    const chainMin = (i) => m + (k - 1 - i) * d; // the least rank i can be, from the floor
    const H = capped ? chainMin(0) + rng.int(4, 14) : null;
    const least = sum(seq(0, k, 1).map(chainMin));
    const most = capped ? sum(seq(0, k, 1).map((i) => H - i * d)) : least + 40;
    if (most - least < 10) continue;
    const N = rng.int(least + 4, most - 4);
    const model = dist({ k, total: N, lo: m, diff, r, want, pin: capped ? { 0: { hi: H } } : {} });
    const v = extreme(model);
    if (v === null) continue;
    // the total has to matter: not decided by the floor alone, and not right at the cap
    if (want === "max" && v < chainMin(r) + 2) continue;
    if (want === "min" && (v <= chainMin(r) || v > H - r * d - 2)) continue;

    const Z = names[r];
    const say = rng.shuffle(names);
    const pairs = seq(0, k - 1, 1).map((i) => [names[i], names[i + 1]]);
    let chain;
    if (rng.chance(0.5)) {
      chain = `${pairs[0][0]} ${diff ? c.more : c.same} ${pairs[0][1]}, ${and(pairs.slice(1).map(([x, y]) => `${x} ${diff ? c.short : c.sameShort} ${y}`))}.`;
    } else {
      chain = rng.shuffle(pairs).map(([x, y]) => `${x} ${diff ? c.more : c.same} ${y}.`).join(" ");
    }
    const parts = [c.setup(and(say), N), chain, c.floor(m)];
    if (capped) parts.push(c.cap(names[0], H));
    parts.push(want === "max" ? c.askMax(Z) : c.askMin(Z));
    const text = parts.join(" ");

    const w = witness(model, v);
    let lead;
    let why;
    if (want === "max") {
      lead = `To push ${Z} up, keep everyone else as low as the rules allow. `;
      const s = spans(model, v + 1);
      if (s.min[0] > s.max[0]) {
        why = `If ${Z} had ${v + 1}, ${names[0]} would need at least ${s.min[0]}, but ${c.cap(names[0], H).replace(/\.$/, "")}. `;
      } else {
        why = `If ${Z} had ${v + 1}, the smallest possible values are ${lineup(names, s.min)}, which add up to ${sum(s.min)}, more than ${N}. `;
      }
    } else {
      lead = `To push ${Z} down, keep everyone else as high as the rules allow. `;
      const s = spans(model, v - 1);
      why = `If ${Z} had ${v - 1}, the largest possible values are ${lineup(names, s.max)}, which add up to only ${sum(s.max)}, less than ${N}. `;
    }
    const initials = names.map((nm) => nm[0]).join("");
    return {
      model,
      v,
      item: item(
        `m3${want === "max" ? "x" : "n"}${diff ? "d" : "s"}:${c.unit[0]}${initials}:${N}:${m}${capped ? `:${H}` : ""}`,
        text,
        v,
        [lead + why + "So ", { hl: `the ${want === "max" ? "most" : "least"} for ${Z} is ${v}` }, `, for example ${lineup(names, w)}.`],
        c.unit
      ),
    };
  }
}

// ── L4: overlaps ──
const GROUPS = [
  { who: "people", one: "person", verb: "like", verbs: "likes", things: ["tea", "coffee", "juice"] },
  { who: "students", one: "student", verb: "play", verbs: "plays", things: ["cricket", "football", "chess"] },
  { who: "employees", one: "employee", verb: "speak", verbs: "speaks", things: ["Hindi", "English", "Tamil"] },
  { who: "households", one: "household", verb: "own", verbs: "owns", things: ["a car", "a bike", "a cycle"] },
  { who: "viewers", one: "viewer", verb: "watch", verbs: "watches", things: ["the news", "sport", "films"] },
];

// "70% of people" or "70 people": how a count is written in each version
const amount = (pct) => (n) => (pct ? `${n}%` : `${n}`);

function overlaps(rng) {
  const g = rng.pick(GROUPS);
  const [X, Y, Z] = rng.shuffle(g.things);
  const kind = rng.int(0, 5);
  const pct = kind !== 2 && kind !== 4 && rng.chance(0.35);
  const N = pct ? 100 : rng.pick([40, 50, 60, 80, 90, 100, 120]);
  const q = amount(pct);
  const of = pct ? `In a survey of ${g.who}, ` : `Of ${N} ${g.who}, `;
  const whole = pct ? "100%" : `${N}`;
  const unit = pct ? "%" : g.who;
  const askNum = pct ? "the smallest percentage" : "the smallest number";
  const askBig = pct ? "the largest percentage" : "the largest number";
  const tag = pct ? "p" : "c";

  if (kind <= 2) {
    // two groups
    for (;;) {
      const a = rng.int(Math.ceil(N * 0.3), N - 3);
      const b = rng.int(Math.ceil(N * 0.3), N - 3);
      const [big, small] = a >= b ? [X, Y] : [Y, X];
      if (kind === 0 && a + b - N >= 2) {
        const v = a + b - N;
        return {
          model: { sets: 2, N, sizes: [a, b], ask: "both", want: "min" },
          v,
          item: item(`m4a${tag}:${pct ? "" : `${N}:`}${a}:${b}`, `${of}${q(a)} ${g.verb} ${X} and ${q(b)} ${g.verb} ${Y}. What is ${askNum} who could ${g.verb} both?`, v, [
            `${q(a)} + ${q(b)} = ${q(a + b)}, but the whole group is only ${whole}. Anyone counted twice ${g.verbs} both, so at least `,
            { hl: `${q(a + b)} − ${whole} = ${q(v)}` },
            ` ${g.verb} both.`,
          ], unit),
        };
      }
      if (kind === 1 && N - Math.max(a, b) >= 2 && a !== b) {
        const v = N - Math.max(a, b);
        return {
          model: { sets: 2, N, sizes: [a, b], ask: "neither", want: "max" },
          v,
          item: item(`m4b${tag}:${pct ? "" : `${N}:`}${a}:${b}`, `${of}${q(a)} ${g.verb} ${X} and ${q(b)} ${g.verb} ${Y}. What is ${askBig} who could ${g.verb} neither?`, v, [
            `Neither is largest when the fewest ${g.verb} at least one. That's at least ${q(Math.max(a, b))}, since that many ${g.verb} ${big}, and it is exactly that if everyone who ${g.verbs} ${small} also ${g.verbs} ${big}. So at most `,
            { hl: `${whole} − ${q(Math.max(a, b))} = ${q(v)}` },
            ` ${g.verb} neither.`,
          ], unit),
        };
      }
      if (kind === 2) {
        const n = rng.int(2, Math.floor(N / 5));
        const U = N - n;
        if (a > U || b > U || a + b - U < 2) continue;
        const v = a + b - U;
        return {
          model: { sets: 2, N, sizes: [a, b], noneAtLeast: n, ask: "both", want: "min" },
          v,
          item: item(`m4c:${N}:${a}:${b}:${n}`, `Of ${N} ${g.who}, ${a} ${g.verb} ${X}, ${b} ${g.verb} ${Y}, and at least ${n} ${g.verb} neither. What is the smallest number who could ${g.verb} both?`, v, [
            `At least ${n} ${g.verb} neither, so at most ${N} − ${n} = ${U} ${g.verb} either. ${a} + ${b} = ${a + b} counts those who ${g.verb} both twice, so at least `,
            { hl: `${a + b} − ${U} = ${v}` },
            ` ${g.verb} both.`,
          ], unit),
        };
      }
    }
  }

  // three groups
  for (;;) {
    const lo = kind === 3 ? Math.ceil(N * 0.55) : Math.ceil(N * 0.3);
    const sz = [rng.int(lo, N - 3), rng.int(lo, N - 3), rng.int(lo, N - 3)];
    const [a, b, c] = sz;
    const S = a + b + c;
    const list = `${q(a)} ${g.verb} ${X}, ${q(b)} ${g.verb} ${Y} and ${q(c)} ${g.verb} ${Z}`;
    if (kind === 3) {
      // at least how many in all three
      const v = S - 2 * N;
      if (v < 2) continue;
      const miss = [N - a, N - b, N - c];
      return {
        model: { sets: 3, N, sizes: sz, ask: "all", want: "min" },
        v,
        item: item(`m4d${tag}:${pct ? "" : `${N}:`}${a}:${b}:${c}`, `${of}${list}. What is ${askNum} who could ${g.verb} all three?`, v, [
          `Count who misses each: ${q(miss[0])} don't ${g.verb} ${X}, ${q(miss[1])} don't ${g.verb} ${Y} and ${q(miss[2])} don't ${g.verb} ${Z}. At most ${plus(miss.map(q))} = ${q(sum(miss))} miss one or more, so at least `,
          { hl: `${whole} − ${q(sum(miss))} = ${q(v)}` },
          ` ${g.verb} all three. That happens when nobody misses two of them.`,
        ], unit),
      };
    }
    // the counting argument: S counts each person once per group they're in
    const E = S - N; // extra counts, at least
    if (E < 3) continue;
    const t = Math.floor(E / 2);
    const two = E - 2 * t; // 0 or 1 person in exactly two
    // the person in two goes in the two biggest groups
    const order = [0, 1, 2].sort((i, j) => sz[j] - sz[i]);
    const inTwo = two ? [order[0], order[1]] : [];
    const only = sz.map((x, i) => x - t - (inTwo.includes(i) ? 1 : 0));
    if (only.some((x) => x < 1) || t < 2) continue;
    const pairLine = two ? `, 1 ${g.verbs} only ${[X, Y, Z][inTwo[0]]} and ${[X, Y, Z][inTwo[1]]}` : "";
    const example = `For example, ${q(t)} ${g.verb} all three${pairLine}, and ${q(only[0])} ${only[0] === 1 && !pct ? g.verbs : g.verb} only ${X}, ${q(only[1])} only ${Y} and ${q(only[2])} only ${Z}.`;
    if (kind === 4) {
      // everyone in at least one: at most how many in all three
      const v = t;
      return {
        model: { sets: 3, N, sizes: sz, everyone: true, ask: "all", want: "max" },
        v,
        item: item(`m4e:${N}:${a}:${b}:${c}`, `Each of ${N} ${g.who} ${g.verbs} at least one of ${X}, ${Y} and ${Z}: ${list}. What is the largest number who could ${g.verb} all three?`, v, [
          `Add the three: ${a} + ${b} + ${c} = ${S}. Everyone is counted at least once, so ${S} − ${N} = ${E} are extra counts: 1 for each ${g.one} in exactly two, 2 for each ${g.one} in all three. So `,
          { hl: E % 2 === 0 ? `all three is at most ${E} ÷ 2 = ${v}` : `all three is at most half of ${E}, rounded down: ${v}` },
          `. ${example}`,
        ], unit),
      };
    }
    // at least how many in two or more
    const v = t + two;
    return {
      model: { sets: 3, N, sizes: sz, ask: "atLeastTwo", want: "min" },
      v,
      item: item(`m4f${tag}:${pct ? "" : `${N}:`}${a}:${b}:${c}`, `${of}${list}. What is ${askNum} who could ${g.verb} at least two of the three?`, v, [
        `Add the three: ${plus([a, b, c].map(q))} = ${q(S)}, counting each ${g.one} once for each of the three they ${g.verb}. At most ${whole} are counted at all, so there are at least ${q(S)} − ${whole} = ${q(E)} extra counts. A ${g.one} in exactly two gives 1 extra and one in all three gives 2, so at least `,
        { hl: E % 2 === 0 ? `${q(E)} ÷ 2 = ${q(v)}` : `half of ${q(E)}, rounded up, which is ${q(v)},` },
        ` ${g.verb} two or more`,
        `. ${example}`,
      ], unit),
    };
  }
}

// ── L5: averages ──
function averages(rng) {
  for (;;) {
    const kind = rng.int(0, 5);
    if (kind <= 1) {
      // different values, the top one fixed
      const marks = rng.chance(0.5);
      const k = marks ? rng.int(4, 5) : rng.int(4, 6);
      const H = marks ? rng.int(70, 99) : rng.int(35, 60);
      const unit = marks ? "marks" : "years";
      const intro = marks
        ? (A) => `In a test, ${k} students scored different whole-number marks, with an average of ${A}. The top score was ${H}.`
        : (A) => `The ages of ${k} cousins are different whole numbers of years, with an average of ${A}. The eldest is ${H}.`;
      if (kind === 0) {
        // the least the lowest can be: the others as high as they go
        const others = seq(H - 1, k - 2, -1);
        const v = rng.int(3, H - k - 3);
        const N = H + sum(others) + v;
        if (N % k) continue;
        const A = N / k;
        const model = dist({ k, total: N, diff: true, r: k - 1, want: "min", pin: { 0: { lo: H, hi: H } } });
        if (extreme(model) !== v) continue;
        const ask = marks ? "What is the lowest the bottom score could be?" : "What is the youngest the youngest cousin could be?";
        return {
          model,
          v,
          item: item(`m5a:${k}:${A}:${H}`, `${intro(A)} ${ask}`, v, [
            `The total is ${k} × ${A} = ${N}. To push the lowest down, make the others as high as they can be: different and below ${H}, so ${and(others.map(String))}. That leaves `,
            { hl: `${N} − ${plus([H, ...others])} = ${v}` },
            ".",
          ], unit),
        };
      }
      // the most the lowest can be: the others just above it
      const T = ((k - 1) * (k - 2)) / 2;
      const v = rng.int(8, H - k - 2);
      const N = (k - 1) * v + T + H + rng.int(0, k - 2);
      if (N % k) continue;
      const A = N / k;
      const model = dist({ k, total: N, diff: true, r: k - 1, want: "max", pin: { 0: { lo: H, hi: H } } });
      if (extreme(model) !== v || Math.floor((N - H - T) / (k - 1)) !== v) continue;
      const ask = marks ? "What is the highest the bottom score could be?" : "What is the oldest the youngest cousin could be?";
      return {
        model,
        v,
        item: item(`m5b:${k}:${A}:${H}`, `${intro(A)} ${ask}`, v, [
          `The total is ${k} × ${A} = ${N}, so the ${k - 1} below the top add up to ${N} − ${H} = ${N - H}. Call the lowest x. The rest are different and above it, so at least ${offsets(k - 2, "+")}, and those ${k - 1} add up to at least ${k - 1}x + ${T}. `,
          { hl: `${k - 1}x + ${T} ≤ ${N - H} gives ${k - 1}x ≤ ${N - H - T}, so x is at most ${v}` },
          `, for example ${and(witness(model, v).map(String))}.`,
        ], unit),
      };
    }
    if (kind <= 3) {
      // five different positive whole numbers with an average and a median
      const M = rng.int(8, 30);
      const A = rng.int(M - 3, M + 12);
      const N = 5 * A;
      const model = dist({ k: 5, total: N, lo: 1, diff: true, r: 0, want: kind === 2 ? "max" : "min", pin: { 2: { lo: M, hi: M } } });
      const v = extreme(model);
      if (v === null) continue;
      const text = `Five different positive whole numbers have an average of ${A} and a median of ${M}.`;
      if (kind === 2) {
        const low = [M + 1, M, 2, 1];
        if (v !== N - sum(low)) continue;
        return {
          model,
          v,
          item: item(`m5c:${A}:${M}`, `${text} What is the largest the biggest of them can be?`, v, [
            `The total is 5 × ${A} = ${N}. Keep the other four as small as possible: the two below the median are at least 1 and 2, and the one just above it is at least ${M + 1}. That leaves `,
            { hl: `${N} − 1 − 2 − ${M} − ${M + 1} = ${v}` },
            " for the biggest.",
          ]),
        };
      }
      const R = N - M - (M - 1) - (M - 2); // what the top two share
      if (M < 4 || v !== Math.ceil((R + 1) / 2) || R - v <= M) continue;
      return {
        model,
        v,
        item: item(`m5d:${A}:${M}`, `${text} What is the smallest the biggest of them can be?`, v, [
          `The total is 5 × ${A} = ${N}. Make the two below the median as big as they can be, ${M - 1} and ${M - 2}. Then the top two share ${N} − ${M} − ${M - 1} − ${M - 2} = ${R}, and they are different, `,
          { hl: R % 2 ? `so the bigger is at least (${R} + 1) ÷ 2 = ${v}` : `so the bigger is at least ${R} ÷ 2 + 1 = ${v}` },
          `. Both are above ${M}, so it works: ${and([v, R - v, M, M - 1, M - 2].map(String))}.`,
        ]),
      };
    }
    if (kind === 4) {
      // same values allowed, a cap: the least the lightest can be
      const k = rng.int(4, 6);
      const cap = rng.int(12, 30);
      const v = rng.int(1, cap - 3);
      const N = (k - 1) * cap + v;
      if (N % k) continue;
      const A = N / k;
      const model = dist({ k, total: N, hi: cap, r: k - 1, want: "min" });
      if (extreme(model) !== v) continue;
      return {
        model,
        v,
        item: item(`m5e:${k}:${A}:${cap}`, `A courier has ${k} parcels that weigh ${A} kg on average, each a whole number of kilograms, and none weighs more than ${cap} kg. What is the least the lightest parcel can weigh?`, v, [
          `The total is ${k} × ${A} = ${N} kg. To make the lightest as light as possible, make the other ${k - 1} as heavy as allowed: ${k - 1} × ${cap} = ${(k - 1) * cap}. That leaves `,
          { hl: `${N} − ${(k - 1) * cap} = ${v}` },
          " kg for the lightest.",
        ], "kg"),
      };
    }
    // same values allowed, a floor: the most the top can be
    const k = rng.int(4, 6);
    const lo = rng.int(5, 25);
    const A = lo + rng.int(3, 12);
    const N = k * A;
    const v = N - (k - 1) * lo;
    const model = dist({ k, total: N, lo, r: 0, want: "max" });
    if (extreme(model) !== v) continue;
    return {
      model,
      v,
      item: item(`m5f:${k}:${A}:${lo}`, `In a match, ${k} batters made an average of ${A} runs each, and every one of them made at least ${lo}. What is the highest score any one of them could have made?`, v, [
        `The total is ${k} × ${A} = ${N}. To make one score as big as possible, give the other ${k - 1} the least they can have: ${k - 1} × ${lo} = ${(k - 1) * lo}. That leaves `,
        { hl: `${N} − ${(k - 1) * lo} = ${v}` },
        " for the top scorer.",
      ], "runs"),
    };
  }
}

const MAKERS = [oneRule, allDifferent, ordered, overlaps, averages];

// The item and the model behind it (the test checks the model by brute
// force). A distribution's worked answer must match the solver, or the
// numbers are drawn again.
function build(level, rng) {
  const make = MAKERS[Math.min(Math.max(level, 1), 5) - 1];
  for (;;) {
    const out = make(rng);
    if (out.model.sets || extreme(out.model) === out.v) return out;
  }
}

const generate = (level, rng) => build(level, rng).item;

const card = {
  intro: "To find the most one part can be, make everything else as small as the rules allow, and the reverse for the least. Then check the answer with one real arrangement.",
  levels: [
    { title: "One rule", how: "For the most in one box, give every other box its minimum and put the rest in this one. For the least, fill the others to their limit. With only a total, the fullest box has at least the total ÷ the number of boxes, rounded up.", ex: ["seed:7", "seed:8"] },
    { title: "All different", how: "Different whole numbers are tightest as a run, like 3, 4, 5, 6. For the most in one box, give the others the smallest run. For the least in the fullest box, call it x and give the others x − 1, x − 2 and so on.", ex: ["seed:7", "seed:14"] },
    { title: "Order and limits", how: "Write the people in order. To push one person up, put everyone below at their lowest and everyone above just one more each. Then try one more and see whether the total or a limit breaks.", ex: ["seed:1", "seed:5"] },
    { title: "Overlaps", how: "Two groups overlap by at least their sum minus the total. For all three, count who misses each group: at most the sum of the misses miss any. The sum of the groups minus the people counts the extra memberships.", ex: ["seed:2", "seed:7"] },
    { title: "With averages", how: "Turn the average into a total first. Then it's a sharing problem: fix what's given, like the top score or the median, and push everything else to the other side.", ex: ["seed:8", "seed:14"] },
  ],
};

module.exports = { id: "dilr-minmax", pars: PARS, generate, card, build, extreme, witness };
