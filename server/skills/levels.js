// Levels and mastery (MVP_PLAN.md §3.3). Pure functions over a list of recent
// reps, newest first: { correct: bool, timeMs }.

const MAX_LEVEL = 5;

function median(xs) {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

// Levelled skills: the last 10 reps at your current level need 8 right and a
// median time at or under that level's par.
const LEVEL_WINDOW = 10;
const LEVEL_NEED = 8;

function readyToLevelUp(recent, parSec) {
  const win = recent.slice(0, LEVEL_WINDOW);
  if (win.length < LEVEL_WINDOW) return false;
  const right = win.filter((r) => r.correct).length;
  return right >= LEVEL_NEED && median(win.map((r) => r.timeMs)) <= parSec * 1000;
}

// Bank skills: mastered when `need` of the last `window` are right and the
// median is at or under par. The default is 12 of 15; the trick skills use
// 8 of 10 (§4.2), set per skill in the registry.
function isMastered(recent, parSec, rule = { window: 15, need: 12 }) {
  const win = recent.slice(0, rule.window);
  if (win.length < rule.window) return false;
  const right = win.filter((r) => r.correct).length;
  return right >= rule.need && median(win.map((r) => r.timeMs)) <= parSec * 1000;
}

module.exports = { MAX_LEVEL, LEVEL_WINDOW, LEVEL_NEED, median, readyToLevelUp, isMastered };
