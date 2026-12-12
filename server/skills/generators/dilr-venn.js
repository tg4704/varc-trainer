// dilr-venn: Venn diagrams (MVP_PLAN.md §5.1). Typed whole-number answers.
// Every question carries a venn figure the student can fill in as rough
// work; regions the question gives directly (all three, none) come
// pre-filled.
//
//   L1  2 sets: both, neither, one only, or the total                      par 30s
//   L2  3 sets with every overlap given: none, one only, a pair, all three par 60s
//   L3  3 sets: exactly one, exactly two, at least two                      par 90s
//   L4  3 sets that don't pin every region: the least or most of one        par 120s
//   L5  4 sets: counting people by how many sets they're in                 par 150s
//
// Each item starts from region counts and derives the data from them, so
// the numbers always fit together. The test file reads every question back
// from its text and checks the answer by listing every split that fits.

const PARS = [30, 60, 90, 120, 150];
const WORD = ["zero", "one", "two", "three", "four"];

const sum = (xs) => xs.reduce((s, x) => s + x, 0);
const plus = (xs) => xs.join(" + ");
const and = (xs) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);

const TOPICS = [
  { who: "students", verb: "take", verbs: "takes", sets: [["Economics", "Economics"], ["History", "History"], ["Maths", "Maths"], ["Science", "Science"]] },
  { who: "people", verb: "like", verbs: "likes", sets: [["Tea", "tea"], ["Coffee", "coffee"], ["Juice", "juice"], ["Lassi", "lassi"]] },
  { who: "children", verb: "play", verbs: "plays", sets: [["Cricket", "cricket"], ["Football", "football"], ["Chess", "chess"], ["Hockey", "hockey"]] },
  { who: "employees", verb: "speak", verbs: "speaks", sets: [["Hindi", "Hindi"], ["English", "English"], ["Tamil", "Tamil"], ["Marathi", "Marathi"]] },
  { who: "households", verb: "own", verbs: "owns", sets: [["Car", "a car"], ["Bike", "a bike"], ["Cycle", "a cycle"], ["Scooter", "a scooter"]] },
  { who: "viewers", verb: "watch", verbs: "watches", sets: [["News", "the news"], ["Sport", "sport"], ["Films", "films"], ["Serials", "serials"]] },
];

function topic(rng, n) {
  const t = rng.pick(TOPICS);
  const sets = rng.shuffle(t.sets).slice(0, n);
  return { n, who: t.who, verb: t.verb, verbs: t.verbs, L: sets.map((s) => s[0]), O: sets.map((s) => s[1]) };
}

// Region keys follow figures.js: the set indices a region is in, in order
// ("0", "01", "012"), or "out" for none of them.
const members = (key) => (key === "out" ? [] : [...key].map(Number));

// How many people a description covers, read off the regions.
// q: { type: total | union | none | set i | inter i j | all | only i |
//      pairOnly i j | exactly m | atLeast m | butNot i j }
function measure(q, regions, n) {
  let s = 0;
  for (const [key, v] of Object.entries(regions)) {
    const m = members(key);
    const has = (i) => m.includes(i);
    let inQ;
    switch (q.type) {
      case "total": inQ = true; break;
      case "union": inQ = m.length > 0; break;
      case "none": inQ = m.length === 0; break;
      case "set": inQ = has(q.i); break;
      case "inter": inQ = has(q.i) && has(q.j); break;
      case "all": inQ = m.length === n; break;
      case "only": inQ = m.length === 1 && has(q.i); break;
      case "pairOnly": inQ = m.length === 2 && has(q.i) && has(q.j); break;
      case "exactly": inQ = m.length === q.m; break;
      case "atLeast": inQ = m.length >= q.m; break;
      case "butNot": inQ = has(q.i) && !has(q.j); break;
      default: throw new Error(`unknown quantity ${q.type}`);
    }
    if (inQ) s += v;
  }
  return s;
}

