// Mock Doctor's lists (MVP_PLAN.md §3.13): the test series, the topics in
// the picker and the skills each one points to, the outcomes, and the
// reasons (some of which point to skills of their own).
"use strict";

const SERIES = [
  { key: "simcat", label: "IMS SimCAT" },
  { key: "aimcat", label: "TIME AIMCAT" },
  { key: "cl", label: "Career Launcher" },
  { key: "cracku", label: "Cracku" },
  { key: "2iim", label: "2IIM" },
  { key: "rodha", label: "Rodha" },
  { key: "unacademy", label: "Unacademy" },
  { key: "other", label: "Other" },
];

// The order of `skills` matters: the first is the best fit.
const TOPICS = [
  { key: "qa-arith", section: "qa", label: "Percentages, profit and loss, interest", skills: ["qa-percent-chains", "qa-trick-mul", "qa-fractions"] },
  { key: "qa-ratio", section: "qa", label: "Ratio, mixtures, averages", skills: ["qa-trick-all", "qa-trick-rep", "qa-trick-inv"] },
  { key: "qa-tsd", section: "qa", label: "Time, speed and distance", skills: ["qa-trick-tsd", "qa-trick-opt"] },
  { key: "qa-work", section: "qa", label: "Time and work", skills: ["qa-trick-wrk"] },
  { key: "qa-number", section: "qa", label: "Number system", skills: ["qa-primes", "qa-factorise", "qa-divisibility", "qa-cyclicity", "qa-trick-cyc"] },
  { key: "qa-algebra", section: "qa", label: "Algebra (equations, inequalities, functions, logs)", skills: ["qa-trick-int", "qa-trick-dom", "qa-trick-gra", "qa-trick-cmb", "qa-trick-spv", "qa-powers-logs"] },
  { key: "qa-maxmin", section: "qa", label: "Maximum and minimum, AM-GM", skills: ["qa-trick-ext", "qa-trick-sym"] },
  { key: "qa-geometry", section: "qa", label: "Geometry and mensuration", skills: ["qa-triplets", "qa-trick-geo", "qa-squares"] },
  { key: "qa-pnc", section: "qa", label: "Permutations, probability, digits", skills: ["qa-trick-dig"] },
  { key: "dilr-grouping", section: "dilr", label: "Grouping, assignment, scheduling", skills: ["dilr-grid", "dilr-cases", "dilr-anchor", "dilr-translate"] },
  { key: "dilr-arrange", section: "dilr", label: "Arrangements and seating", skills: ["dilr-arrange", "dilr-cases", "dilr-translate"] },
  { key: "dilr-venn", section: "dilr", label: "Venn diagrams and sets", skills: ["dilr-venn", "dilr-minmax"] },
  { key: "dilr-di", section: "dilr", label: "Charts, tables, caselets (DI)", skills: ["dilr-di-calc"] },
  { key: "dilr-games", section: "dilr", label: "Games, tournaments, networks, number puzzles", skills: ["dilr-certainty", "dilr-minmax"] },
  { key: "varc-rc-inference", section: "varc", label: "RC: inference", skills: ["varc-inference", "varc-voice", "varc-trap"] },
  { key: "varc-rc-main", section: "varc", label: "RC: main idea and structure", skills: ["varc-main-point", "varc-para-job", "varc-filler"] },
  { key: "varc-rc-other", section: "varc", label: "RC: detail, tone, application", skills: ["varc-trap", "varc-connect"] },
  { key: "varc-summary", section: "varc", label: "Para summary", skills: ["varc-summary", "varc-main-point"] },
  { key: "varc-jumble", section: "varc", label: "Para jumble", skills: ["varc-opener", "varc-next", "varc-jumble"] },
  { key: "varc-vocab", section: "varc", label: "Vocab and fill in the blank", skills: ["varc-blank", "varc-synonyms", "varc-cloze"] },
];

const OUTCOMES = [
  { key: "wrong", label: "Wrong" },
  { key: "skipped", label: "Skipped" },
  { key: "unreached", label: "Didn't reach it" },
];

// `adds`: skills a reason points to, by section (or for any section).
const REASONS = [
  { key: "method", short: "Method", label: "Didn't know the method" },
  { key: "misread", short: "Misread", label: "Misread the question", adds: { dilr: ["dilr-translate"], varc: ["varc-voice"] } },
  { key: "slip", short: "Slip", label: "Calculation slip", adds: { qa: ["qa-multiply", "qa-fractions", "qa-percent-chains"], dilr: ["dilr-di-calc", "qa-fractions"] } },
  { key: "trap", short: "Trap", label: "Fell for a trap", adds: { varc: ["varc-trap"] } },
  { key: "slow", short: "Too slow", label: "Took too long", adds: { qa: ["qa-spot-trick"], dilr: ["dilr-set-select"] } },
  { key: "guess", short: "Guessed", label: "Guessed" },
];

// Topics logged a set or a passage at a time: nobody solves one question of
// a DILR set, and an RC passage's questions come together. VA questions
// stand alone, so they're one a row.
const isGroup = (key) => key.startsWith("dilr-") || key.startsWith("varc-rc-");

const SECTIONS = ["qa", "dilr", "varc"];
const SECTION_LABEL = { qa: "QA", dilr: "DILR", varc: "VARC" };

const topicByKey = new Map(TOPICS.map((t) => [t.key, t]));
const has = (list, key) => list.some((x) => x.key === key);

module.exports = {
  SERIES,
  TOPICS,
  OUTCOMES,
  REASONS,
  SECTIONS,
  SECTION_LABEL,
  topic: (key) => topicByKey.get(key) || null,
  isSeries: (key) => has(SERIES, key),
  isOutcome: (key) => has(OUTCOMES, key),
  isReason: (key) => has(REASONS, key),
  isGroup,
};
