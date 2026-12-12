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
    const [today, summary] = await Promise.all([api.getDailyToday(), api.getMeSummary()]);
    if (run === latest && state.key === key) set({ today, summary, error: null });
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
    set({ key, today: null, summary: null, error: null, fresh: null });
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
  return s.key === key ? s : { ...s, today: null, summary: null };
}

export const habit = {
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
