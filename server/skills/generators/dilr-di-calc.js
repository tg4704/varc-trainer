// dilr-di-calc: DI quick calc (MVP_PLAN.md §5.1). A small dataset drawn as a
// table, bars, lines or a pie (figures.js), and one question on it.
//
//   L1  read a value (typed, exact)                                     par 15s
//   L2  percent change between two values (typed, nearest whole number) par 30s
//   L3  compare ratios: is 37/52 or 41/59 bigger (2 to 4 options)       par 40s
//   L4  compound growth rate, or a projection at that rate (options)    par 60s
//   L5  several steps: a share of the year's total, how many years one
//       grew faster than another, a share as an estimate, pie slices as
//       amounts (options)                                               par 75s
//
// L2 is typed rather than multiple choice: with options you can work back
// by multiplying the base by each one, and the skill is the division. It
// asks for the nearest whole number (±0.5, so 17 and 17.1 both count for
// 17.08): a 30 second rep has no time for long division to decimals.
// Answers are kept at least 0.15 away from x.5, so rounding is never a
// coin toss.
//
// Number options sit at least 5% apart (relative), and the right one is the
// closest to the exact value by a clear margin. The wrong ones are the
// classic slips: simple growth for compound, counting years instead of the
// gaps between them, the wrong series, the wrong year's total, amounts
// where the question wants percentages.
//
// Bars and lines time series use years as categories and one series per
// thing measured; pies hold whole-number percentages that add up to 100.

const PARS = [15, 30, 40, 60, 75];
const GAP = 0.05; // number options at least this far apart, relative
const MARGIN = 0.025; // and every wrong one this much further from the exact value
const RATES = [5, 6, 8, 10, 12, 15, 18, 20, 25];
const COUNT = ["zero", "one", "two", "three", "four", "five", "six"];

const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const sup = (k) => String(k).split("").map((d) => SUP[d]).join("");
const fix = (v, dp) => Math.round(v * 10 ** dp) / 10 ** dp;
const r1 = (x) => fix(x, 1);
const r2 = (x) => fix(x, 2);
const sig3 = (x) => Number(x.toPrecision(3));
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const uni = (rng, a, b) => a + rng.next() * (b - a);
const rel = (a, b) => Math.abs(a - b) / Math.max(Math.abs(a), Math.abs(b));
const exact2 = (v) => Math.abs(v * 100 - Math.round(v * 100)) < 1e-6;
const sum = (xs) => xs.reduce((a, b) => a + b, 0);
const argBest = (xs, hi) => xs.reduce((b, x, k) => ((hi ? x > xs[b] : x < xs[b]) ? k : b), 0);

// 2400 → 2,400 and 120000 → 1,20,000 (Indian grouping)
function show(v) {
  const [i, d] = String(v).split(".");
  const s = i.length > 3 ? `${i.slice(0, -3).replace(/\B(?=(\d{2})+$)/g, ",")},${i.slice(-3)}` : i;
  return d ? `${s}.${d}` : s;
}

// for keys: "Company Q" → "CQ", "Punjab" → "Pun"
const short = (n) => (n.includes(" ") ? n.split(" ").map((w) => w[0]).join("") : n.slice(0, 3));

const THE = new Set(["USA", "UAE", "UK", "Netherlands"]);
const the = (n) => (THE.has(n) ? `the ${n}` : n); // in a sentence: "the UK", "Punjab"
const poss = (n) => `${the(n)}${n.endsWith("s") ? "'" : "'s"}`; // "the UK's", "the Netherlands'"

// ── Datasets ──
// Time series: one row per thing measured, one column per year.
//   of(n)   the quantity for one row, as a noun phrase
//   amt(v)  a value with its unit, for the working
//   which   the question stem for "which row grew most"
//   growth  sensible to ask about growth rates; additive: a share of the total means something
const TS = [
  {
    id: "sales", title: "Annual sales", unit: "₹ crore", suffix: "crore", label: "Company", group: "companies",
    names: ["Company P", "Company Q", "Company R", "Company S", "Company T"], measure: "sales", pl: true,
    of: (n) => `${n}'s sales`, which: "Which company's sales", amt: (v) => `₹ ${show(v)} crore`,
    lo: 150, hi: 850, dp: 0, drift: [-0.06, 0.18], growth: true, additive: true,
  },
  {
    id: "wheat", title: "Wheat production", unit: "lakh tonnes", suffix: "lakh tonnes", label: "State", group: "states",
    names: ["Punjab", "Haryana", "Uttar Pradesh", "Madhya Pradesh", "Rajasthan"], measure: "wheat production", pl: false,
    of: (n) => `wheat production in ${n}`, which: "Which state's wheat production", amt: (v) => `${show(v)} lakh tonnes`,
    lo: 90, hi: 380, dp: 0, drift: [-0.07, 0.12], growth: true, additive: true,
  },
  {
    id: "exports", title: "Exports by country", unit: "₹ thousand crore", suffix: "thousand crore", label: "Country", group: "countries",
    names: ["USA", "UAE", "Netherlands", "China", "UK"], measure: "exports", pl: true,
    of: (n) => `exports to ${the(n)}`, which: "Exports to which country", amt: (v) => `₹ ${show(v)} thousand crore`,
    lo: 12, hi: 95, dp: 1, drift: [-0.08, 0.2], growth: true, additive: true,
  },
  {
    id: "admissions", title: "Admissions", unit: "students", suffix: "students", label: "College", group: "colleges",
    names: ["College A", "College B", "College C", "College D"], measure: "admissions", pl: true,
    of: (n) => `admissions at ${n}`, which: "Which college's admissions", amt: (v) => `${show(v)} students`,
    lo: 180, hi: 900, dp: 0, drift: [-0.05, 0.15], growth: true, additive: true,
  },
  {
    id: "rain", title: "Monsoon rainfall", unit: "mm", suffix: "mm", label: "City", group: "cities",
    names: ["Mumbai", "Chennai", "Kolkata", "Bengaluru", "Delhi"], measure: "rainfall", pl: false,
    of: (n) => `the rainfall in ${n}`, amt: (v) => `${show(v)} mm`,
    lo: 450, hi: 2400, dp: 0, drift: [-0.25, 0.25], growth: false, additive: false,
  },
  {
    id: "downloads", title: "App downloads", unit: "million", suffix: "million", label: "App", group: "apps",
    names: ["Chatly", "Fitbuzz", "Paywise", "Learnly"], measure: "downloads", pl: true,
    of: (n) => `downloads of ${n}`, which: "Which app's downloads", amt: (v) => `${show(v)} million`,
    lo: 8, hi: 60, dp: 1, drift: [0, 0.35], growth: true, additive: true,
  },
  {
    id: "cars", title: "Cars sold", unit: "thousand", suffix: "thousand", label: "Brand", group: "brands",
    names: ["Brand W", "Brand X", "Brand Y", "Brand Z"], measure: "car sales", pl: true,
    of: (n) => `${n}'s car sales`, which: "Which brand's car sales", amt: (v) => `${show(v)} thousand cars`,
    lo: 60, hi: 420, dp: 0, drift: [-0.08, 0.2], growth: true, additive: true,
  },
  {
    id: "tourists", title: "Foreign tourist arrivals", unit: "lakh", suffix: "lakh", label: "State", group: "states",
    names: ["Goa", "Kerala", "Rajasthan", "Tamil Nadu"], measure: "tourist arrivals", pl: true,
    of: (n) => `tourist arrivals in ${n}`, which: "Which state's tourist arrivals", amt: (v) => `${show(v)} lakh`,
    lo: 6, hi: 48, dp: 1, drift: [-0.1, 0.25], growth: true, additive: true,
  },
];
const GROWTH = TS.filter((t) => t.growth);
const ADDITIVE = TS.filter((t) => t.additive);

