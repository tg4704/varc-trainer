// dilr-minmax: 400 items per level. Each question is read back from its
// prompt text alone, and its answer found again by brute force: every
// arrangement (or every Venn split) that fits the words is listed, and the
// answer has to be the most or least of them.
const test = require("node:test");
const assert = require("node:assert/strict");
const gen = require("./dilr-minmax");
const { check } = require("../formats");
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
const ITEMS = {};
for (let level = 1; level <= 5; level++) ITEMS[level] = SEEDS.map((s) => gen.generate(level, makeRng(s)));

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
  const { format, prompt, answer } = item;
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

assert.equal(gen.id, "dilr-minmax");
assert.deepEqual(gen.pars, [30, 45, 60, 75, 90]);

const num = (re, text) => {
  const m = text.match(re);
  return m ? Number(m[1]) : null;
};

// Every way to share `total` among k ranks, largest first: x[i] ≥ x[i + 1]
// (or > when diff), each within [lo[i], hi[i]]. Returns the least and most
// rank r can be, and how many arrangements there are.
function brute({ k, total, lo, hi, diff, r }) {
  const d = diff ? 1 : 0;
  const floorAfter = Array(k + 1).fill(0);
  for (let i = k - 1; i >= 0; i--) floorAfter[i] = floorAfter[i + 1] + lo[i];
  const x = Array(k);
  let least = Infinity;
  let most = -Infinity;
  let count = 0;
  const go = (i, used, cap) => {
    if (i === k - 1) {
      const v = total - used;
      if (v < lo[i] || v > hi[i] || v > cap) return;
      x[i] = v;
      count++;
      least = Math.min(least, x[r]);
      most = Math.max(most, x[r]);
      return;
    }
    for (let v = Math.min(hi[i], cap); v >= lo[i]; v--) {
      if (used + v + floorAfter[i + 1] > total) continue; // too much already
      if (used + v * (k - i) < total) break; // the rest are at most v each: can't reach the total
      x[i] = v;
      go(i + 1, used + v, v - d);
    }
  };
  go(0, 0, Infinity);
  return { least, most, count };
}

const fill = (k, v) => Array(k).fill(v);
function answerOf(model) {
  const b = brute(model);
  assert.ok(b.count > 0, "no arrangement fits");
  return model.want === "max" ? b.most : b.least;
}

// ── L1, L2: read back the story ──
const HOLDERS = /(\d+) (?:boxes|shelves|children|cities|halls|batters)\b/;
const THINGS = /(\d+) (?:marbles|books|sweets|new trainees|students|runs)\b/;
function shareModel(text) {
  const k = num(HOLDERS, text);
  const total = num(THINGS, text);
  assert.ok(k && total, text);
  const lo = num(/at least (\d+)/, text) ?? 0;
  const hi = num(/more than (\d+)/, text) ?? total;
  const diff = /No two/.test(text);
  const q = text.slice(text.lastIndexOf(". ") + 2);
  let r;
  let want;
  if (/^What is the (largest|highest) [^?]*(one \w+ can|any one of them can)/.test(q)) [r, want] = [0, "max"];
  else if (/^What is the (smallest|lowest) [^?]*(fullest|with the most|top score)/.test(q)) [r, want] = [0, "min"];
  else if (/^What is the (largest|highest) [^?]*(emptiest|with the fewest|lowest score)/.test(q)) [r, want] = [k - 1, "max"];
  else if (/^What is the (smallest|lowest) [^?]*(a box|a shelf|a child|a city|a hall|any one of them can)/.test(q)) [r, want] = [k - 1, "min"];
  else assert.fail(`question not recognised: ${q}`);
  return { k, total, lo: fill(k, lo), hi: fill(k, hi), diff, r, want };
}

test("L1: one rule, answers checked by brute force", () => {
  const asks = new Set();
  const rules = new Set();
  for (const item of ITEMS[1]) {
    const t = item.prompt.text;
    assert.doesNotMatch(t, /No two/, t);
    const m = shareModel(t);
    asks.add(`${m.r === 0 ? "top" : "bottom"} ${m.want}`);
    rules.add(m.lo[0] > 0 ? "floor" : m.hi[0] < m.total ? "cap" : "total only");
    assert.equal(item.answer.value, answerOf(m), t);
  }
  assert.equal(asks.size, 4, [...asks].join(", "));
  assert.equal(rules.size, 3);
});