// What a description says, from the verb on: "take both Economics and
// History". The verb agrees with the count before it: "1 takes".
function pred(T, q, x) {
  const { O, n } = T;
  const V = x === 1 ? T.verbs : T.verb;
  switch (q.type) {
    case "set": return `${V} ${O[q.i]}`;
    case "inter": return n === 2 ? `${V} both` : `${V} both ${O[q.i]} and ${O[q.j]}`;
    case "all": return `${V} all ${WORD[n]}`;
    case "none": return n === 2 ? `${V} neither` : `${V} none of the ${WORD[n]}`;
    case "only": return `${V} only ${O[q.i]}`;
    case "pairOnly": return `${V} ${O[q.i]} and ${O[q.j]} but not ${O[3 - q.i - q.j]}`;
    case "exactly": return `${V} exactly ${WORD[q.m]} of the ${WORD[n]}`;
    case "atLeast": return `${V} at least ${WORD[q.m]} of the ${WORD[n]}`;
    case "butNot": return `${V} ${O[q.i]} but not ${O[q.j]}`;
    default: throw new Error(q.type);
  }
}
const clause = (T, q, x) => `${x} ${pred(T, q, x)}`;
function question(T, q, want) {
  if (q.type === "total") return `How many ${T.who} were surveyed?`;
  if (want) return `What is the ${want === "max" ? "largest" : "smallest"} number who could ${pred(T, q)}?`;
  return `How many ${pred(T, q)}?`;
}

function intro(rng, T, N) {
  return rng.pick([`Of ${N} ${T.who}, `, `In a group of ${N} ${T.who}, `, `A survey of ${N} ${T.who} found that `]);
}

// A short key with no numbers in it: the data is in the prompt anyway.
function textKey(level, text, extra = "") {
  let h = 2166136261;
  for (const ch of text + extra) h = Math.imul(h ^ ch.codePointAt(0), 16777619) >>> 0;
  let s = "";
  for (let i = 0; i < 7; i++) {
    s += String.fromCharCode(97 + (h % 26));
    h = Math.floor(h / 26) + i * 7919;
  }
  return `vn${level}:${s}`;
}

function finish(level, T, text, regions, givens, ask, explanation, fig = {}) {
  const value = measure(ask, regions, T.n);
  const figure = { kind: "venn", sets: T.L.slice() };
  if (fig.values && Object.keys(fig.values).length) figure.values = fig.values;
  if (fig.total !== undefined) figure.total = fig.total;
  return {
    model: { n: T.n, regions, givens, ask },
    item: {
      key: textKey(level, text, JSON.stringify(figure.values || {})),
      format: "tita-number",
      prompt: { text, sentence: true, suffix: T.who, figure },
      answer: { value },
      explanation,
    },
  };
}

// ── L1: two sets ──
function twoSets(rng) {
  const T = topic(rng, 2);
  const [X, Y] = T.L;
  const [OX, OY] = T.O;
  const V = T.verb;
  const r = { 0: rng.int(6, 60), 1: rng.int(6, 60), "01": rng.int(3, 30), out: rng.int(2, 30) };
  const [o0, o1, both, n] = [r[0], r[1], r["01"], r.out];
  const a = o0 + both;
  const b = o1 + both;
  const U = o0 + o1 + both;
  const N = U + n;
  const g = (type, extra = {}) => ({ type, ...extra, value: measure({ type, ...extra }, r, 2) });
  const kind = rng.int(0, 4);

  if (kind === 0) {
    const ask = { type: "none" };
    const text = `${intro(rng, T, N)}${a} ${V} ${OX}, ${b} ${V} ${OY} and ${both} ${V} both. ${question(T, ask)}`;
    return finish(1, T, text, r, [g("total"), g("set", { i: 0 }), g("set", { i: 1 }), g("inter", { i: 0, j: 1 })], ask, [
      `Take the ${both} who ${V} both out of each: ${X} only is ${a} − ${both} = ${o0}, and ${Y} only is ${b} − ${both} = ${o1}. So ${o0} + ${both} + ${o1} = ${U} ${V} at least one. `,
      { hl: `Neither: ${N} − ${U} = ${n}` },
      ".",
    ], { values: { "01": both }, total: N });
  }
  if (kind <= 2) {
    // given neither: both, one only, or exactly one
    const ask = kind === 1 ? { type: "inter", i: 0, j: 1 } : rng.pick([{ type: "only", i: 0 }, { type: "only", i: 1 }, { type: "exactly", m: 1 }]);
    const text = `${intro(rng, T, N)}${a} ${V} ${OX}, ${b} ${V} ${OY} and ${n} ${V} neither. ${question(T, ask)}`;
    const lead = `${N} − ${n} = ${U} ${V} at least one. ${a} + ${b} = ${a + b} counts those who ${V} both twice, so `;
    let explanation;
    if (ask.type === "inter") explanation = [lead, { hl: `both: ${a + b} − ${U} = ${both}` }, "."];
    else {
      const hl =
        ask.type === "exactly"
          ? `Exactly one: ${U} − ${both} = ${o0 + o1}`
          : ask.i === 0
            ? `${X} only: ${a} − ${both} = ${o0}`
            : `${Y} only: ${b} − ${both} = ${o1}`;
      explanation = [`${lead}${a + b} − ${U} = ${both} ${V} both. `, { hl }, "."];
    }
    return finish(1, T, text, r, [g("total"), g("set", { i: 0 }), g("set", { i: 1 }), g("none")], ask, explanation, { values: { out: n }, total: N });
  }
  if (kind === 3) {
    // the total
    const ask = { type: "total" };
    const text = `In a survey of ${T.who}, ${a} ${V} ${OX}, ${b} ${V} ${OY}, ${both} ${V} both and ${n} ${V} neither. ${question(T, ask)}`;
    return finish(1, T, text, r, [g("set", { i: 0 }), g("set", { i: 1 }), g("inter", { i: 0, j: 1 }), g("none")], ask, [
      `${X} only: ${a} − ${both} = ${o0}. ${Y} only: ${b} − ${both} = ${o1}. Add all four regions: `,
      { hl: `${o0} + ${both} + ${o1} + ${n} = ${N}` },
      ".",
    ], { values: { "01": both, out: n } });
  }
  // one set's total missing
  const ask = rng.chance(0.5) ? { type: "set", i: 1 } : { type: "only", i: 1 };
  const text = `${intro(rng, T, N)}${a} ${V} ${OX}, ${both} ${V} both ${OX} and ${OY}, and ${n} ${V} neither. ${question(T, ask)}`;
  const lead = `${N} − ${n} = ${U} ${V} at least one. ${a} of them ${V} ${OX}, so the other `;
  const explanation =
    ask.type === "only"
      ? [lead, { hl: `${U} − ${a} = ${o1}` }, ` ${V} only ${OY}.`]
      : [`${lead}${U} − ${a} = ${o1} ${V} only ${OY}. Add the ${both} who ${V} both: `, { hl: `${o1} + ${both} = ${b}` }, ` ${V} ${OY}.`];
  return finish(1, T, text, r, [g("total"), g("set", { i: 0 }), g("inter", { i: 0, j: 1 }), g("none")], ask, explanation, { values: { "01": both, out: n }, total: N });
}

