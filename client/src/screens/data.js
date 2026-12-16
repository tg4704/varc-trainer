// Real data for the paper screens (M2): who's looking, the skills and where
// they stand on them, and the drill round in progress.
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../auth.jsx";
import * as api from "../api.js";

// ── Who's looking ────────────────────────────────────────────
export function useViewer() {
  const { user, loading } = useAuth();
  if (user) return { kind: "user", name: user.name || user.username, loading };
  return { kind: "guest", name: null, loading };
}

// ── Skills ───────────────────────────────────────────────────
// A small cache so moving between rooms doesn't flash empty cards. Keyed by
// viewer too, so logging in never shows the guest's numbers. It is also kept
// in localStorage, so a reload or a visit tomorrow shows the last copy at once
// while a fresh one loads (the server is a few hundred ms away from India).
const cache = new Map();
const STORE = "graspr_cache:";
const LAST_VIEWER = "graspr_last_viewer";

function readStored(key) {
  if (cache.has(key)) return cache.get(key);
  try {
    const raw = localStorage.getItem(STORE + key);
    if (!raw) return null;
    const data = JSON.parse(raw);
    cache.set(key, data);
    return data;
  } catch { return null; }
}
function store(key, data) {
  cache.set(key, data);
  try { localStorage.setItem(STORE + key, JSON.stringify(data)); } catch { /* full or blocked */ }
}

// key null = not ready to ask yet (auth still loading), so nothing is fetched.
// peekKey is what to show meanwhile: the last viewer's saved copy.
// The state remembers which key it belongs to, so the render right after the
// key changes (a new skill in the URL) never hands back the old skill's data.
function useCached(key, load, peekKey = null) {
  const cached = () => ({ key, data: key ? readStored(key) : peekKey ? readStored(peekKey) : null, error: null });
  const [state, setState] = useState(cached);
  const reload = useCallback(() => {
    if (!key) return () => {};
    let live = true;
    load()
      .then((data) => {
        store(key, data);
        if (live) setState({ key, data, error: null });
      })
      .catch((error) => live && setState((s) => ({ key, data: s.key === key ? s.data : null, error })));
    return () => { live = false; };
  }, [key, load]);
  useEffect(() => {
    setState(cached());
    return reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, reload]);
  const now = state.key === key ? state : cached();
  return { data: now.data, error: now.error, reload };
}

// Who looked last on this browser, so the saved copy can be shown before the
// sign-in check answers. Only ever used to show, never to fetch.
function viewerTag(user, loading) {
  if (loading) {
    try { return localStorage.getItem(LAST_VIEWER) || "guest"; } catch { return "guest"; }
  }
  const tag = user?.id ? String(user.id) : "guest";
  try { localStorage.setItem(LAST_VIEWER, tag); } catch { /* blocked */ }
  return tag;
}

const SECTIONS = ["qa", "dilr", "varc"];
let warmed = null;
// The first room opened also fetches the other two, so switching is instant.
function warmOtherSections(section, tag) {
  if (warmed === tag) return;
  warmed = tag;
  for (const other of SECTIONS) {
    if (other === section) continue;
    api.getSkills(other).then((data) => store(`skills:${other}:${tag}`, data)).catch(() => {});
  }
}

export function useSkills(section) {
  const { user, loading } = useAuth();
  const tag = viewerTag(user, loading);
  const key = `skills:${section || "all"}:${tag}`;
  const load = useCallback(() => api.getSkills(section), [section]);
  const r = useCached(loading ? null : key, load, key);
  useEffect(() => {
    if (!loading && SECTIONS.includes(section)) warmOtherSections(section, tag);
  }, [loading, section, tag]);
  return r;
}

export function useSkill(id) {
  const { user, loading } = useAuth();
  const tag = viewerTag(user, loading);
  const key = `skill:${id || "none"}:${tag}`;
  const load = useCallback(() => (id ? api.getSkill(id) : Promise.resolve(null)), [id]);
  return useCached(loading ? null : key, load, key);
}

// Rooms and results change after a drill, so their cached copies go.
export function forgetSkills() {
  cache.clear();
  warmed = null;
  try {
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const k = localStorage.key(i);
      if (k && k.startsWith(STORE)) localStorage.removeItem(k);
    }
  } catch { /* blocked */ }
}

// "qa-squares" -> "qa". Every skill id starts with its section.
export const sectionOf = (id) => (/^(qa|dilr|varc)-/.exec(id || "") || [])[1] || "qa";
export const SECTION_LABEL = { qa: "QA", dilr: "DILR", varc: "VARC" };

// Only same-site paths, so a ?then= can't send anyone off to another site.
// Browsers read "/\\evil.com" as "//evil.com" and drop tabs and newlines, so
// "/<tab>/evil.com" is "//evil.com" too: refuse backslashes and control
// characters as well as a leading "//". Same rule as server/lib/oauthState.js.
export const safePath = (p) =>
  typeof p === "string" && p.length <= 300 && p.startsWith("/") && !p.startsWith("//") && !/[\\\u0000-\u001f\u007f]/.test(p)
    ? p
    : null;

// ── Formatting ───────────────────────────────────────────────
// 3 -> "3s", 2.5 -> "2.5s", 120 -> "2 min", 150 -> "2:30"
export function fmtPar(sec) {
  if (sec == null) return "";
  if (sec < 100) return `${sec}s`;
  if (sec % 60 === 0) return `${sec / 60} min`;
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
}

// "2026-12-04" -> "4 Dec"
export function fmtDay(iso) {
  const d = new Date(`${String(iso).slice(0, 10)}T00:00:00`);
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

// "1.4s" under ten seconds (rapid fire), then "41s" or "1m 55s".
export function fmtTime(ms) {
  if (ms < 9950) return `${(ms / 1000).toFixed(1)}s`;
  const t = Math.round(ms / 1000);
  return t < 60 ? `${t}s` : `${Math.floor(t / 60)}m ${t % 60}s`;
}

// ── The round in progress ────────────────────────────────────
// Kept in sessionStorage so the result page still has it after a reload, or
// after the login wall (Google sends the whole tab away and back).
const ROUND_KEY = "graspr_round";

export function saveRound(round) {
  try { sessionStorage.setItem(ROUND_KEY, JSON.stringify(round)); } catch { /* storage blocked */ }
}
export function loadRound(skillId) {
  try {
    const r = JSON.parse(sessionStorage.getItem(ROUND_KEY));
    return r && r.skillId === skillId ? r : null;
  } catch {
    return null;
  }
}