test("L2: all different, answers checked by brute force", () => {
  const asks = new Set();
  for (const item of ITEMS[2]) {
    const t = item.prompt.text;
    const m = shareModel(t);
    assert.ok(m.diff, t);
    asks.add(`${m.r === 0 ? "top" : "bottom"} ${m.want}`);
    assert.equal(item.answer.value, answerOf(m), t);
  }
  assert.equal(asks.size, 4);
});

// ── L3: the order comes from the comparisons ──
const CMP = /([A-Z][a-z]+)(?: (?:has|scored|made|read))? (more|at least as (?:many|much))(?: \w+)? (?:than|as) ([A-Z][a-z]+)/g;
function orderedModel(text) {
  const total = num(/(\d+) (?:sweets|points|runs|books|staff)\b/, text);
  const floor = num(/at least (\d+)\./, text);
  assert.ok(total && floor, text);
  const pairs = [...text.matchAll(CMP)];
  const strict = new Set(pairs.map((p) => p[2] === "more"));
  assert.equal(strict.size, 1, `${text}: all "more than" or all "at least as"`);
  // the chain: everyone but the top is below exactly one other
  const below = new Map(pairs.map((p) => [p[1], p[3]]));
  const above = new Set(pairs.map((p) => p[3]));
  const top = [...below.keys()].filter((n) => !above.has(n));
  assert.equal(top.length, 1, `${text}: one person on top`);
  const names = [top[0]];
  while (below.has(names[names.length - 1])) names.push(below.get(names[names.length - 1]));
  const k = names.length;
  assert.equal(pairs.length, k - 1, text);
  const cap = text.match(/([A-Z][a-z]+) (?:has|scored|made|read) at most (\d+)\./);
  const hi = fill(k, total);
  if (cap) {
    assert.equal(cap[1], names[0], `${text}: the cap is on the top person`);
    hi[0] = Number(cap[2]);
  }
  const q = text.match(/What is the (largest|smallest|highest|lowest) [^?]*?([A-Z][a-z]+)(?: office)? (?:can|could)/);
  assert.ok(q, text);
  const r = names.indexOf(q[2]);
  assert.ok(r > 0 && r < k - 1, `${text}: asks about someone in the middle`);
  // everyone named in the first sentence is in the chain
  const first = text.slice(0, text.indexOf("."));
  for (const n of names) assert.ok(first.includes(n), `${text}: ${n} is introduced`);
  return { k, total, lo: fill(k, floor), hi, diff: strict.has(true), r, want: /largest|highest/.test(q[1]) ? "max" : "min", names };
}

test("L3: an order with limits, answers checked by brute force", () => {
  const seen = new Set();
  for (const item of ITEMS[3]) {
    const t = item.prompt.text;
    const m = orderedModel(t);
    seen.add(`${m.want} ${m.diff ? "different" : "ties"} ${m.hi[0] < m.total ? "capped" : "open"}`);
    assert.ok(m.k >= 4 && m.k <= 6);
    const v = answerOf(m);
    assert.equal(item.answer.value, v, t);
    // not decided by the floor alone: the floor chain gives rank r at least
    // floor + (places below r) when all different
    const d = m.diff ? 1 : 0;
    const floorChain = m.lo[0] + (m.k - 1 - m.r) * d;
    if (m.want === "max") assert.ok(v >= floorChain + 2, `${t}: ${v} is just the floor`);
    else {
      assert.ok(m.hi[0] < m.total, `${t}: a least needs a cap`);
      assert.ok(v > floorChain && v <= m.hi[0] - m.r * d - 2, `${t}: ${v} is set by a limit alone`);
    }
  }
  assert.ok(seen.size >= 5, [...seen].join(", "));
});

test("L3: the example arrangement in the working fits every rule", () => {
  for (const item of ITEMS[3].slice(0, 200)) {
    const m = orderedModel(item.prompt.text);
    const ex = item.explanation[item.explanation.length - 1];
    const vals = m.names.map((n) => Number(ex.match(new RegExp(`${n} (\\d+)`))[1]));
    assert.equal(vals.reduce((s, x) => s + x, 0), m.total);
    vals.forEach((x, i) => {
      assert.ok(x >= m.lo[i] && x <= m.hi[i]);
      if (i) assert.ok(m.diff ? vals[i - 1] > x : vals[i - 1] >= x);
    });
    assert.equal(vals[m.r], item.answer.value);
  }
});

