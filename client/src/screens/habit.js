// Today's set, the streak and points (MVP_PLAN.md §3.6–§3.9). One store
// shared by the Today button, the Today panel and the daily pages, so
// answering a daily item updates the top bar without a reload.
//
// It's keyed by who's looking: logging in (which merges the guest's days and
// points into the account) clears it and fetches again.
import { useEffect, useSyncExternalStore } from "react";
import { useAuth } from "../auth.jsx";
import * as api from "../api.js";

let state = {
  key: null, // "guest" or the user's id
  today: null, // GET /api/daily/today
  summary: null, // GET /api/me/summary
  sprint: null, // GET /api/sprint/current
  error: null,
  fresh: null, // the slot just answered, so its tick draws in once
};
const listeners = new Set();
function set(patch) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}
const subscribe = (l) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

let latest = 0;
export async function refreshHabit() {
  const key = state.key;
  const run = ++latest;
  try {
    const [today, summary, sprint] = await Promise.all([
      api.getDailyToday(),
      api.getMeSummary(),
      // the Sprint is extra: if it fails, the daily still shows
      api.getSprintCurrent().catch(() => null),
    ]);
    if (run === latest && state.key === key) set({ today, summary, sprint, error: null });
  } catch (error) {
    if (run === latest && state.key === key) set({ error });
  }
}

// The IST date right now, to notice when midnight has passed.
export const istToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());

export function useHabit() {
  const { user, loading } = useAuth();
  const key = loading ? null : String(user?.id || "guest");
  useEffect(() => {
    if (!key || state.key === key) return;
    set({ key, today: null, summary: null, sprint: null, error: null, fresh: null });
    refreshHabit();
  }, [key]);
  // back to a tab left open overnight: today's set has changed
  useEffect(() => {
    const onShow = () => {
      if (document.visibilityState === "visible" && state.today && state.today.date !== istToday()) refreshHabit();
    };
    document.addEventListener("visibilitychange", onShow);
    return () => document.removeEventListener("visibilitychange", onShow);
  }, []);
  const s = useSyncExternalStore(subscribe, () => state);
  return s.key === key ? s : { ...s, today: null, summary: null, sprint: null };
}

// Just the Sprint, after entering or handing in.
export async function refreshSprint() {
  const key = state.key;
  try {
    const sprint = await api.getSprintCurrent();
    if (state.key === key) set({ sprint });
  } catch { /* the ticket keeps what it had */ }
}

// Where the Sprint stands for the top bar: "open" (on, and you haven't
// started), "running", "submitted", or "off" (not a Sprint day).
export function sprintPhase(sprint) {
  if (!sprint?.open) return "off";
  return sprint.me?.state === "running" ? "running" : sprint.me?.state === "submitted" ? "submitted" : "open";
}

export const habit = {
  // saved on the server already; this updates what's on screen
  setGoals: (goals) => state.summary && set({ summary: { ...state.summary, goals } }),
  markFresh: (slot) => set({ fresh: slot }),
  settle: () => state.fresh !== null && set({ fresh: null }),
};

// ── Shared bits for the Today panel and the daily pages ─────────
export const PAPER = { qa: "p-graph", dilr: "p-manila", varc: "p-page" };
export const SLOT_SECTION = ["qa", "dilr", "varc"];

// "62% of today's 340 solvers got this right. Median 48s." (fmtTime passed
// in to keep this file free of the formatting helpers)
export function statsLine(stats, fmtTime, { today = true } = {}) {
  if (!stats) return null;
  if (stats.solvers === 1) return today ? "You're the first to answer this one today." : "One person answered this one.";
  const who = today ? `today's ${stats.solvers} solvers` : `the ${stats.solvers} people who answered it`;
  return `${stats.pctRight}% of ${who} got this right. Median ${fmtTime(stats.medianMs)}.`;
}
