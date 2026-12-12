// dilr-venn: 400 items per level. Each question is read back from its text
// (and its figure), the regions behind it are checked against every number
// it quotes, and the answer is found again by listing every way to fill
// the diagram that fits the data.
const test = require("node:test");
const assert = require("node:assert/strict");
const gen = require("./dilr-venn");
const { check } = require("../formats");
const { figureProblem } = require("../figures");
const { makeRng } = require("../../lib/rng");

// ── shared checks, the same block in every generator test ──
const SUPS = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const SUBS = "₀₁₂₃₄₅₆₇₈₉";
// superscripts to ^n, subscripts to _n, thousands commas dropped: "2¹⁰" → "2^10"
const plain = (s) =>
  s
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (m) => `^${[...m].map((c) => SUPS.indexOf(c)).join("")}`)
    .replace(/[₀₁₂₃₄₅₆₇₈₉]+/g, (m) => `_${[...m].map((c) => SUBS.indexOf(c)).join("")}`)
    .replace(/(\d),(?=\d{3})/g, "$1");
const numbersIn = (s) => plain(s).match(/\d+(?:\.\d+)?/g) || [];
const BAD_COPY = /\b(crucial|key|leverage|delve|simply)\b|note that|!|undefined|NaN|Infinity|\bnull\b|\[object|—|–/i;
const asShown = (v) => String(Math.round(v * 100) / 100);
const SEEDS = Array.from({ length: 400 }, (_, i) => i + 1);
const BUILT = {};
const ITEMS = {};
for (let level = 1; level <= 5; level++) {
  BUILT[level] = SEEDS.map((s) => gen.build(level, makeRng(s)));
  ITEMS[level] = BUILT[level].map((b) => b.item);
}

function checkItem(item, label) {
  assert.ok(typeof item.key === "string" && item.key.length >= 1 && item.key.length <= 40, `${label}: key "${item.key}"`);
  // the key holds no number the question doesn't already show, so it can't give the answer away
  const shown = new Set(numbersIn(item.prompt.text));
  for (const t of numbersIn(item.key.slice(item.key.indexOf(":") + 1))) {
    assert.ok(shown.has(t), `${label}: key "${item.key}" holds ${t}, which "${item.prompt.text}" doesn't show`);
  }
  assert.ok(Array.isArray(item.explanation) && item.explanation.length > 0, `${label}: explanation`);
  let marked = 0;
  for (const part of item.explanation) {
    const isHl = part && typeof part === "object" && Object.keys(part).length === 1 && typeof part.hl === "string";
    assert.ok(typeof part === "string" || isHl, `${label}: explanation part ${JSON.stringify(part)}`);
    const text = isHl ? part.hl : part;
    if (isHl) marked++;
    assert.ok(text.length > 0, `${label}: empty explanation part`);
    assert.doesNotMatch(text, BAD_COPY, `${label}: "${text}"`);
  }
  assert.equal(marked, 1, `${label}: one highlighted line`);
  const { format, answer } = item;
  if (format === "tita-number") {
    assert.ok(Number.isFinite(answer.value), `${label}: value`);
    if (!Number.isInteger(answer.value)) assert.ok(answer.tol > 0, `${label}: a decimal answer needs a tolerance`);
    const right = asShown(answer.value);
    assert.ok(right.length <= 12, `${label}: ${right} doesn't fit the box`);
    assert.equal(check(format, answer, { value: right }).ok, true, `${label}: ${right} should be right`);
    assert.equal(check(format, answer, { value: String(answer.value + 1) }).ok, false, `${label}: off by one should be wrong`);
  } else {
    assert.fail(`${label}: unexpected format ${format}`);
  }
}

test("every item passes the shared checks and rebuilds the same from its seed", () => {
  for (let level = 1; level <= 5; level++) {
    ITEMS[level].forEach((item, i) => {
      const label = `L${level} seed ${SEEDS[i]}`;
      checkItem(item, label);
      assert.deepEqual(gen.generate(level, makeRng(SEEDS[i])), item, `${label}: same seed, same item`);
    });
  }
});
// ── end of shared checks ──

assert.equal(gen.id, "dilr-venn");
assert.deepEqual(gen.pars, [30, 60, 90, 120, 150]);

// ── this test's own reading of a region map ──
const inRegion = (key) => (key === "out" ? [] : [...key].map(Number));
function count(q, regions, n) {
  let s = 0;
  for (const [key, v] of Object.entries(regions)) {
    const m = inRegion(key);
    const has = (i) => m.includes(i);
    const yes = {
      total: true,
      none: m.length === 0,
      set: has(q.i),
      inter: has(q.i) && has(q.j),
      all: m.length === n,
      only: m.length === 1 && has(q.i),
      pairOnly: m.length === 2 && has(q.i) && has(q.j),
      exactly: m.length === q.m,
      atLeast: m.length >= q.m,
      butNot: has(q.i) && !has(q.j),
    }[q.type];
    assert.notEqual(yes, undefined, q.type);
    if (yes) s += v;
  }
  return s;
}

// ── reading the question back from its words ──
const VERB = "(?:takes?|likes?|plays?|speaks?|owns?|watch(?:es)?)";
const WORDS = { one: 1, two: 2, three: 3, four: 4 };

function reader(labels) {
  const setOf = (obj) => {
    const i = labels.findIndex((l) => l.toLowerCase() === obj.replace(/^(a|the) /, "").toLowerCase());
    assert.ok(i >= 0, `"${obj}" isn't one of ${labels.join(", ")}`);
    return i;
  };
  // what follows the verb
  return (rest) => {
    let m;
    if ((m = rest.match(/^(.+) and (.+) but not (.+)$/))) {
      const [i, j] = [setOf(m[1]), setOf(m[2])].sort();
      assert.equal(setOf(m[3]), 3 - i - j);
      return { type: "pairOnly", i, j };
    }
    if ((m = rest.match(/^(.+) but not (.+)$/))) return { type: "butNot", i: setOf(m[1]), j: setOf(m[2]) };
    if ((m = rest.match(/^both (.+) and (.+)$/))) {
      const [i, j] = [setOf(m[1]), setOf(m[2])].sort();
      return { type: "inter", i, j };
    }
    if (rest === "both") return { type: "inter", i: 0, j: 1 };
    if (rest === "neither" || /^none of the (three|four)$/.test(rest)) return { type: "none" };
    if ((m = rest.match(/^all (three|four)$/))) return { type: "all" };
    if ((m = rest.match(/^exactly (one|two|three) of the (two|three|four)$/))) return { type: "exactly", m: WORDS[m[1]] };
    if ((m = rest.match(/^at least (two|three) of the (three|four)$/))) return { type: "atLeast", m: WORDS[m[1]] };
    if ((m = rest.match(/^only (.+)$/))) return { type: "only", i: setOf(m[1]) };
    return { type: "set", i: setOf(rest) };
  };
}

function readItem(item) {
  const { text, figure } = item.prompt;
  const n = figure.sets.length;
  const read = reader(figure.sets);
  const cut = text.lastIndexOf(". ") + 2;
  const data = text.slice(0, cut);
  const q = text.slice(cut);
  const givens = [];
  const total = data.match(/^(?:Of|In a group of|A survey of|The table shows how many of) (\d+) /);
  if (total) givens.push({ type: "total", value: Number(total[1]) });
  const clauses = new RegExp(`(\\d+) ${VERB} (.+?)(?=, \\d|, and \\d| and \\d|\\. |\\.$)`, "g");
  for (const m of data.matchAll(clauses)) givens.push({ ...read(m[2]), value: Number(m[1]) });
  // every number in the data is one of these
  assert.deepEqual(numbersIn(data).map(Number).sort((a, b) => a - b), givens.map((g) => g.value).sort((a, b) => a - b), `all of "${data}" is read`);
  let ask;
  let want = null;
  let m;
  if ((m = q.match(/^How many (\w+) were surveyed\?$/))) ask = { type: "total" };
  else if ((m = q.match(new RegExp(`^How many ${VERB} (.+)\\?$`)))) ask = read(m[1]);
  else if ((m = q.match(new RegExp(`^What is the (largest|smallest) number who could ${VERB} (.+)\\?$`)))) {
    ask = read(m[2]);
    want = m[1] === "largest" ? "max" : "min";
  } else assert.fail(`question not recognised: ${q}`);
  return { n, givens, ask, want };
}

// ── every way to fill the diagram ──
// Two or three sets. The middle regions are listed one by one; each set
// alone follows from its total, and none from the total or the "none"
// count. The last middle region (bc, or "only B" when B's total isn't
// given) is a straight line: every region and every quoted count changes
// steadily with it, so the values that fit form a run (or one point, when
// a count pins it), and the asked count is at its least and most at the
// two ends of that run.
function allFills({ n, givens, ask }) {
  const G = (type, i, j) => givens.find((g) => g.type === type && (i === undefined || g.i === i) && (j === undefined || g.j === j));
  const total = G("total");
  const none = G("none");
  const sz = [0, 1, 2].map((i) => G("set", i));
  const top = Math.max(...givens.map((g) => g.value));
  // regions in a fixed order, and each count as the regions it adds up
  const KEYS = n === 2 ? ["0", "1", "01", "out"] : ["0", "1", "2", "01", "02", "12", "012", "out"];
  const coef = (q) => KEYS.map((k) => count(q, { [k]: 1 }, n));
  const forms = givens.map((g) => ({ c: coef(g), value: g.value }));
  const askC = coef(ask);
  const dot = (c, r) => {
    let s = 0;
    for (let k = 0; k < c.length; k++) s += c[k] * r[k];
    return s;
  };
  const found = [];
  // base: the regions with the free one at 0; dir: how they move per 1
  const tryLine = (base, dir) => {
    let lo = 0;
    let hi = top;
    let pin = null;
    for (let k = 0; k < base.length; k++) {
      if (dir[k] > 0) lo = Math.max(lo, Math.ceil(-base[k] / dir[k]));
      else if (dir[k] < 0) hi = Math.min(hi, Math.floor(base[k] / -dir[k]));
      else if (base[k] < 0) return;
    }
    if (lo > hi) return;
    for (const f of forms) {
      const a = dot(f.c, base);
      const slope = dot(f.c, dir);
      if (slope === 0) {
        if (a !== f.value) return;
      } else {
        const x = (f.value - a) / slope;
        if (!Number.isInteger(x) || (pin !== null && pin !== x)) return;
        pin = x;
      }
    }
    for (const x of pin === null ? [lo, hi] : [pin]) {
      if (x < lo || x > hi) continue;
      const r = base.map((v, k) => v + x * dir[k]);
      // the long way round, as a check on the shortcut (the first few are enough)
      if (found.length < 50) {
        const regions = Object.fromEntries(KEYS.map((k, i) => [k, r[i]]));
        assert.ok(r.every((v) => v >= 0));
        for (const g of givens) assert.equal(count(g, regions, n), g.value);
      }
      found.push(dot(askC, r));
    }
  };
  // none comes from the total if it's given, else from the none count
  const withOut = (inner, innerDir) => {
    const sumIn = inner.reduce((s, v) => s + v, 0);
    const sumDir = innerDir.reduce((s, v) => s + v, 0);
    if (total) return [[...inner, total.value - sumIn], [...innerDir, -sumDir]];
    assert.ok(none, "a total or a none count is given");
    return [[...inner, none.value], [...innerDir, 0]];
  };

  if (n === 2) {
    assert.ok(sz[0], "set A's total is given");
    const a = sz[0].value;
    for (let both = 0; both <= a; both++) {
      if (sz[1]) {
        const b = sz[1].value;
        if (both > b) break;
        tryLine(...withOut([a - both, b - both, both], [0, 0, 0]));
      } else {
        // B's total isn't given: "only B" is the free region
        tryLine(...withOut([a - both, 0, both], [0, 1, 0]));
      }
    }
  } else {
    assert.ok(sz.every(Boolean), "every set's total is given");
    const [a, b, c] = sz.map((g) => g.value);
    const all = G("all");
    const pair = (i, j) => G("inter", i, j);
    for (let t = 0; t <= Math.min(a, b, c); t++) {
      if (all && t !== all.value) continue;
      const abs = pair(0, 1) ? [pair(0, 1).value - t] : Array.from({ length: Math.min(a, b) - t + 1 }, (_, k) => k);
      for (const ab of abs) {
        if (ab < 0) continue;
        const acs = pair(0, 2) ? [pair(0, 2).value - t] : Array.from({ length: Math.max(0, Math.min(a - t - ab, c - t) + 1) }, (_, k) => k);
        for (const ac of acs) {
          if (ac < 0 || a - t - ab - ac < 0) continue;
          // the free region is bc ("B and C only"); B only and C only move against it
          tryLine(...withOut([a - t - ab - ac, b - t - ab, c - t - ac, ab, ac, 0, t], [0, -1, -1, 0, 0, 1, 0]));
        }
      }
    }
  }
  return found;
}

// Four sets: by how many sets each person is in (e[0] is none). The four
// totals add up to e1 + 2·e2 + 3·e3 + 4·e4 whatever the diagram, so list
// every split of the people that fits that and the counts given.
function fourByCount({ givens, ask }) {
  const N = givens.find((g) => g.type === "total").value;
  const S = givens.filter((g) => g.type === "set").reduce((s, g) => s + g.value, 0);
  const fixed = Array(5).fill(null);
  for (const g of givens) {
    if (g.type === "none") fixed[0] = g.value;
    if (g.type === "all") fixed[4] = g.value;
    if (g.type === "exactly") fixed[g.m] = g.value;
  }
  const free = [0, 1, 2, 3, 4].filter((m) => fixed[m] === null);
  assert.equal(free.length, 2, "two counts are unknown");
  const found = [];
  for (let x = 0; x <= N; x++) {
    const e = fixed.slice();
    e[free[0]] = x;
    e[free[1]] = N - e.reduce((s, v) => s + (v || 0), 0);
    if (e[free[1]] < 0) continue;
    if (e[1] + 2 * e[2] + 3 * e[3] + 4 * e[4] !== S) continue;
    found.push(ask.type === "none" ? e[0] : e[ask.m]);
  }
  return found;
}

// the region a one-region question asks about, if it is one
function regionOf(ask, n) {
  if (ask.type === "none") return "out";
  if (ask.type === "all") return n === 2 ? "01" : n === 3 ? "012" : "0123";
  if (ask.type === "inter" && n === 2) return "01";
  if (ask.type === "only") return String(ask.i);
  if (ask.type === "pairOnly") return `${ask.i}${ask.j}`;
  return null;
}

function checkRegions(built, read, label) {
  const { regions, n } = built.model;
  const keys = Object.keys(regions);
  assert.equal(keys.length, 2 ** n, `${label}: every region`);
  for (const v of Object.values(regions)) assert.ok(Number.isInteger(v) && v >= 0, `${label}: region ${v}`);
  for (const g of read.givens) assert.equal(count(g, regions, n), g.value, `${label}: ${JSON.stringify(g)} doesn't match the regions`);
  const fig = built.item.prompt.figure;
  assert.equal(figureProblem(fig), null);
  assert.equal(fig.sets.length, n);
  if (fig.total !== undefined) assert.equal(fig.total, count({ type: "total" }, regions, n));
  for (const [k, v] of Object.entries(fig.values || {})) assert.equal(v, regions[k], `${label}: figure region ${k}`);
  // the figure never shows the region asked about, or the total when that's asked
  if (read.ask.type === "total") assert.equal(fig.total, undefined, label);
  const asked = regionOf(read.ask, n);
  if (asked && n < 4) assert.ok(!(asked in (fig.values || {})), `${label}: the figure shows the answer`);
}

const kinds = (level) => new Set(BUILT[level].map((b, i) => {
  const r = readItem(ITEMS[level][i]);
  return `${r.ask.type}${r.ask.m || ""} ${r.want || ""}`;
}));

for (const level of [1, 2, 3]) {
  test(`L${level}: the data pins the answer, checked by listing every fill`, () => {
    BUILT[level].forEach((built, i) => {
      const item = built.item;
      const label = `L${level} seed ${SEEDS[i]}: ${item.prompt.text}`;
      const read = readItem(item);
      assert.equal(read.n, level === 1 ? 2 : 3);
      assert.equal(read.want, null);
      checkRegions(built, read, label);
      assert.equal(item.answer.value, count(read.ask, built.model.regions, read.n), label);
      const fills = allFills(read);
      assert.ok(fills.length > 0, `${label}: no fill`);
      assert.deepEqual([...new Set(fills)], [item.answer.value], `${label}: the data allows ${[...new Set(fills)].join(", ")}`);
    });
  });
}

test("L4: the least or most of a region, checked by listing every fill", () => {
  BUILT[4].forEach((built, i) => {
    const item = built.item;
    const label = `L4 seed ${SEEDS[i]}: ${item.prompt.text}`;
    const read = readItem(item);
    assert.equal(read.n, 3);
    assert.ok(read.want, label);
    checkRegions(built, read, label);
    const fills = allFills(read);
    const lo = Math.min(...fills);
    const hi = Math.max(...fills);
    assert.ok(hi > lo, `${label}: the region is pinned, so it isn't a min-max question`);
    assert.equal(item.answer.value, read.want === "max" ? hi : lo, `${label}: range ${lo} to ${hi}`);
    assert.ok(item.answer.value > 0, label);
    const actual = count(read.ask, built.model.regions, 3);
    assert.ok(actual >= lo && actual <= hi);
  });
});

test("L5: four sets, by counting or from the diagram", () => {
  let drawn = 0;
  BUILT[5].forEach((built, i) => {
    const item = built.item;
    const label = `L5 seed ${SEEDS[i]}: ${item.prompt.text}`;
    const read = readItem(item);
    assert.equal(read.n, 4);
    checkRegions(built, read, label);
    const fig = item.prompt.figure;
    if (Object.keys(fig.values || {}).length === 16) {
      // every region drawn: the answer is a sum of the right ones
      drawn++;
      assert.deepEqual(read.givens.map((g) => g.type), ["total"]);
      assert.equal(item.answer.value, count(read.ask, fig.values, 4), label);
      assert.equal(Object.values(fig.values).reduce((s, v) => s + v, 0), fig.total);
    } else {
      assert.ok(Object.keys(fig.values).every((k) => k === "0123" || k === "out"), label);
      const found = fourByCount(read);
      assert.deepEqual([...new Set(found)], [item.answer.value], `${label}: ${found.join(", ")}`);
    }
  });
  assert.ok(drawn > 50 && drawn < 160, `${drawn} diagram items`);
});

test("each level asks a mix of questions", () => {
  assert.ok(kinds(1).size >= 5, [...kinds(1)].join(", "));
  assert.ok(kinds(2).size >= 4, [...kinds(2)].join(", "));
  assert.ok(kinds(3).size >= 3, [...kinds(3)].join(", "));
  assert.ok(kinds(4).size >= 7, [...kinds(4)].join(", "));
  assert.ok(kinds(5).size >= 5, [...kinds(5)].join(", "));
});

test("the working states the answer, and the copy is clean", () => {
  for (let level = 1; level <= 5; level++) {
    for (const item of ITEMS[level]) {
      const hl = item.explanation.find((p) => typeof p !== "string").hl;
      assert.ok(numbersIn(hl).includes(String(item.answer.value)), `L${level}: "${hl}" doesn't give ${item.answer.value}`);
      assert.doesNotMatch(item.prompt.text, BAD_COPY, item.prompt.text);
      assert.doesNotMatch(item.prompt.text, /\b1 (take|like|play|speak|own|watch)\b/, item.prompt.text);
      assert.equal(item.prompt.suffix, item.prompt.text.match(/(students|people|children|employees|households|viewers)/)[1]);
    }
  }
});

test("the brute force catches a wrong answer", () => {
  // a fill search that can see the data must reject a changed answer
  const built = BUILT[2][0];
  const read = readItem(built.item);
  const fills = allFills(read);
  assert.ok(!fills.includes(built.item.answer.value + 1));
  // and drop one given: the answer is no longer pinned
  const loose = { ...read, givens: read.givens.filter((g) => g.type !== "all") };
  assert.ok(new Set(allFills(loose)).size > 1);
});

test("fast enough to make on demand", () => {
  const t0 = process.hrtime.bigint();
  let n = 0;
  for (let level = 1; level <= 5; level++) {
    for (let s = 5000; s < 5400; s++) {
      gen.generate(level, makeRng(s));
      n++;
    }
  }
  const ms = Number(process.hrtime.bigint() - t0) / 1e6 / n;
  assert.ok(ms < 2, `${ms.toFixed(3)} ms per item`);
});