// ── L4: overlaps, every split of the Venn diagram ──
// Two groups: both runs over everything possible. Three: all three (t) and
// the three "only these two" regions; each "only one" region and "none"
// follow from the totals. The asked count rises with the last region (bc)
// or doesn't depend on it, so its two ends are enough.
function overlapAnswer({ N, sizes, everyone, noneAtLeast, ask, want }) {
  const vals = [];
  if (sizes.length === 2) {
    const [a, b] = sizes;
    for (let both = 0; both <= Math.min(a, b); both++) {
      const none = N - (a + b - both);
      if (none < (noneAtLeast || 0)) continue;
      vals.push(ask === "both" ? both : none);
    }
  } else {
    const [a, b, c] = sizes;
    const S = a + b + c;
    for (let t = 0; t <= Math.min(a, b, c); t++) {
      for (let ab = 0; ab <= Math.min(a, b) - t; ab++) {
        for (let ac = 0; ac <= Math.min(a - t - ab, c - t); ac++) {
          const hiBc = Math.min(b - t - ab, c - t - ac);
          // none = N − (S − ab − ac − bc − 2t) has to be 0 or more (exactly 0 when everyone is in one)
          const need = S - ab - ac - 2 * t - N;
          const loBc = Math.max(0, need);
          const ends = everyone ? [need] : [loBc, hiBc];
          for (const bc of ends) {
            if (bc < loBc || bc > hiBc) continue;
            if (everyone && bc !== need) continue;
            vals.push(ask === "all" ? t : t + ab + ac + bc);
          }
        }
      }
    }
  }
  assert.ok(vals.length, "no split fits");
  return want === "max" ? Math.max(...vals) : Math.min(...vals);
}

const VERBS = "(?:like|play|speak|own|watch)";
function overlapModel(text) {
  const pct = /%/.test(text);
  const N = pct ? 100 : num(/(?:Of|Each of) (\d+)/, text);
  const sizes = [...text.matchAll(new RegExp(`(\\d+)%? ${VERBS} (?!neither|both|all|at least)`, "g"))].map((m) => Number(m[1]));
  assert.ok(N && (sizes.length === 2 || sizes.length === 3), text);
  const noneAtLeast = num(new RegExp(`at least (\\d+) ${VERBS} neither`), text);
  const everyone = /^Each of \d+ \w+ \w+ at least one of/.test(text);
  const q = text.slice(text.lastIndexOf("What is"));
  let ask;
  if (/both\?$/.test(q)) ask = "both";
  else if (/neither\?$/.test(q)) ask = "neither";
  else if (/all three\?$/.test(q)) ask = "all";
  else if (/at least two of the three\?$/.test(q)) ask = "atLeastTwo";
  else assert.fail(q);
  const want = /largest/.test(q) ? "max" : "min";
  return { N, sizes, everyone, noneAtLeast, ask, want, pct };
}

test("L4: overlaps of 2 or 3 groups, answers checked by brute force", () => {
  const seen = new Set();
  for (const item of ITEMS[4]) {
    const t = item.prompt.text;
    const m = overlapModel(t);
    seen.add(`${m.sizes.length} ${m.ask} ${m.want}${m.everyone ? " everyone" : ""}${m.noneAtLeast ? " some neither" : ""}`);
    if (m.pct) assert.equal(item.prompt.suffix, "%");
    assert.ok(item.answer.value > 0, t);
    assert.equal(item.answer.value, overlapAnswer(m), t);
  }
  assert.equal(seen.size, 6, [...seen].join(", "));
});