// ── three sets ──
function threeRegions(rng, small = false) {
  return {
    0: rng.int(small ? 0 : 8, 45),
    1: rng.int(small ? 0 : 8, 45),
    2: rng.int(small ? 0 : 8, 45),
    "01": rng.int(2, 18),
    "02": rng.int(2, 18),
    "12": rng.int(2, 18),
    "012": rng.int(1, 12),
    out: rng.int(2, 25),
  };
}

// Everything a 3-set question might quote, worked out from the regions.
function facts(r) {
  const f = {
    o: [r[0], r[1], r[2]],
    p: { "01": r["01"], "02": r["02"], "12": r["12"] },
    t: r["012"],
    n: r.out,
    sets: [0, 1, 2].map((i) => measure({ type: "set", i }, r, 3)),
    AB: r["01"] + r["012"],
    BC: r["12"] + r["012"],
    CA: r["02"] + r["012"],
    e1: r[0] + r[1] + r[2],
    e2: r["01"] + r["02"] + r["12"],
  };
  f.U = f.e1 + f.e2 + f.t;
  f.N = f.U + f.n;
  f.S = sum(f.sets);
  return f;
}

const setsLine = (rng, T, f) => `${intro(rng, T, f.N)}${f.sets[0]} ${T.verb} ${T.O[0]}, ${f.sets[1]} ${T.verb} ${T.O[1]} and ${f.sets[2]} ${T.verb} ${T.O[2]}.`;
const pairsLine = (T, f) =>
  `${f.AB} ${T.verb} both ${T.O[0]} and ${T.O[1]}, ${f.BC} ${T.verb} both ${T.O[1]} and ${T.O[2]}, and ${f.CA} ${T.verb} both ${T.O[0]} and ${T.O[2]}.`;
const given3 = (r, types) => types.map((q) => ({ ...q, value: measure(q, r, 3) }));
const SETS3 = [{ type: "total" }, { type: "set", i: 0 }, { type: "set", i: 1 }, { type: "set", i: 2 }];
const PAIRS3 = [{ type: "inter", i: 0, j: 1 }, { type: "inter", i: 1, j: 2 }, { type: "inter", i: 0, j: 2 }];

