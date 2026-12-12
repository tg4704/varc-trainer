// dilr-di-calc: 1,000 items per level. Every answer is worked out again here
// from the figure's numbers and the question's words, without the
// generator's own helpers.
const test = require("node:test");
const assert = require("node:assert/strict");
const gen = require("./dilr-di-calc");
const { check } = require("../formats");
const { makeRng } = require("../../lib/rng");
const { figureProblem } = require("../figures");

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
const SEEDS = Array.from({ length: 1000 }, (_, i) => i + 1);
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
  assert.doesNotMatch(prompt.text, BAD_COPY, `${label}: "${prompt.text}"`);
  if (format === "tita-number") {
    assert.ok(Number.isFinite(answer.value), `${label}: value`);
    if (!Number.isInteger(answer.value)) assert.ok(answer.tol > 0, `${label}: a decimal answer needs a tolerance`);
    const right = asShown(answer.value);
    assert.ok(right.length <= 12, `${label}: ${right} doesn't fit the box`);
    assert.equal(check(format, answer, { value: right }).ok, true, `${label}: ${right} should be right`);
    assert.equal(check(format, answer, { value: String(answer.value + 1) }).ok, false, `${label}: off by one should be wrong`);
  } else if (format === "yes-no") {
    assert.equal(typeof answer.yes, "boolean");
    assert.ok(prompt.yes && prompt.no && prompt.yes !== prompt.no);
    assert.equal(check(format, answer, { yes: answer.yes }).ok, true);
    assert.equal(check(format, answer, { yes: !answer.yes }).ok, false);
  } else if (format === "mcq") {
    const { options } = prompt;
    assert.ok(Array.isArray(options) && options.length >= 2 && options.length <= 4, `${label}: options`);
    assert.equal(new Set(options).size, options.length, `${label}: options repeat`);
    for (const o of options) assert.doesNotMatch(o, BAD_COPY, `${label}: option "${o}"`);
    assert.ok(Number.isInteger(answer.index) && answer.index >= 0 && answer.index < options.length, `${label}: index`);
    assert.equal(check(format, answer, { index: answer.index }).ok, true);
    assert.equal(check(format, answer, { index: (answer.index + 1) % options.length }).ok, false);
  } else {
    assert.fail(`${label}: unknown format ${format}`);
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

assert.equal(gen.id, "dilr-di-calc");

// ── reading the figure ──
// cells(f).get(row).get(column): a table by row label and column heading;
// bars and lines both ways round (series → category and category → series);
// a pie by slice name, under "%".
function cells(f) {
  const m = new Map();
  const put = (r, c, v) => {
    if (!m.has(r)) m.set(r, new Map());
    m.get(r).set(c, v);
  };
  if (f.kind === "table") for (const row of f.rows) f.cols.slice(1).forEach((c, k) => put(row[0], c, row[k + 1]));
  if (f.kind === "bars" || f.kind === "lines") {
    for (const s of f.series) {
      f.cats.forEach((c, k) => {
        put(s.name, c, s.values[k]);
        put(c, s.name, s.values[k]);
      });
    }
  }
  if (f.kind === "pie") for (const s of f.slices) put(s.name, "%", s.value);
  return m;
}
const isYearly = (f) => (f.kind === "table" ? /^\d{4}$/.test(f.cols[1]) : f.kind !== "pie" && /^\d{4}$/.test(f.cats[0]));
const rowsOf = (f) => (f.kind === "table" ? f.rows.map((r) => r[0]) : f.kind === "pie" ? f.slices.map((s) => s.name) : isYearly(f) ? f.series.map((s) => s.name) : f.cats);
const yearsOf = (f) => (f.kind === "table" ? f.cols.slice(1) : f.cats);

// the one name in the list that the phrase mentions
function nameIn(phrase, names) {
  const hits = names.filter((n) => new RegExp(`\\b${n}\\b`, "i").test(phrase));
  assert.equal(hits.length, 1, `"${phrase}" names ${hits.length} of ${names.join(", ")}`);
  return hits[0];
}
// names in the order the phrase mentions them
const namesInOrder = (phrase, names) =>
  names
    .map((n) => [n, phrase.search(new RegExp(`\\b${n}\\b`, "i"))])
    .filter(([, i]) => i >= 0)
    .sort((a, b) => a[1] - b[1])
    .map(([n]) => n);

const relGap = (a, b) => Math.abs(a - b) / Math.max(Math.abs(a), Math.abs(b));
const optionNumber = (s) => Number(s.replace(/[^\d.]/g, ""));

// Number options: 5% apart, smallest first, and the right one nearest the
// exact value by a clear margin.
function closest(item, exact, label) {
  const vals = item.prompt.options.map(optionNumber);
  vals.forEach((v, i) => {
    assert.ok(Number.isFinite(v) && v > 0, `${label}: option ${item.prompt.options[i]}`);
    if (i) assert.ok(v > vals[i - 1], `${label}: options in order`);
    for (let j = 0; j < i; j++) assert.ok(relGap(v, vals[j]) >= 0.05 - 1e-12, `${label}: ${vals[j]} and ${v} are under 5% apart`);
  });
  const off = vals.map((v) => Math.abs(v - exact) / exact);
  const c = item.answer.index;
  assert.ok(off[c] <= 0.02, `${label}: right option ${vals[c]} is ${(off[c] * 100).toFixed(2)}% off ${exact}`);
  off.forEach((o, k) => {
    if (k !== c) assert.ok(o >= off[c] + 0.025, `${label}: ${vals[k]} is nearly as close to ${exact} as ${vals[c]}`);
  });
  return vals;
}

const positions = (items) => {
  const n = [0, 0, 0, 0];
  for (const it of items) n[it.answer.index]++;
  return n;
};

test("figures are well formed, readable and varied", () => {
  for (let level = 1; level <= 5; level++) {
    const titles = new Set();
    for (const item of ITEMS[level]) {
      const f = item.prompt.figure;
      assert.equal(figureProblem(f), null, `L${level} ${item.key}`);
      titles.add(f.title.replace(/ \(.*\)$/, ""));
      const nums =
        f.kind === "table" ? f.rows.flatMap((r) => r.slice(1)) : f.kind === "pie" ? f.slices.map((s) => s.value) : f.series.flatMap((s) => s.values);
      for (const v of nums) {
        assert.ok(v > 0 && Math.abs(v * 10 - Math.round(v * 10)) < 1e-9, `L${level} ${item.key}: ${v} isn't a whole number or one decimal`);
        assert.ok(v < 10000, `L${level} ${item.key}: ${v} is too big to read`);
      }
      if (f.kind === "pie") {
        assert.equal(nums.reduce((a, b) => a + b, 0), 100, `${item.key}: a pie adds up to 100`);
        assert.ok(nums.every(Number.isInteger) && new Set(nums).size === nums.length, `${item.key}: whole, different shares`);
        assert.match(f.title, /\(total .+\)$/, `${item.key}: the pie says what it's a share of`);
      } else if (f.kind !== "table") {
        assert.ok(f.series.length <= 4, `${item.key}: at most 4 series`);
      }
      if (isYearly(f)) {
        const ys = yearsOf(f).map(Number);
        ys.forEach((y, k) => k && assert.equal(y, ys[k - 1] + 1, `${item.key}: years in a row`));
      }
    }
    assert.ok(titles.size >= 5, `L${level}: only ${titles.size} datasets`);
  }
});

// The client prints each value above its bar or point (client/src/screens/
// drill/figures.jsx): 11px labels, a 234px plot from 0 to a round number,
// bars sharing 498px. Labels must not land on top of each other.
function roundTop(max) {
  const step = [1, 2, 2.5, 5, 10].map((m) => m * 10 ** Math.floor(Math.log10(max / 4))).find((x) => x >= max / 4);
  return Math.ceil(max / step) * step;
}
const labelWidth = (v) => {
  const s = v.toLocaleString("en-IN");
  return s.replace(/[,.]/g, "").length * 6.5 + (s.length - s.replace(/[,.]/g, "").length) * 3;
};

test("bar and line labels have room", () => {
  for (let level = 1; level <= 5; level++) {
    for (const item of ITEMS[level]) {
      const f = item.prompt.figure;
      if (f.kind === "lines") {
        assert.ok(f.series.length <= 3, `${item.key}: at most 3 lines`);
        const px = 234 / roundTop(Math.max(...f.series.flatMap((s) => s.values)));
        f.cats.forEach((c, j) => {
          const ys = f.series.map((s) => s.values[j] * px).sort((a, b) => a - b);
          ys.forEach((y, k) => k && assert.ok(y - ys[k - 1] >= 10, `${item.key}: labels for ${c} are ${(y - ys[k - 1]).toFixed(1)}px apart`));
        });
      }
      if (f.kind === "bars") {
        const bar = Math.min(40, (498 / f.cats.length - 14) / f.series.length);
        for (const v of f.series.flatMap((s) => s.values)) assert.ok(labelWidth(v) <= bar + 4, `${item.key}: ${v} is too wide for a ${bar.toFixed(1)}px bar`);
      }
    }
  }
});

test("L1: one value read straight off the figure, typed exactly", () => {
  const kinds = new Set();
  let extremes = 0;
  for (const item of ITEMS[1]) {
    assert.equal(item.format, "tita-number");
    assert.equal(item.prompt.sentence, true);
    const { text, figure: f } = item.prompt;
    kinds.add(f.kind);
    const c = cells(f);
    let want;
    let m;
    if (f.kind === "pie") {
      want = c.get(nameIn(text, rowsOf(f))).get("%");
      assert.equal(item.prompt.suffix, "%");
    } else if ((m = text.match(/^What (?:was|were) (.+) in the year (?:it was|they were) (highest|lowest)\?$/))) {
      const row = c.get(nameIn(m[1], rowsOf(f)));
      const vals = yearsOf(f).map((y) => row.get(y));
      want = m[2] === "highest" ? Math.max(...vals) : Math.min(...vals);
      extremes++;
    } else if ((m = text.match(/^What (?:was|were) (.+) in (\d{4})\?$/))) {
      want = c.get(nameIn(m[1], rowsOf(f))).get(m[2]);
    } else assert.fail(text);
    assert.equal(item.answer.value, want, text);
    assert.ok(!item.answer.tol || item.answer.tol <= 0.05, `${text}: exact`);
    // every other number in the figure is wrong
    for (const row of c.values()) for (const v of row.values()) if (v !== want) assert.equal(check("tita-number", item.answer, { value: String(v) }).ok, false);
  }
  assert.deepEqual([...kinds].sort(), ["bars", "lines", "pie", "table"]);
  assert.ok(extremes > 100, `${extremes} highest/lowest reads`);
});

const ROUND = " Round to the nearest whole number.";

test("L2: percent change, typed to the nearest whole number", () => {
  const kinds = { time: 0, cross: 0, pie: 0 };
  const figs = new Set();
  for (const item of ITEMS[2]) {
    assert.equal(item.format, "tita-number");
    assert.equal(item.answer.tol, 0.5);
    assert.equal(item.prompt.suffix, "%");
    assert.ok(item.prompt.text.endsWith(ROUND), item.prompt.text);
    const text = item.prompt.text.slice(0, -ROUND.length);
    const f = item.prompt.figure;
    figs.add(f.kind);
    const c = cells(f);
    let want;
    let wrongBase;
    let m;
    if ((m = text.match(/^By what percent did (.+) (rise|fall) from (\d{4}) to (\d{4})\?$/))) {
      const row = c.get(nameIn(m[1], rowsOf(f)));
      const [a, b] = [row.get(m[3]), row.get(m[4])];
      assert.ok(Number(m[4]) > Number(m[3]));
      assert.equal(b > a, m[2] === "rise", text);
      want = (Math.abs(b - a) / a) * 100;
      wrongBase = (Math.abs(b - a) / b) * 100;
      kinds.time++;
    } else if ((m = text.match(/^In (\d{4}), by what percent (?:was|were) (.+) (higher|lower) than (.+)\?$/))) {
      const [a, b] = [c.get(nameIn(m[2], rowsOf(f))).get(m[1]), c.get(nameIn(m[4], rowsOf(f))).get(m[1])];
      assert.equal(a > b, m[3] === "higher", text);
      want = (Math.abs(a - b) / b) * 100;
      wrongBase = (Math.abs(a - b) / a) * 100;
      kinds.cross++;
    } else if ((m = text.match(/^By what percent (?:is|are) (.+) more than (.+)\?$/))) {
      assert.equal(f.kind, "pie");
      const [a, b] = [c.get(nameIn(m[1], rowsOf(f))).get("%"), c.get(nameIn(m[2], rowsOf(f))).get("%")];
      assert.ok(a > b, text);
      want = ((a - b) / b) * 100;
      wrongBase = ((a - b) / a) * 100;
      kinds.pie++;
    } else assert.fail(text);
    assert.ok(Math.abs(item.answer.value - want) < 1e-6, `${text}: ${item.answer.value} vs ${want}`);
    // a sensible size, and never a coin toss when rounding
    assert.ok(want >= 3 && want <= 150, `${text}: ${want}`);
    assert.ok(Math.abs((want % 1) - 0.5) >= 0.15 - 1e-9, `${text}: ${want} is too near a half`);
    assert.equal(check("tita-number", item.answer, { value: String(Math.round(want)) }).ok, true);
    assert.equal(check("tita-number", item.answer, { value: want.toFixed(1) }).ok, true);
    if (Math.abs(Math.round(wrongBase) - want) > 0.5) assert.equal(check("tita-number", item.answer, { value: String(Math.round(wrongBase)) }).ok, false);
  }
  for (const [k, n] of Object.entries(kinds)) assert.ok(n > 100, `${n} ${k} items`);
  assert.deepEqual([...figs].sort(), ["bars", "lines", "pie", "table"]);
});

// per-unit questions: which phrase means which ratio
const PER = [
  [/rice per hectare/, "Production", "Area"],
  [/profit as a share of revenue/, "Profit", "Revenue"],
  [/applicants per seat/, "Applicants", "Seats"],
  [/share of the matches it played/, "Won", "Played"],
  [/ratio of exports to imports/, "Exports", "Imports"],
  [/students per teacher/, "Students", "Teachers"],
];
const HI = /\b(most|highest|biggest|more|higher|bigger)\b/;
const LO = /\b(least|lowest|fewest|smallest|less|fewer|lower|smaller)\b/;
const startsWith = (row, prefix) => [...row.entries()].find(([k]) => k.startsWith(prefix))[1];

test("L3: compare ratios, with one clear winner that takes a real comparison", () => {
  const figs = new Set();
  const kinds = { perUnit: 0, growth: 0, two: 0, more: 0 };
  for (const item of ITEMS[3]) {
    assert.equal(item.format, "mcq");
    const { text, options, figure: f } = item.prompt;
    figs.add(f.kind);
    const c = cells(f);
    assert.ok(options.every((o) => rowsOf(f).includes(o)), `${text}: options are rows of the figure`);
    let top;
    let bottom;
    let slipBy; // the plain number a hurried reader would go by
    let hi;
    let m;
    if ((m = text.match(/grew (the most|the least|more|less) in percentage terms from (\d{4}) to (\d{4})/))) {
      hi = /most|more/.test(m[1]);
      top = (o) => c.get(o).get(m[3]);
      bottom = (o) => c.get(o).get(m[2]);
      slipBy = (o) => top(o) - bottom(o);
      kinds.growth++;
    } else {
      const per = PER.find(([re]) => re.test(text));
      assert.ok(per, text);
      assert.ok(HI.test(text) !== LO.test(text), `${text}: says highest or lowest`);
      hi = HI.test(text);
      top = (o) => startsWith(c.get(o), per[1]);
      bottom = (o) => startsWith(c.get(o), per[2]);
      slipBy = top;
      kinds.perUnit++;
    }
    const q = options.map((o) => top(o) / bottom(o));
    const best = q.reduce((b, x, k) => ((hi ? x > q[b] : x < q[b]) ? k : b), 0);
    assert.equal(item.answer.index, best, text);
    // the winner is clear by 2%, the nearest rival no more than 11% behind
    const rivals = q.map((x, k) => (k === best ? Infinity : relGap(x, q[best])));
    const near = rivals.indexOf(Math.min(...rivals));
    assert.ok(rivals[near] >= 0.02 && rivals[near] <= 0.11, `${text}: margin ${rivals[near]}`);
    // and one of the two has both the bigger top and the bigger bottom
    const [w, r] = [options[best], options[near]];
    assert.ok((top(r) - top(w)) * (bottom(r) - bottom(w)) > 0, `${text}: ${w} against ${r} is too easy`);
    if (options.length === 2) kinds.two++;
    else {
      kinds.more++;
      const plainBest = options.map(slipBy).reduce((b, x, k, a) => ((hi ? x > a[b] : x < a[b]) ? k : b), 0);
      assert.notEqual(plainBest, best, `${text}: going by the plain number gets it right too`);
    }
  }
  for (const [k, n] of Object.entries(kinds)) assert.ok(n > 150, `${n} ${k} items`);
  assert.deepEqual([...figs].sort(), ["bars", "lines", "table"]);
});

test("L4: compound growth rate, and a projection at that rate", () => {
  const figs = new Set();
  const kinds = { cagr: 0, projection: 0 };
  const items = { cagr: [], projection: [] };
  const slips = { cagr: [0, 0], projection: [0, 0] }; // [could be offered, was offered]
  for (const item of ITEMS[4]) {
    assert.equal(item.format, "mcq");
    const { text, figure: f } = item.prompt;
    figs.add(f.kind);
    const c = cells(f);
    let m;
    if ((m = text.match(/^The compound annual growth rate of (.+) from (\d{4}) to (\d{4}) is closest to$/))) {
      const row = c.get(nameIn(m[1], rowsOf(f)));
      const n = Number(m[3]) - Number(m[2]);
      assert.ok(n >= 2, text);
      const F = row.get(m[3]) / row.get(m[2]);
      const exact = (F ** (1 / n) - 1) * 100;
      const vals = closest(item, exact, text);
      assert.ok(item.prompt.options.every((o) => /^\d+%$/.test(o)), `${text}: ${item.prompt.options}`);
      // the right option, raised to the power, is also the nearest to the total multiplier
      const pw = vals.map((v) => Math.abs((1 + v / 100) ** n - F));
      assert.equal(pw.indexOf(Math.min(...pw)), item.answer.index, text);
      // the classic slip, splitting the total rise evenly, is usually offered
      const simple = Math.round(((F - 1) / n) * 100);
      if (relGap(simple, vals[item.answer.index]) >= 0.05) {
        slips.cagr[0]++;
        if (vals.includes(simple)) slips.cagr[1]++;
      }
      kinds.cagr++;
      items.cagr.push(item);
    } else if ((m = text.match(/^At the same compound rate as from (\d{4}) to (\d{4}), (.+) in (\d{4}) would be closest to$/))) {
      const row = c.get(nameIn(m[3], rowsOf(f)));
      const [y1, y2, y3] = [m[1], m[2], m[4]].map(Number);
      const years = yearsOf(f).map(Number);
      assert.equal(y2, Math.max(...years), `${text}: projects from the last year shown`);
      assert.ok(y3 > y2, text);
      const [a, b] = [row.get(m[1]), row.get(m[2])];
      const exact = b * (b / a) ** ((y3 - y2) / (y2 - y1));
      const vals = closest(item, exact, text);
      // and here, adding the same amount again
      const linear = b + (b - a) * ((y3 - y2) / (y2 - y1));
      assert.ok(relGap(linear, exact) >= 0.05, `${text}: simple and compound are too close to tell apart`);
      slips.projection[0]++;
      if (vals.some((v) => Math.abs(v - linear) <= 0.05 + 1e-9 || (Number.isInteger(v) && Math.abs(v - linear) <= 0.5 + 1e-9))) slips.projection[1]++;
      kinds.projection++;
      items.projection.push(item);
    } else assert.fail(text);
  }
  assert.ok(kinds.cagr > 500 && kinds.projection > 200, JSON.stringify(kinds));
  assert.deepEqual([...figs].sort(), ["bars", "lines", "table"]);
  for (const [k, [could, did]] of Object.entries(slips)) assert.ok(did > could * 0.6, `${k}: the main slip offered ${did} of ${could} times`);
  // the right answer isn't always in the same place
  for (const [k, list] of Object.entries(items)) {
    const pos = positions(list);
    for (const p of pos) assert.ok(p < list.length * 0.6, `${k}: answer positions ${pos}`);
  }
});

test("L5: several steps on one figure", () => {
  const figs = new Set();
  const kinds = { shareYear: 0, count: 0, share: 0, pie: 0 };
  for (const item of ITEMS[5]) {
    assert.equal(item.format, "mcq");
    const { text, options, figure: f } = item.prompt;
    figs.add(f.kind);
    const c = cells(f);
    const rows = rowsOf(f);
    const total = (y) => rows.reduce((s, r) => s + c.get(r).get(y), 0);
    const WORD = { three: 3, four: 4, five: 5 };
    let m;
    if ((m = text.match(/^In which year was (.+) share of the combined .+ of all (three|four|five) \w+ the (highest|lowest)\?$/))) {
      assert.equal(WORD[m[2]], rows.length, text);
      const row = c.get(nameIn(m[1], rows));
      const hi = m[3] === "highest";
      const share = options.map((y) => row.get(y) / total(y));
      const best = share.reduce((b, x, k) => ((hi ? x > share[b] : x < share[b]) ? k : b), 0);
      assert.equal(item.answer.index, best, text);
      share.forEach((x, k) => k !== best && assert.ok(relGap(x, share[best]) >= 0.04, `${text}: ${options[k]} is too close`));
      // the year with its own biggest (smallest) figure is an option, and it's wrong
      const own = options.map((y) => row.get(y));
      const ownBest = own.reduce((b, x, k) => ((hi ? x > own[b] : x < own[b]) ? k : b), 0);
      assert.notEqual(ownBest, best, `${text}: its own figures give the same year`);
      const allOwn = yearsOf(f).map((y) => row.get(y));
      assert.equal(own[ownBest], hi ? Math.max(...allOwn) : Math.min(...allOwn), `${text}: that year is offered`);
      kinds.shareYear++;
    } else if ((m = text.match(/^Comparing each year with the year before, in how many of the years from (\d{4}) to (\d{4}) did (.+) grow by a bigger percentage than (.+)\?$/))) {
      const [X, Y] = [c.get(nameIn(m[3], rows)), c.get(nameIn(m[4], rows))];
      const years = yearsOf(f);
      assert.equal(m[1], years[1], text);
      assert.equal(m[2], years[years.length - 1], text);
      let pct = 0;
      let amt = 0;
      for (let j = 1; j < years.length; j++) {
        const [gx, gy] = [X.get(years[j]) / X.get(years[j - 1]) - 1, Y.get(years[j]) / Y.get(years[j - 1]) - 1];
        assert.ok(gx > 0 && gy > 0, `${text}: both grow every year`);
        assert.ok(Math.abs(gx - gy) >= 0.02 - 1e-9, `${text}: ${years[j]} is too close to call`);
        if (gx > gy) pct++;
        if (X.get(years[j]) - X.get(years[j - 1]) > Y.get(years[j]) - Y.get(years[j - 1])) amt++;
      }
      assert.deepEqual(options, [...options].sort((a, b) => a - b), text);
      assert.equal(options[item.answer.index], String(pct), text);
      assert.notEqual(amt, pct, `${text}: counting amounts gives the same answer`);
      assert.ok(options.includes(String(amt)), `${text}: the amount count ${amt} is offered`);
      kinds.count++;
    } else if ((m = text.match(/^In (\d{4}), (.+) share of the combined .+ of all (three|four|five) \w+ is closest to$/))) {
      assert.equal(WORD[m[3]], rows.length, text);
      const exact = (100 * c.get(nameIn(m[2], rows)).get(m[1])) / total(m[1]);
      closest(item, exact, text);
      assert.ok(options.every((o) => /^\d+%$/.test(o)), text);
      kinds.share++;
    } else if ((m = text.match(/^The total is (.+?)\. (How (?:much|many) more .+ together than .+\?)$/))) {
      assert.equal(f.kind, "pie");
      const T = optionNumber(m[1]);
      assert.ok(f.title.includes(m[1]), `${text}: the title has the same total`);
      const [a, b, x] = namesInOrder(m[2], rows);
      const pa = c.get(a).get("%");
      const pb = c.get(b).get("%");
      const px = c.get(x).get("%");
      const exact = ((pa + pb - px) * T) / 100;
      assert.ok(exact > 0, text);
      const vals = closest(item, exact, text);
      assert.equal(vals[item.answer.index], exact, `${text}: exact amount`);
      kinds.pie++;
    } else assert.fail(text);
  }
  for (const [k, n] of Object.entries(kinds)) assert.ok(n > 120, `${n} ${k} items`);
  assert.deepEqual([...figs].sort(), ["bars", "lines", "pie", "table"]);
  // with four options, the right one is spread over all four places
  for (const kind of ["sy", "fc", "se", "pa"]) {
    const list = ITEMS[5].filter((it) => it.key.startsWith(`${kind}:`) && it.prompt.options.length === 4);
    const pos = positions(list);
    for (const p of pos) assert.ok(p > list.length * 0.12 && p < list.length * 0.4, `${kind}: answer positions ${pos}`);
  }
});

test("each item takes well under 2 ms to make", () => {
  const N = 2000;
  for (let level = 1; level <= 5; level++) {
    const t0 = process.hrtime.bigint();
    for (let s = 1; s <= N; s++) gen.generate(level, makeRng(100000 + s));
    const ms = Number(process.hrtime.bigint() - t0) / 1e6 / N;
    assert.ok(ms < 0.5, `L${level}: ${ms.toFixed(3)} ms an item`);
  }
});

// The card's examples are seeds, so any change to how items are made can
// swap them for something else. Pin what each one should be.
const CARD_EXAMPLES = [
  [/^rd:.+:t:/],
  [/^pt:.+:t:/, /^px:.+:t:/],
  [/^ru:.+:t:hi$/, /^rg:.+:t:.+:most$/],
  [/^cg:.+:t:/, /^pj:.+:t:/],
  [/^sy:.+:t:/, /^pa:/],
];

test("the card: five levels, each example the kind of item its level teaches", () => {
  const { card } = gen;
  assert.equal(card.levels.length, 5);
  card.levels.forEach((l, i) => {
    assert.equal(l.ex.length, CARD_EXAMPLES[i].length, `L${i + 1} examples`);
    l.ex.forEach((key, k) => {
      const seed = Number(/^seed:(\d+)$/.exec(key)[1]);
      const item = gen.generate(i + 1, makeRng(seed));
      assert.match(item.key, CARD_EXAMPLES[i][k], `L${i + 1} ${key} is now ${item.key}: pick a new seed`);
      if (item.format === "mcq") assert.ok(item.prompt.options.length >= 3, `L${i + 1} ${key}: a fuller example`);
    });
  });
});
