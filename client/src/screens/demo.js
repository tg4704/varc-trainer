// Sample data for the Today panel (the daily three, the streak and the
// Weekly Sprint), which stays a preview until M5 builds the habit layer.
// Skills, drills and who's looking are real since M2 (screens/data.js).
// Delete this file in M5; nothing outside src/screens and src/paper should
// import it.
//
// Preview switches (add to any URL):
//   ?sprint=off | ?sprint=on          whether a Weekly Sprint is running (sticks)
//   ?quiet                            no pop-out on load (for screenshots)
//   ?d3                               all three of today's set done
import { useLayoutEffect, useSyncExternalStore } from "react";
import { useLocation } from "react-router-dom";

// ── A tiny store for the demo state ──────────────────────────
const KEY = "graspr_demo";
function loadSaved() {
  try { return JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch { return {}; }
}
let state = {
  sprint: true, // a Weekly Sprint is open (Sundays, in the real app)
  sprintEntered: false,
  quiet: false,
  done: { qa: true, dilr: false, varc: true },
  fresh: null, // what was just finished, so its pen mark draws in once
  ...loadSaved(),
};
const listeners = new Set();
function set(patch) {
  state = { ...state, ...patch };
  try { sessionStorage.setItem(KEY, JSON.stringify({ sprint: state.sprint })); } catch { /* storage blocked */ }
  listeners.forEach((l) => l());
}
const subscribe = (l) => { listeners.add(l); return () => listeners.delete(l); };
export const useDemo = () => useSyncExternalStore(subscribe, () => state);
export const getDemo = () => state;

export const demo = {
  finishDaily: (key) => set({ done: { ...state.done, [key]: true }, fresh: key }),
  enterSprint: () => set({ sprintEntered: true, fresh: "sprint" }),
  settle: () => state.fresh && set({ fresh: null }),
};

// Reads the preview switches. A layout effect, so the state is in place
// before any child's mount effect (the Sprint pop-out) looks at it.
export function useDemoParams() {
  const { search } = useLocation();
  useLayoutEffect(() => {
    const q = new URLSearchParams(search);
    const patch = {};
    if (q.get("sprint") === "off") Object.assign(patch, { sprint: false, sprintEntered: false });
    if (q.get("sprint") === "on") patch.sprint = true;
    if (q.has("quiet")) patch.quiet = true;
    if (q.has("d3")) patch.done = { qa: true, dilr: true, varc: true };
    if (Object.keys(patch).length) set(patch);
  }, [search]);
}

// ── Today's set ──────────────────────────────────────────────
export const TZ = "Asia/Kolkata";
export const STREAK_BEFORE_TODAY = 6;
export const DAILY = [
  { key: "qa", label: "QA", paper: "p-graph", skill: "Percent chains", est: "About 2 minutes", time: "41s", median: "48s" },
  { key: "dilr", label: "DILR", paper: "p-manila", skill: "Grid deduction", est: "About 5 minutes", time: "4:12", median: "3:52" },
  { key: "varc", label: "VARC", paper: "p-page", skill: "Main point of a paragraph", est: "About 3 minutes", time: "1:55", median: "2:10" },
];