// The walk from the middle out, one sentence per region.
function walk(T, f) {
  const [X, Y, Z] = T.L;
  const { t } = f;
  const p = f.p;
  const o = f.o;
  const s = f.sets;
  return {
    pairs: `Each "both" number includes the ${t} in all three, so take ${t} off each`,
    "01": `${X} and ${Y} only: ${f.AB} − ${t} = ${p["01"]}`,
    "12": `${Y} and ${Z} only: ${f.BC} − ${t} = ${p["12"]}`,
    "02": `${X} and ${Z} only: ${f.CA} − ${t} = ${p["02"]}`,
    0: `${X} only: ${s[0]} − ${p["01"]} − ${p["02"]} − ${t} = ${o[0]}`,
    1: `${Y} only: ${s[1]} − ${p["01"]} − ${p["12"]} − ${t} = ${o[1]}`,
    2: `${Z} only: ${s[2]} − ${p["02"]} − ${p["12"]} − ${t} = ${o[2]}`,
    union: `At least one: ${plus([o[0], o[1], o[2], p["01"], p["12"], p["02"], t])} = ${f.U}`,
    none: `None: ${f.N} − ${f.U} = ${f.n}`,
    e1: `Exactly one: ${plus(o)} = ${f.e1}`,
    e2: `Exactly two: ${plus([p["01"], p["12"], p["02"]])} = ${f.e2}`,
    two: `At least two: ${plus([p["01"], p["12"], p["02"], t])} = ${f.e2 + t}`,
  };
}
// The steps before the marked one, then the marked one.
function walked(w, steps, target) {
  return [`Work from the middle out. ${steps.map((s) => `${w[s]}. `).join("")}`, { hl: w[target] }, "."];
}

// L2: every overlap given
function threeDirect(rng) {
  const T = topic(rng, 3);
  const r = threeRegions(rng);
  const f = facts(r);
  const w = walk(T, f);
  const kind = rng.int(0, 3);
  if (kind === 3) {
    // none given: all three from the counting
    const ask = { type: "all" };
    const X = f.S - f.AB - f.BC - f.CA;
    const text = `${setsLine(rng, T, f)} ${pairsLine(T, f)} ${clause(T, { type: "none" }, f.n)}. ${question(T, ask)}`;
    return finish(2, T, text, r, given3(r, [...SETS3, ...PAIRS3, { type: "none" }]), ask, [
      `${f.N} − ${f.n} = ${f.U} ${T.verb} at least one. Adding the three sets and taking off the three pairs, ${f.sets[0]} + ${f.sets[1]} + ${f.sets[2]} − ${f.AB} − ${f.BC} − ${f.CA} = ${X}, counts everyone in at least one except those in all three: they are added 3 times and taken off 3 times. So `,
      { hl: `all three: ${f.U} − ${X} = ${f.t}` },
      ".",
    ], { values: { out: f.n }, total: f.N });
  }
  let ask;
  let explanation;
  if (kind === 0) {
    ask = { type: "none" };
    explanation = walked(w, ["pairs", "01", "12", "02", 0, 1, 2, "union"], "none");
  } else if (kind === 1) {
    const i = rng.int(0, 2);
    ask = { type: "only", i };
    const touching = ["01", "12", "02"].filter((k) => k.includes(String(i)));
    explanation = walked(w, ["pairs", ...touching], i);
  } else {
    const [i, j] = rng.pick([[0, 1], [1, 2], [0, 2]]);
    ask = { type: "pairOnly", i, j };
    explanation = [`Each "both" number includes the ${f.t} in all three. `, { hl: w[`${i}${j}`] }, "."];
  }
  const text = `${setsLine(rng, T, f)} ${pairsLine(T, f)} ${clause(T, { type: "all" }, f.t)}. ${question(T, ask)}`;
  return finish(2, T, text, r, given3(r, [...SETS3, ...PAIRS3, { type: "all" }]), ask, explanation, { values: { "012": f.t }, total: f.N });
}

// "Adding the three counts each person once per set": the extra counts
const extraLead = (T, f) =>
  `${f.N} − ${f.n} = ${f.U} ${T.verb} at least one. Adding the three, ${f.sets[0]} + ${f.sets[1]} + ${f.sets[2]} = ${f.S}, counts each of them once for every set they're in, so there are ${f.S} − ${f.U} = ${f.S - f.U} extra counts: 1 for each in exactly two and 2 for each in all three. `;