// Two measures per row, for "which has the most X per Y" (L3).
//   num/den  the two columns; ratio is num ÷ den. bars: both share a unit, so bars work.
const PAIRS = [
  {
    id: "rice", title: "Rice: area and production", label: "State", names: ["Punjab", "West Bengal", "Odisha", "Bihar", "Andhra Pradesh"],
    den: { col: "Area (lakh hectares)", lo: 14, hi: 60 }, num: { col: "Production (lakh tonnes)", short: "production" },
    ratio: [2.2, 4.2], dp: 0, bars: false, what: "Rice per hectare is production ÷ area",
    ask: (hi) => `Which state produced the ${hi ? "most" : "least"} rice per hectare?`,
    two: (hi, a, b) => `Which state produced ${hi ? "more" : "less"} rice per hectare, ${a} or ${b}?`,
    per: (r) => `${sig3(r)} tonnes a hectare`,
  },
  {
    id: "margin", title: "Revenue and profit", unit: "₹ crore", label: "Company", names: ["Company P", "Company Q", "Company R", "Company S", "Company T"],
    den: { col: "Revenue (₹ crore)", name: "Revenue", lo: 300, hi: 900 }, num: { col: "Profit (₹ crore)", name: "Profit", short: "profit" },
    ratio: [0.08, 0.24], dp: 0, bars: true, what: "Profit as a share of revenue is profit ÷ revenue",
    ask: (hi) => `Which company had the ${hi ? "highest" : "lowest"} profit as a share of revenue?`,
    two: (hi, a, b) => `Which company had ${hi ? "more" : "less"} profit as a share of revenue, ${a} or ${b}?`,
    per: (r) => `${r1(r * 100)}% of revenue`,
  },
  {
    id: "seats", title: "Seats and applicants", label: "College", names: ["College A", "College B", "College C", "College D", "College E"],
    den: { col: "Seats", lo: 60, hi: 240 }, num: { col: "Applicants", short: "applicants" },
    ratio: [4, 14], dp: 0, bars: false, what: "Applicants per seat is applicants ÷ seats",
    ask: (hi) => `Which college had the ${hi ? "most" : "fewest"} applicants per seat?`,
    two: (hi, a, b) => `Which college had ${hi ? "more" : "fewer"} applicants per seat, ${a} or ${b}?`,
    per: (r) => `${sig3(r)} applicants a seat`,
  },
  {
    id: "wins", title: "Matches played and won", unit: "matches", label: "Team", names: ["Chennai", "Mumbai", "Kolkata", "Delhi", "Jaipur"],
    den: { col: "Played", name: "Played", lo: 32, hi: 64 }, num: { col: "Won", name: "Won", short: "wins" },
    ratio: [0.35, 0.8], dp: 0, bars: true, what: "The share of matches won is won ÷ played",
    ask: (hi) => `Which team won the ${hi ? "biggest" : "smallest"} share of the matches it played?`,
    two: (hi, a, b) => `Which team won a ${hi ? "bigger" : "smaller"} share of the matches it played, ${a} or ${b}?`,
    per: (r) => `${r1(r * 100)}% of its matches`,
  },
  {
    id: "trade", title: "Imports and exports", unit: "₹ thousand crore", label: "Country", names: ["USA", "UAE", "Netherlands", "China", "UK"],
    den: { col: "Imports (₹ thousand crore)", name: "Imports", lo: 20, hi: 95 }, num: { col: "Exports (₹ thousand crore)", name: "Exports", short: "exports" },
    ratio: [0.55, 1.5], dp: 1, bars: true, what: "The ratio is exports ÷ imports",
    ask: (hi) => `Which country had the ${hi ? "highest" : "lowest"} ratio of exports to imports?`,
    two: (hi, a, b) => `Which country had the ${hi ? "higher" : "lower"} ratio of exports to imports, ${a} or ${b}?`,
    per: (r) => `${sig3(r)}`,
  },
  {
    id: "teachers", title: "Teachers and students", label: "School", names: ["School A", "School B", "School C", "School D", "School E"],
    den: { col: "Teachers", lo: 20, hi: 70 }, num: { col: "Students", short: "students" },
    ratio: [18, 42], dp: 0, bars: false, what: "Students per teacher is students ÷ teachers",
    ask: (hi) => `Which school had the ${hi ? "most" : "fewest"} students per teacher?`,
    two: (hi, a, b) => `Which school had ${hi ? "more" : "fewer"} students per teacher, ${a} or ${b}?`,
    per: (r) => `${sig3(r)} students a teacher`,
  },
];

// Pies: shares of a whole, as whole-number percentages adding up to 100.
const PIES = [
  {
    id: "family", title: "A family's monthly spending", totals: [40000, 48000, 60000, 75000, 90000],
    names: ["Rent", "Food", "Transport", "Education", "Health", "Savings"], amt: (v) => `₹ ${show(v)}`,
    of: (x) => `spending on ${x.toLowerCase()}`, pl: false,
    read: (x) => `What percent of the family's spending goes on ${x.toLowerCase()}?`,
    more: (a, b, c) => `How much more does the family spend on ${a.toLowerCase()} and ${b.toLowerCase()} together than on ${c.toLowerCase()}?`,
  },
  {
    id: "budget", title: "A ministry's budget", totals: [1200, 1600, 2400, 3200, 4000],
    names: ["Health", "Education", "Defence", "Roads", "Agriculture", "Water"], amt: (v) => `₹ ${show(v)} crore`,
    of: (x) => `the ${x} budget`, pl: false,
    read: (x) => `What percent of the budget goes to ${x}?`,
    more: (a, b, c) => `How much more do ${a} and ${b} get together than ${c}?`,
  },
  {
    id: "phones", title: "Phones sold in a city", totals: [20000, 36000, 50000, 80000],
    names: ["Brand A", "Brand B", "Brand C", "Brand D", "Brand E", "Brand F"], amt: (v) => `${show(v)} phones`,
    of: (x) => `${x}'s sales`, pl: true,
    read: (x) => `What was ${x}'s share of the phones sold?`,
    more: (a, b, c) => `How many more phones did ${a} and ${b} sell together than ${c}?`,
  },
  {
    id: "streams", title: "Students by stream at a university", totals: [3200, 4800, 6400, 8000],
    names: ["Engineering", "Commerce", "Arts", "Science", "Law", "Design"], amt: (v) => `${show(v)} students`,
    of: (x) => `the number of students in ${x}`, pl: false,
    read: (x) => `What percent of the students are in ${x}?`,
    more: (a, b, c) => `How many more students are in ${a} and ${b} together than in ${c}?`,
  },
];

