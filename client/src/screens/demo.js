// Preview state for the Weekly Sprint ticket in the Today panel, until M11
// builds the real Sprint. The daily set, the streak and points are real
// since M5 (screens/habit.js). Delete this file in M11; nothing outside
// src/screens and src/paper should import it.
//
// Preview switches (add to any URL):
//   ?sprint=off | ?sprint=on          whether a Weekly Sprint is running (sticks)
//   ?quiet                            no pop-out on load (for screenshots)
import { useLayoutEffect, useSyncExternalStore } from "react";
import { useLocation } from "react-router-dom";

const KEY = "graspr_demo";
function loadSaved() {
  try { return JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch { return {}; }
}
let state = {
  sprint: true, // a Weekly Sprint is open (Sundays, in the real app)
  sprintEntered: false,
  quiet: false,
  fresh: null, // "sprint" just after entering, so the stamp lands once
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
    if (Object.keys(patch).length) set(patch);
  }, [search]);
}