// L3: exactly one, exactly two, at least two
function threeCounts(rng) {
  const T = topic(rng, 3);
  const r = threeRegions(rng);
  const f = facts(r);
  const kind = rng.int(0, 3);
  const V = T.verb;
  if (kind === 0) {
    const ask = rng.pick([{ type: "exactly", m: 1 }, { type: "exactly", m: 2 }, { type: "atLeast", m: 2 }]);
    const w = walk(T, f);
    const explanation =
      ask.m === 1 && ask.type === "exactly"
        ? walked(w, ["pairs", "01", "12", "02", 0, 1, 2], "e1")
        : walked(w, ["pairs", "01", "12", "02"], ask.type === "exactly" ? "e2" : "two");
    const text = `${setsLine(rng, T, f)} ${pairsLine(T, f)} ${clause(T, { type: "all" }, f.t)}. ${question(T, ask)}`;
    return finish(3, T, text, r, given3(r, [...SETS3, ...PAIRS3, { type: "all" }]), ask, explanation, { values: { "012": f.t }, total: f.N });
  }
  const noneLine = clause(T, { type: "none" }, f.n);
  if (kind === 1) {
    // exactly two given: all three
    const ask = { type: "all" };
    const text = `${setsLine(rng, T, f)} ${clause(T, { type: "exactly", m: 2 }, f.e2)}, and ${noneLine}. ${question(T, ask)}`;
    return finish(3, T, text, r, given3(r, [...SETS3, { type: "exactly", m: 2 }, { type: "none" }]), ask, [
      extraLead(T, f),
      { hl: `All three: (${f.S - f.U} − ${f.e2}) ÷ 2 = ${f.t}` },
      ".",
    ], { values: { out: f.n }, total: f.N });
  }
  if (kind === 2) {
    // all three given: exactly two, or exactly one
    const ask = rng.chance(0.5) ? { type: "exactly", m: 2 } : { type: "exactly", m: 1 };
    const text = `${setsLine(rng, T, f)} ${clause(T, { type: "all" }, f.t)}, and ${noneLine}. ${question(T, ask)}`;
    const two = `Exactly two: ${f.S - f.U} − 2 × ${f.t} = ${f.e2}`;
    const explanation =
      ask.m === 2
        ? [extraLead(T, f), { hl: two }, "."]
        : [`${extraLead(T, f)}${two}. `, { hl: `Exactly one: ${f.U} − ${f.e2} − ${f.t} = ${f.e1}` }, "."];
    return finish(3, T, text, r, given3(r, [...SETS3, { type: "all" }, { type: "none" }]), ask, explanation, { values: { "012": f.t, out: f.n }, total: f.N });
  }
  // exactly one given: all three
  const ask = { type: "all" };
  const text = `${setsLine(rng, T, f)} ${clause(T, { type: "exactly", m: 1 }, f.e1)}, and ${noneLine}. ${question(T, ask)}`;
  return finish(3, T, text, r, given3(r, [...SETS3, { type: "exactly", m: 1 }, { type: "none" }]), ask, [
    `${extraLead(T, f)}The ${f.U} − ${f.e1} = ${f.e2 + f.t} in two or three give 1 extra each, and those in all three give 1 more, so `,
    { hl: `all three: ${f.S - f.U} − ${f.e2 + f.t} = ${f.t}` },
    ".",
  ], { values: { out: f.n }, total: f.N });
}

// x + 5, x − 3, or x
const withX = (c) => (c > 0 ? `x + ${c}` : c < 0 ? `x − ${-c}` : "x");