// k names from a list, kept in the list's order
function pickNames(rng, list, k) {
  const idx = rng.shuffle(list.map((_, i) => i)).slice(0, k).sort((a, b) => a - b);
  return idx.map((i) => list[i]);
}

// a table takes up to 5 rows, bars 4, and a line chart 3 (more lines tangle)
const rowsFor = (rng, kind, names) => rng.int(3, Math.min({ table: 5, bars: 4, lines: 3 }[kind], names.length));

// a random walk of n values inside the topic's range, no two in a row equal
function walk(rng, t, n, start) {
  const out = [];
  let v = start;
  for (let k = 0; k < n; k++) {
    let x = fix(v, t.dp);
    if (k && x === out[k - 1]) x = fix(x + 10 ** -t.dp, t.dp);
    out.push(x);
    v = Math.min(t.hi * 1.15, Math.max(t.lo * 0.8, v * (1 + uni(rng, t.drift[0], t.drift[1]))));
  }
  return out;
}

// a series that is a at year j1 and b at year j2, smooth-ish between, drifting outside
function through(rng, t, n, j1, j2, a, b) {
  const out = new Array(n);
  out[j1] = a;
  out[j2] = b;
  for (let k = j1 + 1; k < j2; k++) out[k] = fix(a * (b / a) ** ((k - j1) / (j2 - j1)) * uni(rng, 0.96, 1.04), t.dp);
  for (let k = j1 - 1; k >= 0; k--) out[k] = fix(out[k + 1] / (1 + uni(rng, Math.max(t.drift[0], 0), t.drift[1])), t.dp);
  for (let k = j2 + 1; k < n; k++) out[k] = fix(out[k - 1] * (1 + uni(rng, t.drift[0], t.drift[1])), t.dp);
  return out;
}

function tsData(rng, t, kind, nYears) {
  const y0 = rng.int(2019, 2021);
  const years = Array.from({ length: nYears }, (_, k) => String(y0 + k));
  const names = pickNames(rng, t.names, rowsFor(rng, kind, t.names));
  // starting levels spread over the range, so the series rarely bunch up
  const slot = rng.shuffle(names.map((_, i) => i));
  const vals = names.map((_, i) => walk(rng, t, nYears, t.lo + ((t.hi - t.lo) * 0.7 * (slot[i] + uni(rng, 0.2, 0.8))) / names.length));
  return { t, kind, names, years, vals };
}

// The client prints every value just above its bar or point (figures.jsx:
// 11px labels, a 234px tall plot from 0 to a round number, bars sharing a
// 498px width). Keep that legible: lines whose labels in one year would land
// within 10px of each other are drawn as bars instead, and bars too narrow
// for their labels become a table.
const labelPx = (v) => show(v).replace(/[,.]/g, "").length * 6.5 + (show(v).match(/[,.]/g) || []).length * 3;
function axisTop(max) {
  const raw = max / 4;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((x) => x >= raw);
  return Math.ceil(max / step) * step;
}
function settle(kind, vals) {
  const max = Math.max(...vals.flat());
  if (kind === "lines") {
    const px = 234 / axisTop(max);
    const close = vals[0].some((_, j) => vals.some((a, x) => vals.some((b, y) => x < y && Math.abs(a[j] - b[j]) * px < 10)));
    if (close) kind = "bars";
  }
  if (kind === "bars") {
    const bar = Math.min(40, (498 / vals[0].length - 14) / vals.length);
    if (Math.max(...vals.flat().map(labelPx)) > bar + 4) kind = "table";
  }
  return kind;
}

function tsFigure({ t, kind: asked, names, years, vals }) {
  const kind = settle(asked, vals);
  if (kind === "table") return { kind, title: `${t.title} (${t.unit})`, cols: [t.label, ...years], rows: names.map((n, i) => [n, ...vals[i]]) };
  return { kind, title: t.title, unit: t.unit, cats: years.slice(), series: names.map((n, i) => ({ name: n, values: vals[i].slice() })) };
}

function pieData(rng, p) {
  const names = pickNames(rng, p.names, rng.int(4, 6));
  let vals = null;
  for (let tries = 0; tries < 40 && !vals; tries++) {
    const w = names.map(() => uni(rng, 1, 4));
    const total = sum(w);
    const v = w.map((x) => Math.round((x / total) * 100));
    const big = v.indexOf(Math.max(...v));
    v[big] += 100 - sum(v);
    if (new Set(v).size === v.length && v.every((x) => x >= 4)) vals = v;
  }
  if (!vals) {
    vals = [32, 24, 18, 14, 8, 4].slice(0, names.length);
    vals[0] += 100 - sum(vals);
  }
  const T = rng.pick(p.totals);
  const figure = { kind: "pie", title: `${p.title} (total ${p.amt(T)})`, unit: "%", slices: names.map((name, i) => ({ name, value: vals[i] })) };
  return { p, T, names, vals, figure };
}

const where = (kind, name, year) =>
  kind === "table"
    ? `In the table, take the ${name} row and the ${year} column: `
    : kind === "bars"
      ? `In the ${year} group, take the bar for ${name}: `
      : `Follow the line for ${name} to ${year}: `;

function tita(key, text, value, suffix, figure, explanation, tol) {
  const answer = { value };
  if (tol) answer.tol = tol;
  return { key, format: "tita-number", prompt: { text, sentence: true, suffix, figure }, answer, explanation };
}

const mcq = (key, text, options, index, figure, explanation) => ({
  key,
  format: "mcq",
  prompt: { text, options, figure },
  answer: { index },
  explanation,
});

// Number options: the right one, then candidates that keep every option 5%
// clear of the rest and clearly further from the exact value. The slips come
// first (the main one whenever there's room), then plain neighbours. How
// many sit below the right one is picked at random, so its place in the list
// (smallest first) gives nothing away.
const NEAR = [0.8, 1.25, 0.7, 1.4, 0.6, 1.6, 0.5, 2, 0.4, 2.5, 0.3, 3, 0.2];
function numOptions(rng, correct, exact, slips, round, fmt) {
  const below = rng.int(0, 3);
  const chosen = [correct];
  const off = (v) => Math.abs(v - exact) / exact;
  const fits = (v) => Number.isFinite(v) && v > 0 && chosen.every((c) => rel(c, v) >= GAP) && off(v) >= off(correct) + MARGIN;
  const cands = [...slips, ...NEAR.map((f) => correct * f)].map(round);
  const lower = cands.filter((v) => v < correct);
  const upper = cands.filter((v) => v > correct);
  const take = (list, k) => {
    for (const v of list) if (k > 0 && chosen.length < 4 && fits(v)) chosen.push(v), k--;
  };
  // the main slip goes in when it fits and its side of the list has room
  // (3 of 4 times), then the rest around it
  if (fits(cands[0]) && (cands[0] > correct ? below < 3 : below > 0)) chosen.push(cands[0]);
  take(lower, below - chosen.filter((v) => v < correct).length);
  take(upper, 4 - chosen.length);
  take(lower, 4 - chosen.length);
  chosen.sort((a, b) => a - b);
  return { options: chosen.map(fmt), index: chosen.indexOf(correct), values: chosen };
}