// ── L5: averages ──
function averageModel(text) {
  let m;
  if ((m = text.match(/^In a test, (\d+) students scored different whole-number marks, with an average of (\d+)\. The top score was (\d+)\. What is the (lowest|highest) the bottom score could be\?$/))) {
    const [k, A, H] = m.slice(1, 4).map(Number);
    const hi = fill(k, k * A);
    const lo = fill(k, 0);
    lo[0] = hi[0] = H;
    return { k, total: k * A, lo, hi, diff: true, r: k - 1, want: m[4] === "lowest" ? "min" : "max" };
  }
  if ((m = text.match(/^The ages of (\d+) cousins are different whole numbers of years, with an average of (\d+)\. The eldest is (\d+)\. What is the (youngest|oldest) the youngest cousin could be\?$/))) {
    const [k, A, H] = m.slice(1, 4).map(Number);
    const hi = fill(k, k * A);
    const lo = fill(k, 0);
    lo[0] = hi[0] = H;
    return { k, total: k * A, lo, hi, diff: true, r: k - 1, want: m[4] === "youngest" ? "min" : "max" };
  }
  if ((m = text.match(/^Five different positive whole numbers have an average of (\d+) and a median of (\d+)\. What is the (largest|smallest) the biggest of them can be\?$/))) {
    const [A, M] = m.slice(1, 3).map(Number);
    const lo = fill(5, 1);
    const hi = fill(5, 5 * A);
    lo[2] = hi[2] = M;
    return { k: 5, total: 5 * A, lo, hi, diff: true, r: 0, want: m[3] === "largest" ? "max" : "min" };
  }
  if ((m = text.match(/^A courier has (\d+) parcels that weigh (\d+) kg on average, each a whole number of kilograms, and none weighs more than (\d+) kg\. What is the least the lightest parcel can weigh\?$/))) {
    const [k, A, cap] = m.slice(1).map(Number);
    return { k, total: k * A, lo: fill(k, 0), hi: fill(k, cap), diff: false, r: k - 1, want: "min" };
  }
  if ((m = text.match(/^In a match, (\d+) batters made an average of (\d+) runs each, and every one of them made at least (\d+)\. What is the highest score any one of them could have made\?$/))) {
    const [k, A, lo] = m.slice(1).map(Number);
    return { k, total: k * A, lo: fill(k, lo), hi: fill(k, k * A), diff: false, r: 0, want: "max" };
  }
  return assert.fail(`not recognised: ${text}`);
}

test("L5: averages, answers checked by brute force", () => {
  const seen = new Set();
  for (const item of ITEMS[5]) {
    const t = item.prompt.text;
    const m = averageModel(t);
    seen.add(`${t.replace(/\d+/g, "#").slice(0, 12)} ${m.want}`);
    const v = answerOf(m);
    assert.equal(item.answer.value, v, t);
    // never pinned to a floor of 0: the question has a real answer
    assert.ok(v > 0, t);
  }
  assert.equal(seen.size, 8, [...seen].join(" | "));
});

test("the working states the answer, and the stories vary", () => {
  const openings = new Set();
  for (let level = 1; level <= 5; level++) {
    for (const item of ITEMS[level]) {
      const all = item.explanation.map((p) => (typeof p === "string" ? p : p.hl)).join("");
      assert.ok(numbersIn(all).includes(String(item.answer.value)), `L${level}: ${all} doesn't give ${item.answer.value}`);
      assert.ok(numbersIn(item.explanation.find((p) => typeof p !== "string").hl).includes(String(item.answer.value)), `L${level}: the marked line gives the answer`);
      openings.add(item.prompt.text.replace(/\d+/g, "#").slice(0, 25));
      assert.doesNotMatch(item.prompt.text, BAD_COPY, item.prompt.text);
    }
  }
  assert.ok(openings.size >= 15, `${openings.size} different openings`);
});

test("the solver agrees with brute force on random distributions", () => {
  const rng = makeRng(7);
  for (let i = 0; i < 400; i++) {
    const k = rng.int(2, 5);
    const total = rng.int(0, 30);
    const lo = Array.from({ length: k }, () => rng.int(0, 4));
    const hi = lo.map((l) => l + rng.int(0, 15));
    const m = { k, total, lo, hi, diff: rng.chance(0.5), r: rng.int(0, k - 1), want: rng.pick(["min", "max"]) };
    const b = brute(m);
    const v = gen.extreme(m);
    if (!b.count) {
      assert.equal(v, null, JSON.stringify(m));
      continue;
    }
    assert.equal(v, m.want === "max" ? b.most : b.least, JSON.stringify(m));
    const w = gen.witness(m, v);
    assert.equal(w.reduce((s, x) => s + x, 0), total);
    assert.equal(w[m.r], v);
    w.forEach((x, j) => {
      assert.ok(x >= lo[j] && x <= hi[j]);
      if (j) assert.ok(m.diff ? w[j - 1] > x : w[j - 1] >= x);
    });
  }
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
