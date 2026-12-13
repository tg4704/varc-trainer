// The pure parts of the leaderboard (MVP_PLAN.md §3.10), with no database,
// so they can be tested on their own. leaderboard.js does the reading.
const { compute, gapSince, coversGap } = require("./streakMath");

// Standard competition ranking: equal values share a rank and the next rank
// skips (1, 2, 2, 4). Rows arrive sorted by value, then username.
function ranked(rows) {
  let rank = 0;
  let prev = null;
  return rows.map((r, i) => {
    if (r.value !== prev) rank = i + 1;
    prev = r.value;
    return { ...r, rank };
  });
}

// A user's current streak, the same way the Today panel works it out. A gap
// that held freezes would cover counts as covered, as it would the moment
// that user opened the app; nothing is written here.
function currentStreak(days, today) {
  const gap = gapSince(days, today);
  const d = { ...days, frozen: new Set(days.frozen) };
  if (coversGap(gap, d)) for (const day of gap) d.frozen.add(day);
  return compute(d, today).current;
}

module.exports = { ranked, currentStreak };
