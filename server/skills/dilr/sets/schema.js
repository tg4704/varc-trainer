// Set selection (MVP_PLAN.md §5.1, M7): what a set looks like, and the
// signals that make one quick or slow to start.
//
// A set is a complete DILR set: a setup, its data (clues, or a table or
// chart), and four questions. Students never solve it here. They read it
// (or four of them) and judge which to attempt first, so what matters is
// that the set is real and coherent, and that its difficulty shows in the
// signals a student can see.
//
//   {
//     id: "s01",
//     kind: "Grid",              // one of KINDS, shown on the card
//     title: "Clinic days",      // short, for the pick-2 view (max 40 chars)
//     setup: "...",              // plain text, paragraphs split by a blank line
//     data: { kind: "clues", items: ["...", ...] }
//         | a figure: { kind: "table" | "bars" | "lines" | "pie", ... }
//           (same shapes as prompt.figure, see client/src/screens/drill/figures.jsx)
//         | null                  (everything is in the setup)
//     questions: [{ text, tita }, ...4],   // tita: the answer is typed
//     answers: ["...", ...4],    // the key, never shown; keeps the set honest
//     difficulty: "easy" | "medium" | "hard",
//     score: 1 to 9,             // order within the section: easy 1 to 3, medium 4 to 6, hard 7 to 9
//     signals: ["direct", ...],  // keys of SIGNALS, at least two
//     why: "...",                // one or two plain sentences on what makes it quick or slow
//   }

const KINDS = [
  "Grid", "Arrangement", "Table with gaps", "Chart", "Tournament", "Schedule",
  "Network", "Game", "Venn", "Scores and ranks", "Routes", "Distribution", "Coins and weights",
];

// ease: true makes a set quicker to start. The text is what the working says.
const SIGNALS = {
  direct: { ease: true, text: "the data is given straight out, so you can start filling in at once" },
  anchor: { ease: true, text: "a clue fixes a position or a value outright" },
  few: { ease: true, text: "there are only a few things to track" },
  familiar: { ease: true, text: "it's a common type with a known method" },
  options: { ease: true, text: "most questions have options to check against" },
  cases: { ease: false, text: "the clues leave several cases that branch early" },
  conditional: { ease: false, text: "some questions add a new condition, so the work restarts" },
  tita: { ease: false, text: "three or four answers are typed, with nothing to check against" },
  calc: { ease: false, text: "there's heavy calculation on top of the reasoning" },
  missing: { ease: false, text: "data is missing and has to be rebuilt first" },
  rules: { ease: false, text: "there are new rules to learn before you can start" },
  long: { ease: false, text: "the setup is long to read and hold in your head" },
  many: { ease: false, text: "there are many people or values to track" },
  maxmin: { ease: false, text: "questions ask for the most or least over every possible case" },
};

const BANDS = { easy: [1, 3], medium: [4, 6], hard: [7, 9] };
const CHOICES = ["Easy: do it first", "Medium: do it second", "Hard: leave it for last"];
const LEVEL_INDEX = { easy: 0, medium: 1, hard: 2 };

// Returns a list of problems with one set (empty when it's fine).
function problems(s) {
  const out = [];
  const bad = (m) => out.push(`${s.id || "?"}: ${m}`);
  if (!/^s\d\d$/.test(s.id || "")) bad("id must look like s01");
  if (!KINDS.includes(s.kind)) bad(`unknown kind ${s.kind}`);
  if (typeof s.title !== "string" || !s.title || s.title.length > 40) bad("title must be 1 to 40 characters");
  if (typeof s.setup !== "string" || s.setup.length < 80) bad("setup is missing or too short");
  if (s.data !== null) {
    if (!s.data || typeof s.data !== "object") bad("data must be an object or null");
    else if (s.data.kind === "clues") {
      if (!Array.isArray(s.data.items) || s.data.items.length < 2) bad("clues need at least 2 items");
    } else if (!["table", "bars", "lines", "pie"].includes(s.data.kind)) bad(`unknown data kind ${s.data.kind}`);
  }
  if (!Array.isArray(s.questions) || s.questions.length !== 4) bad("exactly 4 questions");
  else s.questions.forEach((q, i) => {
    if (!q || typeof q.text !== "string" || q.text.length < 10) bad(`question ${i + 1} has no text`);
    if (typeof q.tita !== "boolean") bad(`question ${i + 1} needs tita true or false`);
  });
  if (!Array.isArray(s.answers) || s.answers.length !== 4 || s.answers.some((a) => a === undefined || a === "")) bad("4 answers");
  if (!BANDS[s.difficulty]) bad("difficulty must be easy, medium or hard");
  else {
    const [lo, hi] = BANDS[s.difficulty];
    if (!Number.isInteger(s.score) || s.score < lo || s.score > hi) bad(`score must be ${lo} to ${hi} for ${s.difficulty}`);
  }
  if (!Array.isArray(s.signals) || s.signals.length < 2) bad("at least 2 signals");
  else for (const k of s.signals) if (!SIGNALS[k]) bad(`unknown signal ${k}`);
  if (typeof s.why !== "string" || s.why.length < 30) bad("why is missing");
  return out;
}

module.exports = { KINDS, SIGNALS, BANDS, CHOICES, LEVEL_INDEX, problems };