// At most 4 options: always the winner, the runner-up and the slip.
function fourOf(rng, n, keep) {
  let all = Array.from({ length: n }, (_, k) => k);
  while (all.length > 4) {
    const drop = rng.pick(all.filter((k) => !keep.includes(k)));
    all = all.filter((k) => k !== drop);
  }
  return all;
}

// ── L1: read a value ──
function readValue(rng) {
  if (rng.chance(0.2)) return pieRead(rng);
  const t = rng.pick(TS);
  const kind = rng.pick(["table", "bars", "lines"]);
  const d = tsData(rng, t, kind, rng.int(4, 5));
  const figure = tsFigure(d);
  const i = rng.int(0, d.names.length - 1);
  const name = d.names[i];
  const row = d.vals[i];
  const be = t.pl ? "were" : "was";
  const tol = t.dp ? 0.05 : undefined;
  if (rng.chance(0.35)) {
    const high = rng.chance(0.5);
    const v = high ? Math.max(...row) : Math.min(...row);
    if (row.filter((x) => x === v).length === 1) {
      const word = high ? "highest" : "lowest";
      return tita(
        `rx:${t.id}:${figure.kind[0]}:${short(name)}:${high ? "hi" : "lo"}`,
        `What ${be} ${t.of(name)} in the year ${t.pl ? "they were" : "it was"} ${word}?`,
        v,
        t.suffix,
        figure,
        [`${cap(t.of(name))}, year by year: ${d.years.map((y, k) => `${show(row[k])} in ${y}`).join(", ")}. `, { hl: `The ${word} is ${t.amt(v)}, in ${d.years[row.indexOf(v)]}` }],
        tol
      );
    }
  }
  const j = rng.int(0, d.years.length - 1);
  const v = row[j];
  return tita(
    `rd:${t.id}:${figure.kind[0]}:${short(name)}:${d.years[j]}`,
    `What ${be} ${t.of(name)} in ${d.years[j]}?`,
    v,
    t.suffix,
    figure,
    [where(figure.kind, name, d.years[j]), { hl: `${cap(t.of(name))} in ${d.years[j]}: ${t.amt(v)}` }, " Check the unit in the title too."],
    tol
  );
}

function pieRead(rng) {
  const p = rng.pick(PIES);
  const d = pieData(rng, p);
  const k = rng.int(0, d.names.length - 1);
  const x = d.names[k];
  return tita(`rp:${p.id}:${short(x)}`, p.read(x), d.vals[k], "%", d.figure, [`Each slice has its share printed on it. `, { hl: `${x}: ${d.vals[k]}%` }]);
}

// ── L2: percent change ──
// away from x.5, so the nearest whole number is never borderline
const goodPct = (p) => p >= 3 && p <= 150 && Math.abs((p % 1) - 0.5) >= 0.15;
const ROUND = " Round to the nearest whole number.";

function pctLine(gap, base, p) {
  const eq = exact2(p) ? "=" : "≈";
  return `${show(gap)} ÷ ${show(base)} ${eq} ${r2(p)}%${Number.isInteger(p) ? "" : `, about ${Math.round(p)}%`}`;
}

function pctChange(rng) {
  if (rng.chance(0.2)) return piePct(rng);
  const cross = rng.chance(0.3);
  let last = null;
  for (let tries = 0; tries < 40; tries++) {
    const t = rng.pick(TS);
    const kind = rng.pick(["table", "bars", "lines"]);
    const d = tsData(rng, t, kind, rng.int(4, 5));
    for (let pick = 0; pick < 6; pick++) {
      if (!cross) {
        const i = rng.int(0, d.names.length - 1);
        const j1 = rng.int(0, d.years.length - 2);
        const j2 = rng.int(j1 + 1, Math.min(d.years.length - 1, j1 + 3));
        const [a, b] = [d.vals[i][j1], d.vals[i][j2]];
        const gap = fix(Math.abs(b - a), t.dp);
        const p = (100 * gap) / a;
        last = { t, d, i, j1, j2, a, b, gap, p };
        if (!goodPct(p)) continue;
        return pctTime(last);
      }
      const j = rng.int(0, d.years.length - 1);
      const i1 = rng.int(0, d.names.length - 1);
      let i2 = rng.int(0, d.names.length - 2);
      if (i2 >= i1) i2++;
      const higher = rng.chance(0.5);
      // A is compared with B, so B is the base
      const [x, y] = [d.vals[i1][j], d.vals[i2][j]];
      const [A, B] = (x > y) === higher ? [i1, i2] : [i2, i1];
      const [a, b] = [d.vals[A][j], d.vals[B][j]];
      const gap = fix(Math.abs(a - b), t.dp);
      const p = (100 * gap) / b;
      last = { t, d, j, A, B, a, b, gap, p, higher };
      if (!goodPct(p)) continue;
      return pctCross(last);
    }
  }
  return cross ? pctCross(last) : pctTime(last);
}

function pctTime({ t, d, i, j1, j2, a, b, gap, p }) {
  const figure = tsFigure(d);
  const name = d.names[i];
  const [y1, y2] = [d.years[j1], d.years[j2]];
  const rise = b > a;
  return tita(
    `pt:${t.id}:${figure.kind[0]}:${short(name)}:${y1}:${y2}`,
    `By what percent did ${t.of(name)} ${rise ? "rise" : "fall"} from ${y1} to ${y2}?${ROUND}`,
    p,
    "%",
    figure,
    [
      `${cap(t.of(name))} went from ${show(a)} in ${y1} to ${show(b)} in ${y2}, a change of ${show(gap)}. Divide by where it started, ${show(a)}: `,
      { hl: pctLine(gap, a, p) },
      ` Dividing by the ${y2} figure instead gives ${r1((100 * gap) / b)}%, the usual slip.`,
    ],
    0.5
  );
}

function pctCross({ t, d, j, A, B, a, b, gap, p, higher }) {
  const figure = tsFigure(d);
  const y = d.years[j];
  return tita(
    `px:${t.id}:${figure.kind[0]}:${short(d.names[A])}:${short(d.names[B])}:${y}`,
    `In ${y}, by what percent ${t.pl ? "were" : "was"} ${t.of(d.names[A])} ${higher ? "higher" : "lower"} than ${t.of(d.names[B])}?${ROUND}`,
    p,
    "%",
    figure,
    [
      `In ${y}, ${the(d.names[A])} has ${show(a)} and ${the(d.names[B])} has ${show(b)}. The comparison is with ${the(d.names[B])}, so ${show(b)} is the base, and the gap is ${show(gap)}: `,
      { hl: pctLine(gap, b, p) },
      ` Dividing by ${show(a)} instead gives ${r1((100 * gap) / a)}%.`,
    ],
    0.5
  );
}

