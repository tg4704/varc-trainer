// Set selection's bank items (MVP_PLAN.md §5.1, M7), built from the sets in
// sets.js and seeded like the QA Shortcuts (bank.js).
//
// Two kinds of question:
//   rate  one full set, shown for 90 seconds and then hidden: how would you
//         take it in a real section? (mcq: easy first, medium second, hard
//         last). One per set.
//   pick  four sets side by side: which two would you start with? (pick).
//         Right if they're the two quickest to start. Only quads where the
//         second and third quickest are at least 2 apart on the 1 to 9
//         scale are used, so the answer is never a coin toss.
//
// What the student sees of a set is its title, kind, setup, data and question
// stems. Its difficulty, score, signals and answers stay on the server.
const { makeRng } = require("../../../lib/rng");
const { SETS } = require("./sets");
const { SIGNALS, CHOICES, LEVEL_INDEX } = require("./schema");

const SKILL = "dilr-set-select";
const PEEK = 90;
const QUADS = 24;
const MAX_USES = 5; // a set appears in at most this many quads

const LABEL = {
  easy: "an easy set: do it first",
  medium: "a medium set: do it second",
  hard: "a hard set: leave it for last",
};

const view = (s) => ({ title: s.title, type: s.kind, setup: s.setup, data: s.data, questions: s.questions.map((q) => ({ text: q.text, tita: q.tita })) });

const look = (s) => `What to look for: ${s.signals.map((k) => SIGNALS[k].text).join("; ")}.`;

function rateItem(s) {
  return {
    skill_id: SKILL,
    difficulty: s.difficulty === "medium" ? "medium" : "easy",
    format: "mcq",
    payload: {
      lead: `Read it as you would in the exam. The set hides after ${PEEK} seconds.`,
      text: "How would you take this set in a real section?",
      options: CHOICES,
      figure: { kind: "dset", sets: [view(s)] },
      peek: PEEK,
    },
    answer: { index: LEVEL_INDEX[s.difficulty] },
    explanation: ["It's ", { hl: LABEL[s.difficulty] }, `. ${s.why} ${look(s)}`],
    source: "authored",
    pyq_ref: null,
    seed_key: `setsel:rate:${s.id}`,
  };
}

// The quads, chosen once from a fixed seed so the same sets give the same
// questions on every restart.
function quads(sets) {
  const rng = makeRng(7);
  const all = [];
  const n = sets.length;
  for (let a = 0; a < n; a++)
    for (let b = a + 1; b < n; b++)
      for (let c = b + 1; c < n; c++)
        for (let d = c + 1; d < n; d++) {
          const four = [sets[a], sets[b], sets[c], sets[d]];
          const sc = four.map((s) => s.score).sort((x, y) => x - y);
          if (sc[2] - sc[1] >= 2) all.push({ four, gap: sc[2] - sc[1] });
        }
  const uses = new Map();
  const out = [];
  for (const q of rng.shuffle(all)) {
    if (out.length === QUADS) break;
    if (q.four.some((s) => (uses.get(s.id) || 0) >= MAX_USES)) continue;
    for (const s of q.four) uses.set(s.id, (uses.get(s.id) || 0) + 1);
    out.push({ four: rng.shuffle(q.four), gap: q.gap });
  }
  return out;
}

function pickItem({ four, gap }) {
  const order = [...four].sort((x, y) => x.score - y.score);
  const first = order.slice(0, 2);
  const indices = first.map((s) => four.indexOf(s)).sort((x, y) => x - y);
  const names = indices.map((i) => four[i].title);
  const lines = order.map((s) => `${s.title} is ${s.difficulty}. ${s.why}`);
  return {
    skill_id: SKILL,
    difficulty: gap >= 4 ? "medium" : "hard",
    format: "pick",
    payload: {
      lead: "Four sets from one section. You have time for two.",
      text: "Which two would you start with?",
      options: four.map((s) => s.title),
      pick: 2,
      figure: { kind: "dset", sets: four.map(view), brief: true },
    },
    answer: { indices },
    explanation: ["Start with ", { hl: `${names[0]} and ${names[1]}` }, `. ${lines.join(" ")}`],
    source: "authored",
    pyq_ref: null,
    seed_key: `setsel:pick:${four.map((s) => s.id).join("-")}`,
  };
}

let cache = null;
function setItems() {
  if (!cache) cache = [...SETS.map(rateItem), ...quads(SETS).map(pickItem)];
  return cache;
}

module.exports = { setItems, quads, pickItem, rateItem, view, SKILL, PEEK };
