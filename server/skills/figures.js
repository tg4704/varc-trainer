// Figures: the pictures a question can carry in prompt.figure (MVP_PLAN.md
// §5.1). The client draws them in plain SVG or HTML, with no chart library.
// Every figure is data only: no answers in it, since the prompt goes to the
// browser before the question is answered.
//
//   table   { kind, title?, cols: [str], rows: [[str|num]], note? }
//           cols[0] is the row label column. Numbers are drawn right-aligned.
//   bars    { kind, title?, unit?, cats: [str], series: [{ name, values: [num] }] }
//           grouped vertical bars, one group per cat, one bar per series
//   lines   { kind, title?, unit?, cats: [str], series: [{ name, values: [num] }] }
//   pie     { kind, title?, unit?, slices: [{ name, value }] }
//           drawn with each slice's share printed on it
//   venn    { kind, sets: [str] (2 to 4 labels), values?: { region: num }, total?: num }
//           region keys list the sets a region is in, as set indices in order:
//           "0" is only the first set, "01" the first two and no others,
//           "012" all three, "out" none of them. Regions in `values` are drawn
//           with their number; the rest are blank boxes the student can fill
//           in as rough work (never marked). `total` prints "Total N" beside it.
//   puzzle  { kind, setup: str, clues: [str], board?: board }
//           a DILR set: the setup paragraph and numbered clues. `board` turns
//           on a helper the student can mark as rough work (never marked):
//             { kind: "grid", rows: [str], cols: [{ name, values: [str] }] }
//             { kind: "row", seats: n, facing?: "north" | "south" }
//             { kind: "circle", seats: n }
//
// Options can carry pictures too: prompt.optionFigs, one per option, each a
// `seats` figure. The option's text stays the accessible name and the plain
// version.
//   seats   { kind, shape: "row" | "circle", n, at: { label: index }, gaps?: true,
//             span?: [i, j], facing?: { label: "in" | "out" }, either?: true, note?: str }
//           a mini seat diagram. Row seats run left to right from index 0; a
//           circle's seat 0 is at the bottom and indexes run clockwise. Empty
//           seats are drawn as dashes; `either` adds "either way round".

const KINDS = ["table", "bars", "lines", "pie", "venn", "puzzle", "seats"];

const isStr = (s) => typeof s === "string" && s.length > 0;
const isNum = (n) => typeof n === "number" && Number.isFinite(n);
const regionKey = (k, n) => k === "out" || (/^[0-3]{1,4}$/.test(k) && [...k].every((c, i, a) => Number(c) < n && (i === 0 || a[i - 1] < c)));

// Returns null when the figure is well formed, or a sentence saying what's wrong.
function figureProblem(f) {
  if (!f || typeof f !== "object") return "not an object";
  if (!KINDS.includes(f.kind)) return `unknown kind ${f.kind}`;
  if (f.title !== undefined && !isStr(f.title)) return "title";
  switch (f.kind) {
    case "table":
      if (!Array.isArray(f.cols) || f.cols.length < 2 || !f.cols.every(isStr)) return "cols";
      if (!Array.isArray(f.rows) || !f.rows.length) return "rows";
      for (const r of f.rows) if (!Array.isArray(r) || r.length !== f.cols.length || !r.every((c) => isStr(c) || isNum(c))) return "row shape";
      return null;
    case "bars":
    case "lines":
      if (!Array.isArray(f.cats) || f.cats.length < 2 || !f.cats.every(isStr)) return "cats";
      if (!Array.isArray(f.series) || !f.series.length || f.series.length > 5) return "series";
      for (const s of f.series) if (!isStr(s.name) || !Array.isArray(s.values) || s.values.length !== f.cats.length || !s.values.every(isNum)) return "series shape";
      return null;
    case "pie":
      if (!Array.isArray(f.slices) || f.slices.length < 2 || f.slices.length > 8) return "slices";
      for (const s of f.slices) if (!isStr(s.name) || !isNum(s.value) || s.value <= 0) return "slice shape";
      return null;
    case "venn":
      if (!Array.isArray(f.sets) || f.sets.length < 2 || f.sets.length > 4 || !f.sets.every(isStr)) return "sets";
      if (f.values !== undefined) {
        for (const [k, v] of Object.entries(f.values)) if (!regionKey(k, f.sets.length) || !isNum(v)) return `region ${k}`;
      }
      if (f.total !== undefined && !isNum(f.total)) return "total";
      return null;
    case "puzzle":
      if (!isStr(f.setup)) return "setup";
      if (!Array.isArray(f.clues) || !f.clues.length || !f.clues.every(isStr)) return "clues";
      if (f.board !== undefined) {
        const b = f.board;
        if (b.kind === "grid") {
          if (!Array.isArray(b.rows) || !b.rows.every(isStr) || !Array.isArray(b.cols) || !b.cols.length) return "grid board";
          for (const c of b.cols) if (!isStr(c.name) || !Array.isArray(c.values) || !c.values.every(isStr)) return "grid board column";
        } else if (b.kind === "row" || b.kind === "circle") {
          if (!Number.isInteger(b.seats) || b.seats < 3 || b.seats > 10) return "seat board";
        } else return "board kind";
      }
      return null;
    case "seats":
      if (f.shape !== "row" && f.shape !== "circle") return "shape";
      if (!Number.isInteger(f.n) || f.n < 2 || f.n > 10) return "n";
      if (!f.at || typeof f.at !== "object") return "at";
      for (const [k, v] of Object.entries(f.at)) if (!isStr(k) || !Number.isInteger(v) || v < 0 || v >= f.n) return `at ${k}`;
      return null;
    default:
      return "kind";
  }
}

module.exports = { KINDS, figureProblem };