function piePct(rng) {
  let d = null;
  let pair = null;
  for (let tries = 0; tries < 20 && !pair; tries++) {
    d = pieData(rng, rng.pick(PIES));
    for (let pick = 0; pick < 6 && !pair; pick++) {
      const k1 = rng.int(0, d.names.length - 1);
      let k2 = rng.int(0, d.names.length - 2);
      if (k2 >= k1) k2++;
      const [A, B] = d.vals[k1] > d.vals[k2] ? [k1, k2] : [k2, k1];
      if (goodPct((100 * (d.vals[A] - d.vals[B])) / d.vals[B])) pair = [A, B];
    }
  }
  if (!pair) pair = d.vals[0] > d.vals[1] ? [0, 1] : [1, 0];
  const [A, B] = pair;
  const { p: P } = d;
  const [a, b] = [d.vals[A], d.vals[B]];
  const p = (100 * (a - b)) / b;
  return tita(
    `pp:${P.id}:${short(d.names[A])}:${short(d.names[B])}`,
    `By what percent ${P.pl ? "are" : "is"} ${P.of(d.names[A])} more than ${P.of(d.names[B])}?${ROUND}`,
    p,
    "%",
    d.figure,
    [
      `${d.names[A]} has ${a}% and ${d.names[B]} has ${b}%, a gap of ${a - b} percentage points. Compare it with ${d.names[B]}'s ${b}: `,
      { hl: pctLine(a - b, b, p) },
      ` The gap of ${a - b} points isn't the answer: the question asks how much bigger, relative to ${d.names[B]}.`,
    ],
    0.5
  );
}

// ── L3: compare ratios ──
// n ratios num ÷ den with one clear winner (the biggest, or the smallest if
// !hi): the runner-up 2% to 11% behind, and one of the two having both the
// bigger top and the bigger bottom, so it takes a real comparison. The
// "slip" pick (going by the top alone, or the plain rise) is someone else.
function ratioSet(rng, n, hi, [rLo, rHi], [dLo, dHi], dp, slipOf) {
  let last = null;
  for (let tries = 0; tries < 80; tries++) {
    const w = rng.int(0, n - 1);
    let s = rng.int(0, n - 2);
    if (s >= w) s++;
    const rw = hi ? uni(rng, rLo + (rHi - rLo) * 0.4, rHi) : uni(rng, rLo, rLo + (rHi - rLo) * 0.6);
    const step = (m) => (hi ? rw / (1 + m) : rw * (1 + m));
    const bigger = rng.chance(0.5);
    const dw = bigger ? uni(rng, dLo, dLo + (dHi - dLo) * 0.55) : uni(rng, dLo + (dHi - dLo) * 0.35, dHi);
    const den = [];
    const ratio = [];
    for (let k = 0; k < n; k++) {
      if (k === w) [ratio[k], den[k]] = [rw, dw];
      else if (k === s) [ratio[k], den[k]] = [step(uni(rng, 0.035, 0.09)), bigger ? dw * uni(rng, 1.2, 1.6) : dw / uni(rng, 1.2, 1.6)];
      else [ratio[k], den[k]] = [step(uni(rng, 0.14, 0.45)), uni(rng, dLo, dHi)];
    }
    const D = den.map((x) => fix(x, dp));
    const N = D.map((x, k) => fix(x * ratio[k], dp));
    const q = N.map((x, k) => x / D[k]);
    const win = argBest(q, hi);
    const others = q.map((_, k) => k).filter((k) => k !== win);
    const run = others.reduce((b, k) => (Math.abs(q[k] - q[win]) < Math.abs(q[b] - q[win]) ? k : b), others[0]);
    const [A, B] = D[win] < D[run] ? [win, run] : [run, win];
    last = { N, D, q, win, run, A, B, slip: slipOf(N, D) };
    const margin = rel(q[win], q[run]);
    if (margin >= 0.02 && margin <= 0.11 && N[B] > N[A] && D[B] > D[A] && last.slip !== win && N.every((x) => x > 0)) return last;
  }
  return last;
}

// "Compare the closest two by how much the top and the bottom grow"
function closestTwo(names, { N, D, A, B }, fmt) {
  const top = r1((N[B] / N[A] - 1) * 100);
  const bot = r1((D[B] / D[A] - 1) * 100);
  return `${cap(poss(names[B]))} top is ${top}% bigger than ${poss(names[A])} and its bottom is ${bot}% bigger, so ${poss(names[B])} ratio is ${top > bot ? "bigger" : "smaller"}. `;
}

function compareRatios(rng) {
  return rng.chance(0.5) ? perUnit(rng) : growthFactor(rng);
}

// which row has the most X per Y
function perUnit(rng) {
  const P = rng.pick(PAIRS);
  const kind = P.bars && rng.chance(0.5) ? "bars" : "table";
  const n = rng.int(3, kind === "table" ? 5 : 4);
  const names = pickNames(rng, P.names, n);
  const hi = rng.chance(0.6);
  const set = ratioSet(rng, n, hi, P.ratio, [P.den.lo, P.den.hi], P.dp, (N) => argBest(N, hi));
  const { N, D, q, win, run } = set;
  const figure =
    kind === "table"
      ? { kind, title: P.title, cols: [P.label, P.den.col, P.num.col], rows: names.map((nm, k) => [nm, D[k], N[k]]) }
      : { kind, title: P.title, unit: P.unit, cats: names.slice(), series: [{ name: P.den.name, values: D.slice() }, { name: P.num.name, values: N.slice() }] };
  const two = rng.chance(0.3);
  const shown = two ? (rng.chance(0.5) ? [win, run] : [run, win]) : fourOf(rng, n, [win, run, set.slip]);
  const options = shown.map((k) => names[k]);
  const text = two ? P.two(hi, the(options[0]), the(options[1])) : P.ask(hi);
  const list = shown.map((k) => `${names[k]} ${show(N[k])}/${show(D[k])} ≈ ${sig3(q[k])}`).join(", ");
  const explanation = [`${P.what}. ${list}. `, closestTwo(names, set), { hl: `${cap(the(names[win]))} has the ${two ? (hi ? "higher" : "lower") : hi ? "highest" : "lowest"}, about ${P.per(q[win])}` }];
  if (shown.includes(set.slip) && set.slip !== win) explanation.push(` Going by ${P.num.short} alone would pick ${the(names[set.slip])}.`);
  return mcq(`ru:${P.id}:${kind[0]}:${hi ? "hi" : "lo"}${two ? ":two" : ""}`, text, options, shown.indexOf(win), figure, explanation);
}

