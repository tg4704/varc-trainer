// The grids a student can draw for a DILR set (docs/DILR_CLUE_STUDY.md §6),
// as sketch pictures built from a set's own labels, so the options of a
// "which grid would you draw" question all use the set's names.
"use strict";

const sketch = (rows, cols, cell, extra, corner) => ({
  kind: "sketch",
  rows,
  cols,
  cell,
  ...(extra ? { extra } : {}),
  ...(corner ? { corner } : {}),
});

// Each returns { type, text, fig }. `type` is what the answer key checks.
const G = {
  matching: (rows, attrs, text) => ({ type: "matching", text: text || `${rows.length} rows, one value in each column`, fig: sketch(rows, attrs, "word") }),
  selection: (rows, options, text, extra) => ({ type: "selection", text: text || "Ticks: as many per row as fit", fig: sketch(rows, options, "tick", extra) }),
  schedule: (rows, slots, text, cell = "tick") => ({ type: "schedule", text: text || "Who against when", fig: sketch(rows, slots, cell) }),
  distribution: (groups, slots, text) => ({ type: "distribution", text: text || "Groups with their members", fig: sketch(groups, slots, "word") }),
  number: (rows, cols, text, extra = "Total") => ({ type: "number", text: text || "Numbers with totals", fig: sketch(rows, cols, "num", extra) }),
  matrix: (teams, text, extra = "Pts") => ({ type: "matrix", text: text || "Team against team", fig: sketch(teams, teams, "wl", extra) }),
  rounds: (players, rounds, text, extra) => ({ type: "rounds", text: text || "Players against rounds", fig: sketch(players, rounds, "num", extra) }),
  positions: (slots, text, rowName = "Who") => ({ type: "positions", text: text || "One line of places", fig: sketch([rowName], slots, "word") }),
  list: (rows, col, text) => ({ type: "list", text: text || "A single column", fig: sketch(rows, [col], "word") }),
};

// A "which grid" question: options in the order given, answer = the one of
// type `want`. Exactly one option may have that type.
function gridQuestion(text, want, options) {
  const hits = options.filter((o) => o.type === want).length;
  if (hits !== 1) throw new Error(`grid question "${text}": ${hits} options of type ${want}`);
  return {
    text,
    options: options.map((o) => o.text),
    optionFigs: options.map((o) => o.fig),
    answer: options.findIndex((o) => o.type === want),
    want,
    types: options.map((o) => o.type),
  };
}

module.exports = { G, gridQuestion, sketch };
