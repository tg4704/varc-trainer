// The streak maths, kept free of the database so it can be unit-tested
// (streaks.test.js). streaks.js does the reading and writing.

const REPAIR_COST = 100;

// ── Dates (IST calendar days as "YYYY-MM-DD") ────────────────────────────
function istToday(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(now);
}
function addDays(date, n) {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}
// 0 = Monday … 6 = Sunday
function weekday(date) {
  const [y, m, d] = date.split("-").map(Number);
  return (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7;
}
const toDate = (v) => (v instanceof Date ? v.toISOString().slice(0, 10) : String(v).slice(0, 10));

// ── The calculation, kept pure so it can be tested on its own ────────────
// days: { done: Set, frozen: Set, repaired: Set } of date strings.
function compute(days, today) {
  const kind = (d) => (days.done.has(d) ? "done" : days.frozen.has(d) ? "frozen" : days.repaired.has(d) ? "repaired" : null);

  // current: walk back from today (or yesterday, if today isn't done yet)
  const todayDone = days.done.has(today);
  let d = todayDone ? today : addDays(today, -1);
  let current = 0;
  let runStart = null;
  while (kind(d)) {
    if (kind(d) === "done") current++;
    runStart = d;
    d = addDays(d, -1);
  }
  if (!current) runStart = null;

  // longest: every run, oldest to newest
  const all = [...days.done, ...days.frozen, ...days.repaired].sort();
  let longest = 0;
  let run = 0;
  let prev = null;
  for (const day of new Set(all)) {
    if (prev && addDays(prev, 1) !== day) run = 0;
    if (kind(day) === "done") run++;
    longest = Math.max(longest, run);
    prev = day;
  }
  return { current, longest: Math.max(longest, current), todayDone, runStart };
}

// The days missed since the streak was last alive, up to yesterday. Empty if
// there's no gap, or no streak to protect.
function gapSince(days, today) {
  const yesterday = addDays(today, -1);
  const counted = (d) => days.done.has(d) || days.frozen.has(d) || days.repaired.has(d);
  if (counted(yesterday)) return [];
  const before = [...days.done, ...days.frozen, ...days.repaired].filter((d) => d < today).sort();
  if (!before.length) return [];
  const last = before[before.length - 1];
  if (!days.done.size) return [];
  const gap = [];
  for (let d = addDays(last, 1); d <= yesterday; d = addDays(d, 1)) gap.push(d);
  return gap;
}

// Whether held freezes cover every day of a gap. Freezes are used oldest
// first, and one only covers a day that ends after it was bought, so buying
// a freeze after missing a day can't cover that day (that's what a repair
// is for).
function coversGap(gap, days) {
  if (!gap.length) return false;
  const bought = days.boughtOn || [];
  let used = days.frozen.size;
  for (const d of gap) {
    const available = bought.filter((b) => b <= d).length - used;
    if (available < 1) return false;
    used++;
  }
  return true;
}

// A repair can bring back yesterday, today only, when the day before it
// still counted. (If a freeze had been held, settle() would already have
// used it on yesterday.)
function repairable(days, today) {
  const yesterday = addDays(today, -1);
  const twoAgo = addDays(today, -2);
  const counted = (d) => days.done.has(d) || days.frozen.has(d) || days.repaired.has(d);
  if (counted(yesterday) || !counted(twoAgo)) return null;
  const before = compute(days, twoAgo);
  return before.current > 0 ? { date: yesterday, cost: REPAIR_COST, streak: before.current } : null;
}

// This week, Monday to Sunday: each day's state for the Today panel.
function week(days, today) {
  const monday = addDays(today, -weekday(today));
  return Array.from({ length: 7 }, (_, i) => {
    const d = addDays(monday, i);
    const state = days.done.has(d) ? "done" : days.frozen.has(d) ? "frozen" : days.repaired.has(d) ? "repaired" : d < today ? "missed" : d === today ? "today" : "future";
    return { date: d, state };
  });
}

module.exports = { REPAIR_COST, istToday, addDays, weekday, toDate, compute, gapSince, coversGap, repairable, week };
