// M1 sample data, so the reference screens can be reviewed before the
// backend exists. M2 (guest identity, drills) and M5 (daily, streaks,
// points) replace every export here with real API data. Delete this file
// then; nothing outside src/screens and src/paper should import it.
import { useLocation } from "react-router-dom";
import { useAuth } from "../auth.jsx";

const AS_KEY = "graspr_demo_as";

// Preview either viewer without signing in or out: add ?as=guest or ?as=user
// to any URL (it sticks for the tab); ?as=real goes back to the real state.
function forcedViewer(search) {
  const p = new URLSearchParams(search).get("as");
  try {
    if (p === "guest" || p === "user") sessionStorage.setItem(AS_KEY, p);
    if (p === "real") sessionStorage.removeItem(AS_KEY);
    return sessionStorage.getItem(AS_KEY);
  } catch {
    return p === "guest" || p === "user" ? p : null;
  }
}

export function clearDemoViewer() {
  try { sessionStorage.removeItem(AS_KEY); } catch { /* storage blocked */ }
}

export function useViewer() {
  const { user } = useAuth();
  const { search } = useLocation();
  const kind = forcedViewer(search) || (user ? "user" : "guest");
  // finishing today's three adds today to the streak
  const doneToday = new URLSearchParams(search).get("daily") === "done";
  if (kind === "user") {
    return {
      kind,
      name: user?.name || user?.username || "Riya",
      streak: 6 + (doneToday ? 1 : 0),
      bestStreak: 11,
      points: 140,
      freezes: 1,
    };
  }
  // a first-time guest: nothing earned yet
  return { kind: "guest", name: null, streak: 0, bestStreak: 0, points: 0, freezes: 0 };
}

// ?daily=todo | started | done previews the Daily Three in each state.
export function useDailyDemoState() {
  const { search } = useLocation();
  const s = new URLSearchParams(search).get("daily");
  return s === "started" || s === "done" ? s : "todo";
}

export const DAILY = [
  { section: "QA", skill: "Percent multipliers", minutes: 2, result: "right", yourSec: 41, solvedPct: 62, medianSec: 48 },
  { section: "DILR", skill: "Grid deduction", minutes: 5, result: "wrong", yourSec: 252, solvedPct: 41, medianSec: 232 },
  { section: "VARC", skill: "Main point of a paragraph", minutes: 3, result: "right", yourSec: 115, solvedPct: 57, medianSec: 130 },
];

export const CONTINUE = {
  to: "/drill/qa-trick-mul",
  name: "Percent multipliers",
  where: "QA shortcuts",
  progress: "7 of 12 questions right so far.",
};

export const SUGGEST = {
  to: "/practice",
  name: "Prime or not?",
  where: "QA mental maths",
  blurb: "Tell real primes from look-alikes like 91 and 221, about two seconds each.",
};

export const NEWS = {
  title: "Graspr now covers all of CAT",
  body: "Short drills for QA, DILR and VARC, plus a daily three. QA skills come first; DILR and VARC follow.",
};