// L4: a region that isn't pinned down
function underDetermined(rng) {
  for (;;) {
    const T = topic(rng, 3);
    const V = T.verb;
    if (rng.chance(0.65)) {
      // every pair given, all three not: call it x
      const r = threeRegions(rng, true);
      if (rng.chance(0.6)) r[rng.int(0, 2)] = rng.int(0, Math.max(0, r["012"] - 2));
      const f = facts(r);
      const c = [f.sets[0] - f.AB - f.CA, f.sets[1] - f.AB - f.BC, f.sets[2] - f.CA - f.BC]; // only-X = c + x
      const X3 = f.S - f.AB - f.BC - f.CA; // at least one = X3 + x
      const lowT = Math.max(0, ...c.map((x) => -x));
      const minPair = Math.min(f.AB, f.BC, f.CA);
      const highT = Math.min(minPair, f.N - X3);
      if (highT - lowT < 2) continue;
      const which = rng.int(0, 2);
      const want = rng.chance(0.5) ? "max" : "min";
      const ask = which === 0 ? { type: "all" } : which === 1 ? { type: "none" } : { type: "only", i: rng.int(0, 2) };
      // where x sits for this answer: x high makes all three and one-only big, none small
      const xAt = (ask.type === "none") === (want === "max") ? lowT : highT;
      const value = ask.type === "all" ? xAt : ask.type === "none" ? f.N - X3 - xAt : c[ask.i] + xAt;
      if (value <= 0) continue;
      const [A, B, C] = T.L;
      const lead =
        `Call the number in all three x. Then ${A} and ${B} only is ${f.AB} − x, ${B} and ${C} only ${f.BC} − x, ${A} and ${C} only ${f.CA} − x. ` +
        `${A} only is ${f.sets[0]} − ${f.AB} − ${f.CA} + x = ${withX(c[0])}, ${B} only ${withX(c[1])}, ${C} only ${withX(c[2])}. ` +
        `At least one comes to ${f.sets[0]} + ${f.sets[1]} + ${f.sets[2]} − ${f.AB} − ${f.BC} − ${f.CA} + x = ${X3} + x, so none is ${f.N - X3} − x. Every region has to be 0 or more. `;
      const high = `The pairs need x ≤ ${minPair} and none needs x ≤ ${f.N - X3}, so x is at most ${highT}`;
      const low = lowT > 0 ? `The one-only regions need x ≥ ${lowT}` : "x itself can be as low as 0";
      let explanation;
      if (ask.type === "all") {
        explanation =
          want === "max"
            ? [`${lead}The pairs need x ≤ ${minPair} and none needs x ≤ ${f.N - X3}, so `, { hl: `x is at most ${highT}` }, "."]
            : [`${lead}The one-only regions need x ≥ ${lowT}, so `, { hl: `x is at least ${lowT}` }, "."];
      } else {
        const bound = xAt === highT ? `${high}. ` : lowT > 0 ? `${low}, so x is at least ${lowT}. ` : `${low}. `;
        const region = ask.type === "none" ? "none" : `${T.L[ask.i]} only`;
        const hl =
          ask.type === "none"
            ? `none: ${f.N - X3} − ${xAt} = ${value}`
            : `${T.L[ask.i]} only: ${c[ask.i] < 0 ? `${xAt} − ${-c[ask.i]}` : `${xAt} + ${c[ask.i]}`} = ${value}`;
        explanation = [`${lead}${bound}${want === "max" ? "The most" : "The least"} for ${region} comes at x = ${xAt}, so `, { hl }, "."];
      }
      const text = `${setsLine(rng, T, f)} ${pairsLine(T, f)} ${question(T, ask, want)}`;
      const out = finish(4, T, text, r, given3(r, [...SETS3, ...PAIRS3]), { ...ask, want }, explanation, { total: f.N });
      out.item.answer.value = value;
      return out;
    }

    // set totals and none given: the overlaps are free
    const U = rng.int(50, 100);
    const n = rng.int(2, 20);
    const N = U + n;
    const kind = rng.int(0, 2);
    const lo = kind === 0 ? Math.ceil(U * 0.55) : Math.ceil(U * 0.3);
    const sz = [rng.int(lo, U - 3), rng.int(lo, U - 3), rng.int(lo, U - 3)];
    const S = sum(sz);
    let r;
    let value;
    let want;
    let ask;
    let reason;
    if (kind === 0) {
      // the least in all three: nobody is in exactly one
      const t = S - 2 * U;
      if (t < 2) continue;
      r = { 0: 0, 1: 0, 2: 0, "01": U - sz[2], "02": U - sz[1], "12": U - sz[0], "012": t, out: n };
      [ask, want, value] = [{ type: "all" }, "min", t];
      const miss = sz.map((x) => U - x);
      reason = [
        `${N} − ${n} = ${U} ${V} at least one. Of them, ${miss[0]} don't ${V} ${T.O[0]}, ${miss[1]} don't ${V} ${T.O[1]} and ${miss[2]} don't ${V} ${T.O[2]}. At most ${plus(miss)} = ${sum(miss)} miss one or more, so `,
        { hl: `at least ${U} − ${sum(miss)} = ${t}` },
        ` ${V} all three. That happens when nobody misses two of them.`,
      ];
    } else {
      const E = S - U;
      const t = Math.floor(E / 2);
      const two = E - 2 * t;
      const order = [0, 1, 2].sort((i, j) => sz[j] - sz[i]);
      const pair = two ? `${order[0]}${order[1]}`.split("").sort().join("") : null;
      r = { 0: 0, 1: 0, 2: 0, "01": 0, "02": 0, "12": 0, "012": t, out: n };
      if (pair) r[pair] = 1;
      for (let i = 0; i < 3; i++) r[i] = sz[i] - t - (pair && pair.includes(String(i)) ? 1 : 0);
      if (E < 4 || [r[0], r[1], r[2]].some((x) => x < 1)) continue;
      const lead = `${N} − ${n} = ${U} ${V} at least one. Adding the three, ${plus(sz)} = ${S}, counts each of them once for every set they're in, so there are ${S} − ${U} = ${E} extra counts: 1 for each in exactly two and 2 for each in all three. `;
      if (kind === 1) {
        [ask, want, value] = [{ type: "all" }, "max", t];
        reason = [lead + "So ", { hl: E % 2 ? `all three is at most half of ${E}, rounded down: ${t}` : `all three is at most ${E} ÷ 2 = ${t}` }, two ? ", with 1 more in exactly two." : ", with nobody in exactly two."];
      } else {
        [ask, want, value] = [{ type: "atLeast", m: 2 }, "min", t + two];
        reason = [lead + "Each person in two or more gives at most 2, so ", { hl: E % 2 ? `at least half of ${E}, rounded up, which is ${t + two},` : `at least ${E} ÷ 2 = ${t}` }, ` ${V} two or more.`];
      }
    }
    const f = facts(r);
    const text = `${intro(rng, T, N)}${sz[0]} ${V} ${T.O[0]}, ${sz[1]} ${V} ${T.O[1]} and ${sz[2]} ${V} ${T.O[2]}, and ${clause(T, { type: "none" }, n)}. ${question(T, ask, want)}`;
    const out = finish(4, T, text, r, given3(r, [...SETS3, { type: "none" }]), { ...ask, want }, reason, { values: { out: n }, total: f.N });
    out.item.answer.value = value;
    return out;
  }
}

