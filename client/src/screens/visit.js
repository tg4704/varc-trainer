// How far along this browser is, so a first visit starts quiet and the rest
// arrives later: the cookie question and the notes about points wait until
// someone has finished a round, and news from before they arrived isn't news.
const ROUNDS = "graspr_rounds_done";
const FIRST = "graspr_first_seen";

const num = (k) => {
  try { return Number(localStorage.getItem(k)) || 0; } catch { return 0; }
};

export const roundsDone = () => num(ROUNDS);
export function addRound() {
  try { localStorage.setItem(ROUNDS, String(roundsDone() + 1)); } catch { /* private mode */ }
}

// When this browser first opened Graspr (now, if this is the first time).
export function firstSeen() {
  const at = num(FIRST);
  if (at) return at;
  const now = Date.now();
  try { localStorage.setItem(FIRST, String(now)); } catch { /* private mode */ }
  return now;
}

// Past the first look: finished a round, or came back on another visit.
export const settledIn = () => roundsDone() > 0 || Date.now() - firstSeen() > 60 * 60 * 1000;