// which row grew the most (or least) in percentage terms: end ÷ start
function growthFactor(rng) {
  const t = rng.pick(GROWTH);
  const kind = rng.pick(["table", "bars", "lines"]);
  const nY = rng.int(4, 5);
  const n = rowsFor(rng, kind, t.names);
  const names = pickNames(rng, t.names, n);
  const j1 = rng.int(0, nY - 3);
  const j2 = rng.int(j1 + 2, nY - 1);
  const most = rng.chance(0.65);
  const dLo = t.dp ? Math.max(t.lo, 10) : t.lo;
  const range = most ? [1.12, 1.8] : [1.05, 1.35];
  const set = ratioSet(rng, n, most, range, [dLo, t.hi * 0.7], t.dp, (N, D) => argBest(N.map((x, k) => x - D[k]), most));
  const { N, D, q, win, run } = set;
  const y0 = rng.int(2019, 2021);
  const years = Array.from({ length: nY }, (_, k) => String(y0 + k));
  const vals = names.map((_, k) => through(rng, t, nY, j1, j2, D[k], N[k]));
  const figure = tsFigure({ t, kind, names, years, vals });
  const [y1, y2] = [years[j1], years[j2]];
  const two = rng.chance(0.3);
  const shown = two ? (rng.chance(0.5) ? [win, run] : [run, win]) : fourOf(rng, n, [win, run, set.slip]);
  const options = shown.map((k) => names[k]);
  const how = most ? "most" : "least";
  const text = two
    ? `${t.which} grew ${most ? "more" : "less"} in percentage terms from ${y1} to ${y2}, ${the(options[0])} or ${the(options[1])}?`
    : `${t.which} grew the ${how} in percentage terms from ${y1} to ${y2}?`;
  const list = shown.map((k) => `${names[k]} ${show(N[k])}/${show(D[k])} ≈ ${sig3(q[k])}`).join(", ");
  const explanation = [
    `Growth in percentage terms compares ${y2} ÷ ${y1} for each. ${list}. `,
    closestTwo(names, set),
    { hl: `${cap(the(names[win]))} grew ${two ? (most ? "more" : "less") : `the ${how}`}, about ${r1((q[win] - 1) * 100)}%` },
  ];
  if (shown.includes(set.slip) && set.slip !== win) explanation.push(` The ${most ? "biggest" : "smallest"} rise in plain numbers is ${poss(names[set.slip])}, but that's an amount, not a percentage.`);
  return mcq(`rg:${t.id}:${figure.kind[0]}:${y1}:${y2}:${how}${two ? ":two" : ""}`, text, options, shown.indexOf(win), figure, explanation);
}

// ── L4: compound growth ──
const mult = (o) => String(fix(1 + o / 100, 2)); // 10 → 1.1, 8 → 1.08

function growthRate(rng) {
  return rng.chance(0.7) ? cagr(rng) : projection(rng);
}

function cagr(rng) {
  let it = null;
  for (let tries = 0; tries < 40; tries++) {
    const t = rng.pick(GROWTH);
    const kind = rng.pick(["table", "bars", "lines"]);
    const nY = kind === "table" ? rng.int(5, 6) : 5;
    const n = rng.int(2, nY - 1);
    const j1 = rng.int(0, nY - 1 - n);
    const r = rng.pick(RATES);
    const F0 = (1 + (r * (1 + uni(rng, -0.008, 0.008))) / 100) ** n;
    const lo = t.dp ? Math.max(t.lo, 15) : Math.max(t.lo, 100);
    const s = fix(uni(rng, lo, Math.max(lo * 1.2, (t.hi * 1.1) / F0)), t.dp);
    const e = fix(s * F0, t.dp);
    const exact = ((e / s) ** (1 / n) - 1) * 100;
    const d = tsData(rng, t, kind, nY);
    const i = rng.int(0, d.names.length - 1);
    d.vals[i] = through(rng, t, nY, j1, j1 + n, s, e);
    it = { t, d, i, n, j1, s, e, exact };
    if (Math.abs(exact - r) / r <= 0.012) break;
  }
  const { t, d, i, n, j1, s, e, exact } = it;
  const figure = tsFigure(d);
  const [y1, y2] = [d.years[j1], d.years[j1 + n]];
  const F = e / s;
  const correct = Math.round(exact);
  const others = d.vals.map((row, k) => (k === i ? null : ((row[j1 + n] / row[j1]) ** (1 / n) - 1) * 100)).filter((x) => x !== null);
  const slips = [
    ((F - 1) / n) * 100, // simple, not compound
    (F ** (1 / (n + 1)) - 1) * 100, // counted the years, not the gaps
    ...others, // the wrong series
    (F - 1) * 100, // the whole rise as a yearly rate
  ];
  const o = numOptions(rng, correct, exact, slips, Math.round, (v) => `${v}%`);
  const pow = (v) => ((1 + v / 100) ** n).toFixed(2);
  const name = d.names[i];
  return mcq(
    `cg:${t.id}:${figure.kind[0]}:${short(name)}:${y1}:${y2}`,
    `The compound annual growth rate of ${t.of(name)} from ${y1} to ${y2} is closest to`,
    o.options,
    o.index,
    figure,
    [
      `${cap(t.of(name))} went from ${show(s)} in ${y1} to ${show(e)} in ${y2}: ${n} years of growth, and ${show(e)} ÷ ${show(s)} ≈ ${F.toFixed(2)}. Raise each option's multiplier to the power ${n}: ${o.values.map((v) => `${mult(v)}${sup(n)} ≈ ${pow(v)}`).join(", ")}. `,
      { hl: `${mult(correct)}${sup(n)} ≈ ${pow(correct)} is the nearest to ${F.toFixed(2)}, so about ${correct}% a year` },
      ` Splitting the ${r1((F - 1) * 100)}% rise evenly over ${n} years gives ${r1(((F - 1) / n) * 100)}%, which leaves out compounding.`,
    ]
  );
}

// the same compound rate carried forward the same number of years
function projection(rng) {
  const t = rng.pick(GROWTH);
  const kind = rng.pick(["table", "bars", "lines"]);
  const nY = rng.int(4, 5);
  const k = rng.int(2, 3);
  const j2 = nY - 1;
  const j1 = j2 - k;
  const g = uni(rng, k === 2 ? 0.14 : 0.1, 0.25);
  const lo = t.dp ? Math.max(t.lo, 15) : Math.max(t.lo, 100);
  const s = fix(uni(rng, lo, Math.max(lo * 1.2, t.hi * 0.6)), t.dp);
  const e = fix(s * (1 + g) ** k, t.dp);
  const d = tsData(rng, t, kind, nY);
  const i = rng.int(0, d.names.length - 1);
  d.vals[i] = through(rng, t, nY, j1, j2, s, e);
  const figure = tsFigure(d);
  const F = e / s;
  const exact = e * F;
  const round = (v) => fix(v, t.dp);
  const correct = round(exact);
  const slips = [
    e + (e - s), // simple growth: the same amount again
    e * F ** (1 / k), // one year's growth, not k
    e * F * F, // twice the years
  ];
  const o = numOptions(rng, correct, exact, slips, round, t.amt);
  const [y1, y2] = [d.years[j1], d.years[j2]];
  const y3 = String(Number(y2) + k);
  const name = d.names[i];
  return mcq(
    `pj:${t.id}:${figure.kind[0]}:${short(name)}:${y1}:${y2}`,
    `At the same compound rate as from ${y1} to ${y2}, ${t.of(name)} in ${y3} would be closest to`,
    o.options,
    o.index,
    figure,
    [
      `From ${y1} to ${y2}, ${t.of(name)} went from ${show(s)} to ${show(e)}, × ${F.toFixed(2)} in ${k} years. The next ${k} years at the same rate multiply by the same ${F.toFixed(2)}: `,
      { hl: `${show(e)} × ${F.toFixed(2)} ≈ ${show(correct)}` },
      ` Adding the same ${show(fix(e - s, t.dp))} again gives ${show(round(e + e - s))}, which is simple growth, not compound.`,
    ]
  );
}