// ── L5: four sets ──
const SUBSETS4 = ["0", "1", "2", "3", "01", "02", "03", "12", "13", "23", "012", "013", "023", "123", "0123"];

function fourSets(rng) {
  const T = topic(rng, 4);
  const V = T.verb;
  const r = { out: rng.int(2, 20) };
  for (const k of SUBSETS4) r[k] = k.length === 1 ? rng.int(12, 45) : k.length === 2 ? rng.int(1, 12) : k.length === 3 ? rng.int(1, 8) : rng.int(1, 6);
  const e = [0, 1, 2, 3, 4].map((m) => (m === 0 ? r.out : measure({ type: "exactly", m }, r, 4)));
  const sets = [0, 1, 2, 3].map((i) => measure({ type: "set", i }, r, 4));
  const S = sum(sets);
  const U = e[1] + e[2] + e[3] + e[4];
  const N = U + r.out;
  const n = r.out;
  const g = (types) => types.map((q) => ({ ...q, value: measure(q, r, 4) }));
  const SETS4 = [{ type: "total" }, ...[0, 1, 2, 3].map((i) => ({ type: "set", i }))];
  const setsText = `${intro(rng, T, N)}${sets[0]} ${V} ${T.O[0]}, ${sets[1]} ${V} ${T.O[1]}, ${sets[2]} ${V} ${T.O[2]} and ${sets[3]} ${V} ${T.O[3]}.`;
  const kind = rng.int(0, 3);
  const exactly = (m, x) => clause(T, m === 4 ? { type: "all" } : { type: "exactly", m }, x);
  const extra = `${N} − ${n} = ${U} ${V} at least one. The four totals add to ${plus(sets)} = ${S}, counting each of them once for every set they're in, so there are ${S} − ${U} = ${S - U} extra counts: 1 for each in exactly two, 2 for each in exactly three, 3 for each in all four. `;

  if (kind === 0) {
    const ask = { type: "none" };
    const text = `${setsText} ${exactly(2, e[2])}, ${exactly(3, e[3])} and ${exactly(4, e[4])}. ${question(T, ask)}`;
    return finish(5, T, text, r, g([...SETS4, { type: "exactly", m: 2 }, { type: "exactly", m: 3 }, { type: "all" }]), ask, [
      `The four totals add to ${plus(sets)} = ${S}, counting each person once for every set they're in. Take off the repeats: exactly one is ${S} − 2 × ${e[2]} − 3 × ${e[3]} − 4 × ${e[4]} = ${e[1]}. So ${plus([e[1], e[2], e[3], e[4]])} = ${U} ${V} at least one, and `,
      { hl: `none: ${N} − ${U} = ${n}` },
      ".",
    ], { values: { "0123": e[4] }, total: N });
  }
  if (kind === 1) {
    const ask = rng.chance(0.6) ? { type: "exactly", m: 2 } : { type: "exactly", m: 1 };
    const text = `${setsText} ${clause(T, { type: "none" }, n)}, ${exactly(3, e[3])} and ${exactly(4, e[4])}. ${question(T, ask)}`;
    const two = `Exactly two: ${S - U} − 2 × ${e[3]} − 3 × ${e[4]} = ${e[2]}`;
    const explanation = ask.m === 2 ? [extra, { hl: two }, "."] : [`${extra}${two}. `, { hl: `Exactly one: ${U} − ${e[2]} − ${e[3]} − ${e[4]} = ${e[1]}` }, "."];
    return finish(5, T, text, r, g([...SETS4, { type: "none" }, { type: "exactly", m: 3 }, { type: "all" }]), ask, explanation, { values: { "0123": e[4], out: n }, total: N });
  }
  if (kind === 2) {
    const ask = { type: "exactly", m: 3 };
    const text = `${setsText} ${clause(T, { type: "none" }, n)}, ${exactly(2, e[2])} and ${exactly(4, e[4])}. ${question(T, ask)}`;
    return finish(5, T, text, r, g([...SETS4, { type: "none" }, { type: "exactly", m: 2 }, { type: "all" }]), ask, [
      extra,
      { hl: `Exactly three: (${S - U} − ${e[2]} − 3 × ${e[4]}) ÷ 2 = ${e[3]}` },
      ".",
    ], { values: { "0123": e[4], out: n }, total: N });
  }
  // read the diagram: every region is drawn
  const [i, j] = rng.shuffle([0, 1, 2, 3]).slice(0, 2).sort((p, q) => p - q);
  const ask = rng.pick([
    { type: "exactly", m: 2 },
    { type: "exactly", m: 1 },
    { type: "atLeast", m: 3 },
    { type: "inter", i, j },
    { type: "butNot", i, j },
    { type: "butNot", i: j, j: i },
  ]);
  const text = `The table shows how many of ${N} ${T.who} ${V} each mix of ${and(T.O)}. ${question(T, ask)}`;
  const parts = SUBSETS4.filter((k) => measure(ask, { [k]: 1 }, 4) === 1);
  const name = (k) => (k.length === 4 ? "all four" : `${and(members(k).map((x) => T.L[x]))}${k.length === 1 ? " only" : ""}`);
  const value = sum(parts.map((k) => r[k]));
  return finish(5, T, text, r, g([{ type: "total" }]), ask, [
    `The regions that count are ${and(parts.map((k) => `${name(k)} (${r[k]})`))}. `,
    { hl: `${plus(parts.map((k) => r[k]))} = ${value}` },
    ".",
  ], { values: Object.fromEntries([...SUBSETS4, "out"].map((k) => [k, r[k]])), total: N });
}

