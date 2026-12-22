// Which skills the home page points at.

// The skill with the lowest share right over its last ten, once there are at
// least five answers to go by and fewer than 7 in 10 of them are right.
export function weakest(skills, except) {
  let best = null;
  let low = 0.7;
  for (const s of skills) {
    const st = s.stats;
    if (s.id === except || !st?.playable || st.state !== "progress" || (st.last10?.length || 0) < 5) continue;
    const share = st.last10.filter(Boolean).length / st.last10.length;
    if (share < low) {
      low = share;
      best = s;
    }
  }
  return best;
}

// The first untried skill, from whichever section has been practised least.
export function nextNew(skills, except) {
  const bySection = new Map();
  for (const s of skills) {
    if (!s.stats?.playable) continue;
    const e = bySection.get(s.section) || { tried: 0, all: 0, first: null };
    e.all++;
    if (s.stats.state === "progress" || s.stats.state === "mastered") e.tried++;
    else if (!e.first && s.id !== except) e.first = s;
    bySection.set(s.section, e);
  }
  return [...bySection.values()].filter((e) => e.first).sort((a, b) => a.tried / a.all - b.tried / b.all)[0]?.first || null;
}
