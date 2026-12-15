// Keeping exam-ready skills exam-ready (Dec 2026, your A, B and C).
//
// A skill at the top (levelled: level 5 unlocked; bank: mastered) is not
// done for good. It has a "last checked" date, fresh_at:
//
//   fresh   checked in the last 5 days
//   due     5 or 6 days since; it shows on the Today panel's Keep sharp list
//   rusty   7 days or more; the skill's card and the Progress page say so
//
// A check is passing 5 questions at the top level in one sitting: the last 5
// practice answers there, all from the last 24 hours, at least 4 right, and
// the median inside par. Passing sets fresh_at to now. A check on a skill
// that was due or rusty also counts towards the day's streak (sharp_checks).
//
// Sharp (C) is a mark past exam-ready: the last 10 answers at the top level
// with at least 9 right and a median at or under 70% of par. Earned once.
// None of this touches the database; drill.js and progress.js call it.

const DAY = 24 * 60 * 60 * 1000;
const DUE_DAYS = 5;
const RUST_DAYS = 7;
const CHECK_SIZE = 5;
const CHECK_NEED = 4;
const CHECK_WINDOW_MS = DAY;
const SHARP_SIZE = 10;
const SHARP_NEED = 9;
const SHARP_PACE = 0.7; // of par

function median(xs) {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

const toMs = (d) => (d instanceof Date ? d.getTime() : typeof d === "number" ? d : Date.parse(d));

// Where a top-level skill stands. Not at the top: null.
//   { state: 'fresh' | 'due' | 'rusty', days: whole days since the check,
//     rustyIn: days until it goes rusty (0 once it has) }
function freshness(atTop, freshAt, now = Date.now()) {
  if (!atTop) return null;
  const at = freshAt ? toMs(freshAt) : NaN;
  if (!Number.isFinite(at)) return { state: "rusty", days: null, rustyIn: 0 };
  const days = Math.max(0, Math.floor((toMs(now) - at) / DAY));
  const state = days >= RUST_DAYS ? "rusty" : days >= DUE_DAYS ? "due" : "fresh";
  return { state, days, rustyIn: Math.max(0, RUST_DAYS - days) };
}

// reps: newest first, { correct, timeMs, at }, practice answers at the top
// level. True when the newest 5 make a passing check.
function passesCheck(reps, parSec, now = Date.now()) {
  const last = reps.slice(0, CHECK_SIZE);
  if (last.length < CHECK_SIZE) return false;
  if (last.some((r) => toMs(now) - toMs(r.at) > CHECK_WINDOW_MS)) return false;
  if (last.filter((r) => r.correct).length < CHECK_NEED) return false;
  return median(last.map((r) => r.timeMs)) <= parSec * 1000;
}

// reps: newest first, practice answers at the top level.
function isSharp(reps, parSec) {
  const last = reps.slice(0, SHARP_SIZE);
  if (last.length < SHARP_SIZE) return false;
  if (last.filter((r) => r.correct).length < SHARP_NEED) return false;
  return median(last.map((r) => r.timeMs)) <= parSec * 1000 * SHARP_PACE;
}

// The Keep sharp list: rusty skills first (longest rusty first), then due
// ones (closest to rusty first). Fresh skills aren't on it.
function keepSharpList(entries, max = 3) {
  const order = { rusty: 0, due: 1 };
  return entries
    .filter((e) => e.fresh && e.fresh.state !== "fresh")
    .sort((a, b) => order[a.fresh.state] - order[b.fresh.state] || (b.fresh.days ?? 1e9) - (a.fresh.days ?? 1e9))
    .slice(0, max);
}

module.exports = {
  DUE_DAYS,
  RUST_DAYS,
  CHECK_SIZE,
  CHECK_NEED,
  SHARP_SIZE,
  SHARP_NEED,
  SHARP_PACE,
  freshness,
  passesCheck,
  isSharp,
  keepSharpList,
};