// ── L5: several steps ──
function multiStep(rng) {
  const r = rng.next();
  if (r < 0.3) return shareYear(rng);
  if (r < 0.55) return fasterCount(rng);
  if (r < 0.8) return shareEstimate(rng);
  return pieAmount(rng);
}

const totals = (d) => d.years.map((_, j) => sum(d.vals.map((row) => row[j])));
const sharesOf = (d, i) => totals(d).map((T, j) => (100 * d.vals[i][j]) / T);
const combined = (t, d) => `the combined ${t.measure} of all ${COUNT[d.names.length]} ${t.group}`;

// in which year was this row's share of the total highest (or lowest)
function shareYear(rng) {
  // aim the answer at a year picked up front, so it isn't nearly always the
  // first or the last (shares tend to drift one way)
  const nY = rng.int(4, 5);
  const want = rng.int(0, nY - 1);
  let it = null;
  let good = null;
  for (let tries = 0; tries < 150 && !(good && good.w === want); tries++) {
    const t = rng.pick(ADDITIVE);
    const kind = rng.pick(["table", "bars", "lines"]);
    const d = tsData(rng, t, kind, nY);
    const i = rng.int(0, d.names.length - 1);
    const hi = rng.chance(0.6);
    const sh = sharesOf(d, i);
    const w = argBest(sh, hi);
    const slip = argBest(d.vals[i], hi);
    const runner = Math.min(...sh.map((x, j) => (j === w ? Infinity : rel(x, sh[w]))));
    it = { t, d, i, hi, sh, w, slip };
    if (runner >= 0.04 && slip !== w) good = it;
  }
  it = good || it;
  const { t, d, i, hi, sh, w, slip } = it;
  const figure = tsFigure(d);
  // four years at most, always the answer and the slip
  let pick = d.years.map((_, j) => j);
  if (pick.length > 4) {
    const drop = rng.pick(pick.filter((j) => j !== w && j !== slip));
    pick = pick.filter((j) => j !== drop);
  }
  const T = totals(d);
  const name = d.names[i];
  const word = hi ? "highest" : "lowest";
  const explanation = [
    `Share = ${the(name)} ÷ that year's total. ${pick.map((j) => `${d.years[j]}: ${show(d.vals[i][j])}/${show(fix(T[j], t.dp))} ≈ ${r1(sh[j])}%`).join(", ")}. `,
    { hl: `The ${word} share is in ${d.years[w]}, at ${r1(sh[w])}%` },
  ];
  if (pick.includes(slip)) explanation.push(` Going by ${poss(name)} own figures alone would pick ${d.years[slip]}, which ignores the total.`);
  return mcq(
    `sy:${t.id}:${figure.kind[0]}:${short(name)}:${hi ? "hi" : "lo"}`,
    `In which year was ${poss(name)} share of ${combined(t, d)} the ${word}?`,
    pick.map((j) => d.years[j]),
    pick.indexOf(w),
    figure,
    explanation
  );
}

// in how many years did X grow by a bigger percentage than Y
function fasterCount(rng) {
  // the count is picked up front, and X wins exactly that many years
  const nY = rng.int(4, 5);
  const want = rng.int(0, nY - 1);
  let it = null;
  for (let tries = 0; tries < 80; tries++) {
    const t = rng.pick(GROWTH);
    const kind = rng.pick(["table", "bars", "lines"]);
    const d = tsData(rng, t, kind, nY);
    const X = rng.int(0, d.names.length - 1);
    let Y = rng.int(0, d.names.length - 2);
    if (Y >= X) Y++;
    // the faster grower mostly starts smaller, so counting amounts gives a different answer
    const big = 2 * want > nY - 1 ? Y : 2 * want < nY - 1 ? X : rng.pick([X, Y]);
    const base = t.dp ? Math.max(t.lo, 10) : t.lo;
    const sx = uni(rng, base, base * 1.6);
    const wins = new Set(rng.shuffle(d.years.slice(1).map((_, m) => m + 1)).slice(0, want));
    const rows = { [X]: [big === X ? sx * uni(rng, 1.6, 2.4) : sx], [Y]: [big === Y ? sx * uni(rng, 1.6, 2.4) : sx] };
    for (let j = 1; j < nY; j++) {
      const slow = uni(rng, 0.03, 0.2);
      const fast = slow + uni(rng, 0.03, 0.1);
      rows[X].push(rows[X][j - 1] * (1 + (wins.has(j) ? fast : slow)));
      rows[Y].push(rows[Y][j - 1] * (1 + (wins.has(j) ? slow : fast)));
    }
    d.vals[X] = rows[X].map((v) => fix(v, t.dp));
    d.vals[Y] = rows[Y].map((v) => fix(v, t.dp));
    const g = (k, j) => (100 * (d.vals[k][j] - d.vals[k][j - 1])) / d.vals[k][j - 1];
    const gaps = d.years.slice(1).map((_, m) => m + 1);
    const pct = gaps.filter((j) => g(X, j) > g(Y, j)).length;
    const amt = gaps.filter((j) => d.vals[X][j] - d.vals[X][j - 1] > d.vals[Y][j] - d.vals[Y][j - 1]).length;
    const clear = gaps.every((j) => Math.abs(g(X, j) - g(Y, j)) >= 2 && g(X, j) > 0 && g(Y, j) > 0);
    const amtClear = gaps.every((j) => d.vals[X][j] - d.vals[X][j - 1] !== d.vals[Y][j] - d.vals[Y][j - 1]);
    it = { t, d, X, Y, g, gaps, pct, amt, big };
    if (clear && amtClear && pct !== amt) break;
  }
  const { t, d, X, Y, g, gaps, pct, amt, big } = it;
  const figure = tsFigure(d);
  let counts = gaps.map((_, m) => m).concat(gaps.length);
  if (counts.length > 4) {
    const drop = rng.pick(counts.filter((c) => c !== pct && c !== amt));
    counts = counts.filter((c) => c !== drop);
  }
  const [nx, ny] = [d.names[X], d.names[Y]];
  const [y1, y2] = [d.years[1], d.years[d.years.length - 1]];
  const explanation = [
    `Year on year, ${the(nx)} against ${the(ny)}: ${gaps.map((j) => `${d.years[j]}: ${r1(g(X, j))}% against ${r1(g(Y, j))}%`).join(", ")}. `,
    { hl: `${cap(the(nx))} grew faster in ${pct} of the ${gaps.length} years` },
  ];
  if (counts.includes(amt)) explanation.push(` Comparing the plain increases gives ${amt}, because ${the(d.names[big])} starts from a bigger base.`);
  return mcq(
    `fc:${t.id}:${figure.kind[0]}:${short(nx)}:${short(ny)}:${y1}:${y2}`,
    `Comparing each year with the year before, in how many of the years from ${y1} to ${y2} did ${t.of(nx)} grow by a bigger percentage than ${t.of(ny)}?`,
    counts.map(String),
    counts.indexOf(pct),
    figure,
    explanation
  );
}

