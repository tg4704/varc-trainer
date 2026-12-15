// The sums behind the Progress page (MVP_PLAN.md §3.14), kept free of the
// database so they can be tested on their own.
//
// A skill's status:
//   new       not tried yet
//   building  tried, not solid yet
//   solid     levelled: level 3 unlocked; bank: 7 of the last 10 right
//             (at least 10 answers)
//   ready     exam-ready: level 5 unlocked, or the bank skill is mastered
//   rusty     was exam-ready, but no check in 7 days (sharpness.js)
//
// "Biggest leaks" ranks the skills you've tried and not mastered by how
// weak they are (wrong answers, and being slower than par), times the share
// of CAT their section carries (VARC 24 questions, DILR and QA 22 each).

const SECTION_QUESTIONS = { varc: 24, dilr: 22, qa: 22 };
const MOST = Math.max(...Object.values(SECTION_QUESTIONS));
const SECTION_WEIGHT = Object.fromEntries(Object.entries(SECTION_QUESTIONS).map(([k, n]) => [k, n / MOST]));

const LEAK_MIN_REPS = 3; // too few answers to call anything a leak
const LEAK_MIN = 0.2; // weaker than this isn't worth flagging
const LEAKS_SHOWN = 3;

const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

function statusOf(skill, st) {
  if (!st || !st.reps) return "new";
  if (st.state === "mastered") return st.fresh?.state === "rusty" ? "rusty" : "ready";
  if (skill.kind === "levelled") return (st.unlocked || 1) >= 3 ? "solid" : "building";
  const acc = st.last10.length >= 10 ? mean(st.last10) : null;
  return acc != null && acc >= 0.7 ? "solid" : "building";
}

// Accuracy from the last 10 answers if there are at least 3 of them (for a
// levelled skill, those at the level being worked on), else from everything.
function accuracyOf(st) {
  if (st.last10.length >= LEAK_MIN_REPS) return { acc: mean(st.last10), right: st.last10.reduce((a, b) => a + b, 0), of: st.last10.length };
  return { acc: st.reps ? st.correct / st.reps : null, right: st.correct, of: st.reps };
}

// How much slower than par the median answer is: 0 at or under par, 1 at
// twice par or more.
function slowness(st) {
  if (st.medianMs == null || !st.par) return 0;
  const over = st.medianMs / (st.par * 1000) - 1;
  return Math.max(0, Math.min(1, over));
}

function leaks(skills, stats) {
  const out = [];
  for (const skill of skills) {
    const st = stats.get(skill.id);
    if (!st || st.reps < LEAK_MIN_REPS || st.state === "mastered") continue;
    const { acc, right, of } = accuracyOf(st);
    if (acc == null) continue;
    const slow = slowness(st);
    const weakness = 1 - acc + 0.5 * slow;
    if (weakness < LEAK_MIN) continue;
    out.push({
      id: skill.id,
      section: skill.section,
      name: skill.name,
      score: Math.round(weakness * SECTION_WEIGHT[skill.section] * 1000) / 1000,
      right,
      of,
      medianMs: st.medianMs,
      par: st.par,
      slow: slow > 0,
    });
  }
  return out.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name)).slice(0, LEAKS_SHOWN);
}

module.exports = { SECTION_WEIGHT, statusOf, leaks, accuracyOf, slowness, LEAK_MIN_REPS };
