// The sums behind the weekly summary, with no database.
//
// A skill is compared with itself: this week's answers against the four weeks
// before, at the same level, and only when there are at least 5 answers on
// each side. Anything less is noise.
//   faster    the typical right answer took at least 10% less time, and
//             accuracy didn't drop by more than 10 points
//   slipped   accuracy fell by 15 points or more, or the typical right
//             answer took at least 25% longer
const { median } = require("./levels");

const MIN = 5;
const SHOWN = 3;

const share = (rows) => rows.filter((r) => r.correct).length / rows.length;
const typical = (rows) => {
  const right = rows.filter((r) => r.correct).map((r) => r.timeMs);
  return right.length >= 3 ? median(right) : null;
};

// rows: { skillId, level, correct, timeMs, week } (week = inside the week)
function compare(rows) {
  const groups = new Map();
  for (const r of rows) {
    const k = `${r.skillId}|${r.level ?? ""}`;
    if (!groups.has(k)) groups.set(k, { skillId: r.skillId, level: r.level ?? null, now: [], before: [] });
    groups.get(k)[r.week ? "now" : "before"].push(r);
  }
  // one line per skill: the level practised most this week
  const best = new Map();
  for (const g of groups.values()) {
    if (g.now.length < MIN || g.before.length < MIN) continue;
    const had = best.get(g.skillId);
    if (!had || g.now.length > had.now.length) best.set(g.skillId, g);
  }
  const faster = [];
  const slipped = [];
  for (const g of best.values()) {
    const acc = share(g.now);
    const accBefore = share(g.before);
    const ms = typical(g.now);
    const msBefore = typical(g.before);
    const line = { skillId: g.skillId, level: g.level, acc, accBefore, ms, msBefore };
    const drop = accBefore - acc;
    const ratio = ms && msBefore ? ms / msBefore : 1;
    if (drop >= 0.15 - 1e-9) slipped.push({ ...line, by: "accuracy", size: drop });
    else if (ratio >= 1.25) slipped.push({ ...line, by: "time", size: (ratio - 1) / 4 });
    else if (ratio <= 0.9 && drop <= 0.1 + 1e-9) faster.push({ ...line, size: 1 - ratio });
  }
  const top = (list) => list.sort((a, b) => b.size - a.size).slice(0, SHOWN);
  return { faster: top(faster), slipped: top(slipped) };
}

module.exports = { compare, MIN };
