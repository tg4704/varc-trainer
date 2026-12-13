// The Weekly Sprint's rules (MVP_PLAN.md §3.12), with no database, so they
// can be unit tested on their own.
//
//   - A Sprint runs on a Sunday, 00:00 to 24:00 IST.
//   - Once you start, you have 20 minutes, or until it closes if that's
//     sooner. One try.
//   - CAT marking: +3 right, -1 for a wrong multiple-choice answer, 0 for a
//     wrong typed answer, 0 for a skip.
//   - Ranked by score, then by the shorter total time.
"use strict";

const { check } = require("./formats");
const { addDays } = require("./streakMath");

const MINUTES = 20;
const GRACE_MS = 15 * 1000; // an answer sent as the clock runs out still counts
const RIGHT = 3;
const WRONG_MCQ = -1;
// formats where you choose from given options, so a guess costs a mark
const NEGATIVE = new Set(["mcq", "yes-no"]);

const POINTS = { enter: 15, top10: 40, first: 100 };

// day of the week for a YYYY-MM-DD date, 0 = Sunday
const dow = (date) => new Date(`${date}T00:00:00Z`).getUTCDay();
const isSunday = (date) => dow(date) === 0;
// this Sunday if today is one, otherwise the coming one
const nextSunday = (date) => addDays(date, (7 - dow(date)) % 7);
// the Sunday before this date (not this date itself)
const lastSunday = (date) => addDays(date, -(dow(date) || 7));

// When a Sprint day opens and closes, as instants.
function windowFor(date) {
  const opensAt = new Date(`${date}T00:00:00+05:30`);
  return { opensAt, closesAt: new Date(opensAt.getTime() + 24 * 3600 * 1000) };
}

// Your deadline: 20 minutes from starting, or the close, if that's sooner.
const deadlineFor = (startedAt, closesAt) =>
  new Date(Math.min(new Date(startedAt).getTime() + MINUTES * 60 * 1000, new Date(closesAt).getTime()));

const isAnswered = (r) => r !== null && r !== undefined && typeof r === "object" && Object.keys(r).length > 0;

// An answer that doesn't fit the question (it can't happen through the
// page, which checks it before saving) counts as a skip.
function mark(item, response) {
  const skip = { answered: false, correct: false, marks: 0 };
  if (!isAnswered(response)) return skip;
  let r;
  try {
    r = check(item.format, item.answer, response);
  } catch {
    return skip;
  }
  if (!r || r.error) return skip;
  return { answered: true, correct: r.ok, marks: r.ok ? RIGHT : NEGATIVE.has(item.format) ? WRONG_MCQ : 0 };
}

// The whole paper: per question, and the totals.
function score(items, answers = {}) {
  const per = items.map((it, i) => mark(it, answers[i]));
  return {
    per,
    score: per.reduce((s, p) => s + p.marks, 0),
    correct: per.filter((p) => p.correct).length,
    wrong: per.filter((p) => p.answered && !p.correct).length,
    skipped: per.filter((p) => !p.answered).length,
  };
}

// Competition ranking (1, 2, 2, 4) by score, then time. Equal score and
// equal time share a place. Returns the entries in order with `rank`.
function rank(entries) {
  const sorted = [...entries].sort((a, b) => b.score - a.score || a.timeMs - b.timeMs);
  let prev = null;
  return sorted.map((e, i) => {
    const same = prev && prev.score === e.score && prev.timeMs === e.timeMs;
    const r = same ? prev.rank : i + 1;
    prev = { ...e, rank: r };
    return prev;
  });
}

// Points for one entry once the Sprint has closed. Taking part counts only
// if you answered something, and the top places need a score above zero,
// so starting and walking away earns nothing.
function pointsFor(entry) {
  const out = [];
  if (entry.answered < 1) return out;
  out.push(["enter", POINTS.enter]);
  if (entry.score > 0 && entry.rank <= 10) out.push(["top10", POINTS.top10]);
  if (entry.score > 0 && entry.rank === 1) out.push(["first", POINTS.first]);
  return out;
}

module.exports = {
  MINUTES,
  GRACE_MS,
  RIGHT,
  WRONG_MCQ,
  NEGATIVE,
  POINTS,
  isSunday,
  nextSunday,
  lastSunday,
  windowFor,
  deadlineFor,
  isAnswered,
  mark,
  score,
  rank,
  pointsFor,
};
