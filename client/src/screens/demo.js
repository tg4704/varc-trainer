// M1 sample data, so the reference screens can be reviewed before the
// backend exists. M2 (guest identity, drills) and M5 (daily, streaks,
// points) replace every export here with real API data. Delete this file
// then; nothing outside src/screens and src/paper should import it.
//
// Preview switches (add to any URL):
//   ?as=guest | ?as=user | ?as=real   view as a guest or a user (sticks for the tab)
//   ?sprint=off | ?sprint=on          whether a Weekly Sprint is running (sticks)
//   ?quiet                            no pop-out on load (for screenshots)
//   ?d3                               all three of today's set done
//   ?justin                           the result as it looks right after logging in
import { useLayoutEffect, useSyncExternalStore } from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "../auth.jsx";

// ── A tiny store for the demo state ──────────────────────────
const KEY = "graspr_demo";
function loadSaved() {
  try { return JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch { return {}; }
}
let state = {
  as: null, // "guest" | "user" | null (null = whatever auth says)
  sprint: true, // a Weekly Sprint is open (Sundays, in the real app)
  sprintEntered: false,
  quiet: false,
  done: { qa: true, dilr: false, varc: true },
  fresh: null, // what was just finished, so its pen mark draws in once
  run: { skillId: null, answers: [] }, // the drill round in progress
  ...loadSaved(),
};
const listeners = new Set();
function set(patch) {
  state = { ...state, ...patch };
  try { sessionStorage.setItem(KEY, JSON.stringify({ as: state.as, sprint: state.sprint })); } catch { /* storage blocked */ }
  listeners.forEach((l) => l());
}
const subscribe = (l) => { listeners.add(l); return () => listeners.delete(l); };
export const useDemo = () => useSyncExternalStore(subscribe, () => state);
export const getDemo = () => state;

export const demo = {
  finishDaily: (key) => set({ done: { ...state.done, [key]: true }, fresh: key }),
  enterSprint: () => set({ sprintEntered: true, fresh: "sprint" }),
  settle: () => state.fresh && set({ fresh: null }),
  startRun: (skillId) => set({ run: { skillId, answers: [] } }),
  answer: (a) => set({ run: { ...state.run, answers: [...state.run.answers, a] } }),
};

export function clearDemoViewer() { set({ as: null }); }

// Reads the preview switches. A layout effect, so the state is in place
// before any child's mount effect (the Sprint pop-out) looks at it.
export function useDemoParams() {
  const { search } = useLocation();
  useLayoutEffect(() => {
    const q = new URLSearchParams(search);
    const patch = {};
    const as = q.get("as");
    if (as === "guest" || as === "user") patch.as = as;
    if (as === "real") patch.as = null;
    if (q.get("sprint") === "off") Object.assign(patch, { sprint: false, sprintEntered: false });
    if (q.get("sprint") === "on") patch.sprint = true;
    if (q.has("quiet")) patch.quiet = true;
    if (q.has("d3")) patch.done = { qa: true, dilr: true, varc: true };
    if (Object.keys(patch).length) set(patch);
  }, [search]);
}

export function useViewer() {
  const { user } = useAuth();
  const { as } = useDemo();
  const kind = as || (user ? "user" : "guest");
  if (kind === "user") return { kind, name: user?.name || user?.username || "Riya" };
  return { kind: "guest", name: null };
}

// ── Today's set ──────────────────────────────────────────────
export const TZ = "Asia/Kolkata";
export const STREAK_BEFORE_TODAY = 6;
export const DAILY = [
  { key: "qa", label: "QA", paper: "p-graph", skill: "Percent chains", est: "About 2 minutes", time: "41s", median: "48s" },
  { key: "dilr", label: "DILR", paper: "p-manila", skill: "Grid deduction", est: "About 5 minutes", time: "4:12", median: "3:52" },
  { key: "varc", label: "VARC", paper: "p-page", skill: "Main point of a paragraph", est: "About 3 minutes", time: "1:55", median: "2:10" },
];

// ── Skills ───────────────────────────────────────────────────
export const QA = [
  { id: "percent-chains", name: "Percent chains", group: "Mental Gym", par: "10s", level: 2, last: [1, 1, 0, 1, 1, 1, 0, 1], state: "progress" },
  { id: "prime-or-not", name: "Prime or not?", group: "Mental Gym", par: "3s", level: 3, last: [1, 1, 1, 1, 0, 1, 1, 1, 1, 1], state: "mastered", masteredOn: "28 Nov" },
  { id: "squares-and-roots", name: "Squares and roots", group: "Mental Gym", par: "4s", level: 1, last: [], state: "new" },
  { id: "percent-multipliers", name: "Percent multipliers", group: "Shortcuts", par: "90s", qs: 12, last: [1, 0, 1, 1, 1], state: "progress" },
  { id: "alligation", name: "Alligation", group: "Shortcuts", par: "90s", qs: 11, last: [], state: "new" },
  { id: "plug-in-the-options", name: "Plug in the options", group: "Shortcuts", par: "90s", qs: 14, last: [], state: "new" },
];

export const DILR = [
  { id: "translate-the-clue", name: "Translate the clue", note: "Turn a sentence into a rule you can use.", par: "30s", stat: "9 of the last 10 right", state: "done", passed: 5 },
  { id: "find-the-anchor", name: "Find the anchor", note: "Spot the clue that fixes the most.", par: "45s", stat: "6 of the last 10 right", state: "doing", passed: 2 },
  { id: "grid-deduction", name: "Grid deduction", note: "Grouping and assignment, the most common CAT set.", par: "90s", stat: "Level 2, 2 of 4 solved", state: "doing", here: true, passed: 1 },
  { id: "arrangements", name: "Arrangements", note: "Rows, circles and floors.", par: "90s", state: "new" },
  { id: "cases-and-certainty", name: "Cases and certainty", note: "Must be, could be, cannot be.", par: "60s", state: "new" },
  { id: "min-max", name: "Min-max reasoning", note: "Find the most and the least a number can be.", par: "60s", state: "new" },
  { id: "venn-diagrams", name: "Venn diagrams", note: "Two, three and four sets.", par: "60s", state: "new" },
  { id: "di-quick-calc", name: "DI quick calc", note: "Fast sums and ratio checks on charts and tables.", par: "40s", state: "new" },
  { id: "set-selection", name: "Set selection", note: "Pick the sets worth your time in a real section.", par: "2 min", state: "new", noLevels: "24 sets from past CAT papers, no levels" },
];

export const VARC = [
  { id: "main-point", name: "Main point of a paragraph", group: "Reading", par: "60s", desc: "Read 80 to 140 words and pick the line that says what it's for.", dates: ["4 Dec", "2 Dec", "29 Nov"] },
  { id: "inference-ladder", name: "Inference ladder", group: "Reading", par: "30s", desc: "Stated, can be inferred, can't tell, or contradicted?", dates: ["3 Dec", "1 Dec", "27 Nov", "25 Nov", "20 Nov"], mastered: true },
  { id: "whose-voice", name: "Whose voice is it?", group: "Reading", par: "30s", desc: "The author's view, a view the author reports, or one the author rejects.", dates: [] },
  { id: "jumble-opener", name: "Jumble: find the opener", group: "Jumbles", par: "45s", desc: "Four or five shuffled sentences. Which one starts it?", dates: ["30 Nov"] },
  { id: "near-synonym-duel", name: "Near-synonym duel", group: "Vocabulary", par: "25s", desc: "Frugal, thrifty, stingy, parsimonious: which fits this sentence?", dates: [] },
  { id: "spot-the-trap", name: "Spot the trap", group: "Reading", par: "60s", desc: "The right answer is marked. Which wrong option was built to catch you?", dates: [] },
];

export const SECTIONS = {
  qa: { key: "qa", label: "QA", skills: QA },
  dilr: { key: "dilr", label: "DILR", skills: DILR },
  varc: { key: "varc", label: "VARC", skills: VARC },
};

export function findSkill(id) {
  for (const s of Object.values(SECTIONS)) {
    const skill = s.skills.find((k) => k.id === id);
    if (skill) return { ...skill, section: s.key, sectionLabel: s.label };
  }
  return null;
}

// Each room's "pick up where you left off" note.
export const NOTES = {
  qa: { skill: "Percent multipliers", line: "You got 4 of your last 5 right.", to: "/drill/percent-multipliers" },
  dilr: { skill: "Grid deduction", line: "2 of 4 puzzles solved at this level.", to: "/drill/grid-deduction" },
  varc: { skill: "Main point of a paragraph", line: "Last practised on 4 December.", to: "/drill/main-point" },
};

// ── The one playable drill ───────────────────────────────────
export const GUEST_REPS = 4; // D6: guests get 4 reps per skill, then the login wall

export const DRILLS = {
  "percent-multipliers": {
    par: 90,
    level: 2,
    next: { skill: "Percent chains", to: "/drill/percent-chains", line: "The same multipliers, done fast. It's a round of ten with a 10-second par." },
    questions: [
      {
        q: "A price rises 20% and then falls 20%. What's the net change?",
        options: ["No change", "4% lower", "2% lower", "4% higher"], right: 1,
        work: ["Multiply the two changes: ", "1.20 × 0.80 = 0.96", ". The price ends at 96% of where it started, so it's 4% lower."],
      },
      {
        q: "A town grows 10% a year for two years. What's the total growth?",
        options: ["20%", "21%", "22%", "11%"], right: 1,
        work: ["Each year multiplies the size by 1.10, so two years give ", "1.10 × 1.10 = 1.21", ". That's 21% growth, not 20%."],
      },
      {
        q: "A salary is cut by 25%. By what percent must it rise to get back to where it was?",
        options: ["25%", "30%", "33⅓%", "50%"], right: 2,
        work: ["After the cut the salary is 0.75 of what it was. Getting back needs ", "1 ÷ 0.75 = 4/3", ", which is a rise of 33⅓%."],
      },
      {
        q: "What single discount equals two discounts of 10% and 20%, one after the other?",
        options: ["30%", "28%", "27%", "25%"], right: 1,
        work: ["You pay ", "0.90 × 0.80 = 0.72", " of the price, so the single discount is 28%."],
      },
      {
        q: "An item is marked 40% above its cost price and then sold at a 25% discount on the marked price. What is the profit, as a percentage of the cost price?",
        options: ["5%", "10%", "12.5%", "15%"], right: 0,
        work: ["Turn each change into a multiplier and multiply them: ", "1.40 × 0.75 = 1.05", ". The item sells for 1.05 times its cost, so the profit is 5% of the cost."],
      },
    ],
  },
};

// What the result screen shows when it's opened directly, without a round
// played in this tab: four right, one wrong.
export const SAMPLE_ANSWERS = [
  { i: 0, picked: 0, ok: false, sec: 38 },
  { i: 1, picked: 1, ok: true, sec: 44 },
  { i: 2, picked: 2, ok: true, sec: 101 },
  { i: 3, picked: 1, ok: true, sec: 61 },
  { i: 4, picked: 0, ok: true, sec: 52 },
];
// The answers before this round, for the "last 10" boxes on the result.
export const BEFORE_ROUND = [1, 0, 1, 0, 1];