const MAKERS = [twoSets, threeDirect, threeCounts, underDetermined, fourSets];

// The item and the regions behind it (the test checks both).
function build(level, rng) {
  return MAKERS[Math.min(Math.max(level, 1), 5) - 1](rng);
}

const generate = (level, rng) => build(level, rng).item;

const card = {
  intro: "Fill the diagram from the middle out: all the sets first, then each pair, then each set on its own. Every person sits in exactly one region, so the regions add up to the total.",
  levels: [
    { title: "Two sets", how: "Only A is A minus both. At least one is A + B − both, and neither is the total minus that. If neither is given, both is A + B minus the number in at least one.", ex: ["seed:9", "seed:3"] },
    { title: "Three sets", how: "Start in the middle with all three. Each pair only is the pair minus all three. Each set only is the set minus its two pair regions and the middle. Add the seven regions and take them from the total for none.", ex: ["seed:1", "seed:14"] },
    { title: "Exactly one, at least two", how: "Adding the three totals counts a person once per set. So that sum minus the number in at least one equals exactly two plus twice all three. Use it when the pairs aren't given.", ex: ["seed:9", "seed:4"] },
    { title: "When a region isn't fixed", how: "Call the unknown region x and write every other region in terms of it. Each must be 0 or more, which gives a range for x. The answer sits at one end of the range.", ex: ["seed:7", "seed:3"] },
    { title: "Four sets", how: "The four totals add to exactly one + 2 × exactly two + 3 × exactly three + 4 × all four. With the number in at least one, that gives the missing count. On the diagram, list the regions that count before adding.", ex: ["seed:1", "seed:3"] },
  ],
};

module.exports = { id: "dilr-venn", pars: PARS, generate, card, build, measure };