// a row's share of one year's total, as an estimate
function shareEstimate(rng) {
  let it = null;
  for (let tries = 0; tries < 40; tries++) {
    const t = rng.pick(ADDITIVE);
    const kind = rng.pick(["table", "bars", "lines"]);
    const d = tsData(rng, t, kind, rng.int(3, 5));
    const i = rng.int(0, d.names.length - 1);
    const j = rng.int(0, d.years.length - 1);
    const O = sum(d.vals.map((row, k) => (k === i ? 0 : row[j])));
    const k0 = Math.round((100 * d.vals[i][j]) / (d.vals[i][j] + O));
    // nudge this one value so its share sits near a whole percent
    const v = fix((k0 * O) / (100 - k0), t.dp);
    d.vals[i][j] = v;
    const exact = (100 * v) / (v + O);
    it = { t, d, i, j, O, exact, k: k0 };
    if (k0 >= 10 && Math.abs(exact - k0) <= 0.15 && (!j || d.vals[i][j - 1] !== v) && d.vals[i][j + 1] !== v) break;
  }
  const { t, d, i, j, O, exact, k } = it;
  const figure = tsFigure(d);
  const T = totals(d);
  const v = d.vals[i][j];
  const j2 = j ? j - 1 : j + 1;
  const slips = [
    (100 * v) / O, // left this one out of the total
    j2 < d.years.length ? (100 * v) / T[j2] : NaN, // another year's total
    ...d.vals.map((row, m) => (m === i ? NaN : (100 * row[j]) / T[j])), // another row's share
  ];
  const correct = Math.round(exact);
  const o = numOptions(rng, correct, exact, slips, Math.round, (x) => `${x}%`);
  const name = d.names[i];
  const y = d.years[j];
  return mcq(
    `se:${t.id}:${figure.kind[0]}:${short(name)}:${y}`,
    `In ${y}, ${poss(name)} share of ${combined(t, d)} is closest to`,
    o.options,
    o.index,
    figure,
    [
      `The ${y} total is ${d.vals.map((row) => show(row[j])).join(" + ")} = ${show(fix(T[j], t.dp))}. `,
      { hl: `${show(v)} ÷ ${show(fix(T[j], t.dp))} ≈ ${r2(exact)}%, so ${correct}%` },
      ` Dividing by the others only, ${show(fix(O, t.dp))}, gives ${r1((100 * v) / O)}%, which leaves ${the(name)} out of the total.`,
    ]
  );
}

// two slices together against a third, as an amount
function pieAmount(rng) {
  let it = null;
  for (let tries = 0; tries < 40; tries++) {
    const d = pieData(rng, rng.pick(PIES));
    const [a, b, c] = rng.shuffle(d.names.map((_, k) => k)).slice(0, 3);
    const gap = d.vals[a] + d.vals[b] - d.vals[c];
    it = { d, a, b, c, gap };
    if (gap >= 6) break;
  }
  let { d, a, b, c, gap } = it;
  if (gap < 6) {
    // the two biggest slices against the smallest always leave a gap
    const order = d.vals.map((_, k) => k).sort((x, y) => d.vals[y] - d.vals[x]);
    [a, b, c] = [order[0], order[1], order[order.length - 1]];
    gap = d.vals[a] + d.vals[b] - d.vals[c];
  }
  const { p: P, T, vals, names } = d;
  const unit = T / 100;
  const amount = gap * unit;
  const neighbour = names.map((_, k) => k).find((k) => k !== a && k !== b && k !== c);
  const slips = [
    (vals[a] + vals[b]) * unit, // stopped before taking c away
    (vals[a] - vals[c]) * unit, // forgot b
    (vals[b] - vals[c]) * unit, // forgot a
    neighbour === undefined ? NaN : (vals[a] + vals[b] - vals[neighbour]) * unit, // the wrong slice
  ];
  const o = numOptions(rng, amount, amount, slips, Math.round, P.amt);
  return mcq(
    `pa:${P.id}:${short(names[a])}:${short(names[b])}:${short(names[c])}`,
    `The total is ${P.amt(T)}. ${P.more(names[a], names[b], names[c])}`,
    o.options,
    o.index,
    d.figure,
    [
      `${names[a]} and ${names[b]} have ${vals[a]}% + ${vals[b]}% = ${vals[a] + vals[b]}%, and ${names[c]} has ${vals[c]}%, so the gap is ${gap}% of the total. 1% of ${show(T)} is ${show(unit)}: `,
      { hl: `${gap} × ${show(unit)} = ${P.amt(amount)}` },
      " Work in percents first and turn them into an amount once, at the end.",
    ]
  );
}

function generate(level, rng) {
  const item = [readValue, pctChange, compareRatios, growthRate, multiStep][Math.min(level, 5) - 1](rng);
  item.explanation = punctuate(item.explanation);
  return item;
}

// The highlighted line ends a sentence when the next part starts a new one.
function punctuate(parts) {
  return parts.map((p, i) => {
    const next = parts[i + 1];
    if (typeof p === "string" || typeof next !== "string" || !/^ [A-Z]/.test(next) || /[.?!:]$/.test(p.hl)) return p;
    return { hl: `${p.hl}.` };
  });
}

const card = {
  intro: "Read the figure once, find the few numbers the question needs, and write them down. Most DI answers come from one rough division and a check of which option is nearest.",
  levels: [
    { title: "Read a value", how: "Find the row or the series first, then the year. Read the unit in the title, so crore stays crore and lakh stays lakh.", ex: ["seed:29"] },
    { title: "Percent change", how: "Change divided by the starting value. Take 10% of the base first and see how many of those the change holds. When comparing two things, the one after \"than\" is the base.", ex: ["seed:13", "seed:22"] },
    { title: "Compare ratios", how: "Work each ratio out roughly and drop the clear losers. For the two closest, see how much bigger one's top is, and how much bigger its bottom is. If the bottom grows by the bigger percent, that ratio is smaller.", ex: ["seed:7", "seed:38"] },
    { title: "Growth rates", how: "Divide the last value by the first for the total multiplier, and count the gaps between years, not the years. Then raise each option's multiplier to that power: 1.1² = 1.21, 1.1³ = 1.33, 1.1⁴ = 1.46.", ex: ["seed:21", "seed:38"] },
    { title: "Several steps", how: "Write only the numbers you need in a small table. For a share, divide by that year's total. For growth, compare percentages, not amounts. With a pie, add and take away percents, then convert once.", ex: ["seed:7", "seed:30"] },
  ],
};

module.exports = { id: "dilr-di-calc", pars: PARS, generate, card };
