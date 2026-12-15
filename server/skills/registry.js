// The skills registry (MVP_PLAN.md §3.3): every MVP skill, defined in code.
// There's no skills table; this file is the single source of truth.
//
// Each entry:
//   id, section (qa | dilr | varc), group (the topic shown on the card),
//   name, desc (one line), kind (levelled | bank),
//   par   seconds: the L1 par for levelled skills, the par for bank skills
//   rapid true, false, or a list of levels that are rapid fire
//   mastery { window, need } for bank skills (default 12 of the last 15)
//
// A levelled skill is playable once its generator exists in ./generators;
// a bank skill once it has active items. Generators and items arrive
// milestone by milestone (M3 QA Mental Gym, M4 Shortcuts, M6–M8 the rest).

// Generator modules, by skill id. The DILR ones (M6) load only once their
// file exists, so a skill can be listed before its generator is written.
const GENERATOR_IDS = [
  "qa-squares", "qa-primes", "qa-cubes", "qa-fractions", "qa-factorise", "qa-multiply",
  "qa-divisibility", "qa-cyclicity", "qa-percent-chains", "qa-powers-logs", "qa-triplets",
  "dilr-translate", "dilr-anchor", "dilr-grid", "dilr-arrange", "dilr-cases", "dilr-certainty",
  "dilr-minmax", "dilr-venn", "dilr-di-calc",
];

function load(id) {
  try {
    return require(`./generators/${id}`);
  } catch (e) {
    // a missing file means "not written yet"; any other error is a real bug
    if (e.code === "MODULE_NOT_FOUND" && e.message.includes(`generators/${id}`)) return null;
    throw e;
  }
}

const GENERATORS = {};
for (const id of GENERATOR_IDS) {
  const gen = load(id);
  if (gen) GENERATORS[id] = gen;
}

const TRICK = { kind: "bank", par: 90, mastery: { window: 10, need: 8 }, group: "Shortcuts" };
const GYM = { kind: "levelled", group: "Mental Gym" };

const SKILLS = [
  // ── QA: Mental Gym (§4.1) ──
  { ...GYM, id: "qa-squares", name: "Squares and roots", par: 3, rapid: true, desc: "Squares up to 110 and square roots, with the tricks that make them quick." },
  { ...GYM, id: "qa-cubes", name: "Cubes and cube roots", par: 4, rapid: true, desc: "Cubes up to 20, and cube roots of numbers up to six digits." },
  { ...GYM, id: "qa-fractions", name: "Fractions to percentages", par: 3, rapid: true, desc: "Turn 1/7 into 14.29% and back without dividing." },
  { ...GYM, id: "qa-primes", name: "Prime or not?", par: 2.5, rapid: true, desc: "Decide fast, including the numbers that only look prime." },
  { ...GYM, id: "qa-factorise", name: "Factorise it", par: 5, desc: "Break numbers into primes, from two digits up to year numbers." },
  { ...GYM, id: "qa-multiply", name: "Multiply fast", par: 5, desc: "Times 25, times 11, pairs near 100 and quick estimates." },
  { ...GYM, id: "qa-divisibility", name: "Divisibility and remainders", par: 4, desc: "The rules for 2 to 13, and remainders by 9 and 11." },
  { ...GYM, id: "qa-cyclicity", name: "Unit digits and cycles", par: 6, desc: "Last digits of big powers, and remainders that repeat." },
  { ...GYM, id: "qa-percent-chains", name: "Percent chains", par: 8, desc: "Two or three percent changes in a row, as one multiplier." },
  { ...GYM, id: "qa-powers-logs", name: "Powers and logs", par: 3, rapid: [1, 2], desc: "Powers of 2, 3, 5 and 7, and the log values worth knowing." },
  { ...GYM, id: "qa-triplets", name: "Pythagorean triplets", par: 4, desc: "Spot a right triangle from its sides." },

  // ── QA: Shortcuts, one per trick (§4.2) ──
  { ...TRICK, id: "qa-trick-opt", name: "Plug in the options", desc: "Work back from the answer choices instead of solving." },
  { ...TRICK, id: "qa-trick-spv", name: "Special values", desc: "Put in an easy number when the answer can't depend on it." },
  { ...TRICK, id: "qa-trick-int", name: "Test a point", desc: "Check one value against each option to rule them out." },
  { ...TRICK, id: "qa-trick-ext", name: "Extremes and bounds", desc: "Push a variable to its limit to see the most or least." },
  { ...TRICK, id: "qa-trick-sym", name: "Symmetry and equality", desc: "When the setup is symmetric, the best case often has everything equal." },
  { ...TRICK, id: "qa-trick-dig", name: "Digit-permutation averages", desc: "Sum all the numbers made from some digits without listing them." },
  { ...TRICK, id: "qa-trick-tsd", name: "Meeting-point square root rule", desc: "Two people meet and finish later: their speeds follow a square root." },
  { ...TRICK, id: "qa-trick-all", name: "Alligation", desc: "Mix two things and get the ratio straight from the averages." },
  { ...TRICK, id: "qa-trick-rep", name: "Repeated replacement", desc: "Take some out, top it up, repeat, as one power." },
  { ...TRICK, id: "qa-trick-inv", name: "Invariants", desc: "Find the quantity that doesn't change and work from it." },
  { ...TRICK, id: "qa-trick-wrk", name: "Work in LCM units", desc: "Give the job a size everyone divides into, and fractions go away." },
  { ...TRICK, id: "qa-trick-mul", name: "Percent multipliers", desc: "Write each change as a multiplier and multiply them through." },
  { ...TRICK, id: "qa-trick-dom", name: "Domain traps", desc: "Check where a square root or a log is allowed before you solve." },
  { ...TRICK, id: "qa-trick-gra", name: "Sketch it", desc: "A rough graph settles many questions about roots and regions." },
  { ...TRICK, id: "qa-trick-cmb", name: "Combine equations", desc: "Add or subtract the equations to get what's asked, not each unknown." },
  { ...TRICK, id: "qa-trick-cyc", name: "Cyclicity and remainders", desc: "Find the repeating cycle and jump straight to the end." },
  { ...TRICK, id: "qa-trick-geo", name: "Geometry shortcuts", desc: "The ratios and results that save drawing everything out." },
  { kind: "bank", group: "Shortcuts", id: "qa-spot-trick", name: "Spot the trick", par: 15, desc: "See a question for 15 seconds and name the trick that cracks it." },

  // ── DILR, in order: each builds on the one before (§5) ──
  { kind: "levelled", group: "DILR", id: "dilr-translate", name: "Translate the clue", par: 10, desc: "Turn a sentence into a rule you can use." },
  { kind: "levelled", group: "DILR", id: "dilr-anchor", name: "Find the anchor", par: 30, desc: "Spot the clue that fixes the most." },
  { kind: "levelled", group: "DILR", id: "dilr-grid", name: "Grid deduction", par: 60, desc: "Grouping, matching and scheduling, the most common CAT set." },
  { kind: "levelled", group: "DILR", id: "dilr-arrange", name: "Arrangements", par: 60, desc: "Rows and circles, facing in or out." },
  { kind: "levelled", group: "DILR", id: "dilr-cases", name: "Test a case", par: 60, desc: "When the clues stall, assume one option and see which clue breaks." },
  { kind: "levelled", group: "DILR", id: "dilr-certainty", name: "Cases and certainty", par: 45, desc: "Must be, could be, cannot be." },
  { kind: "levelled", group: "DILR", id: "dilr-minmax", name: "Min-max reasoning", par: 30, desc: "Find the most and the least a number can be." },
  { kind: "levelled", group: "DILR", id: "dilr-venn", name: "Venn diagrams", par: 30, desc: "Two, three and four sets." },
  { kind: "levelled", group: "DILR", id: "dilr-di-calc", name: "DI quick calc", par: 15, desc: "Fast sums and ratio checks on charts and tables." },
  { kind: "bank", group: "DILR", id: "dilr-set-select", name: "Set selection", par: 120, noLevels: true, desc: "Pick the sets worth your time in a real section." },

  // ── VARC, all bank skills (§6.2) ──
  { kind: "bank", group: "Reading", id: "varc-main-point", name: "Main point of a paragraph", par: 60, desc: "Read 80 to 140 words and pick the line that says what it's for." },
  { kind: "bank", group: "Reading", id: "varc-para-job", name: "What does this paragraph do?", par: 75, desc: "One paragraph of a passage is marked. Say what job it does." },
  { kind: "bank", group: "Reading", id: "varc-filler", name: "Strip the filler", par: 60, desc: "Tap the sentences you could forget once you've read the paragraph." },
  { kind: "bank", group: "Reading", id: "varc-voice", name: "Whose voice is it?", par: 30, desc: "The author's view, a view the author reports, or one the author rejects." },
  { kind: "bank", group: "Reading", id: "varc-connect", name: "How do these two connect?", par: 40, desc: "Two sentences are marked. Does the second back up, limit or contradict the first?" },
  { kind: "bank", group: "Reading", id: "varc-inference", name: "Inference ladder", par: 30, desc: "Stated, can be inferred, can't tell, or contradicted?" },
  { kind: "bank", group: "Reading", id: "varc-trap", name: "Spot the trap", par: 60, desc: "The right answer is marked. Which wrong option was built to catch you?" },
  { kind: "bank", group: "Reading", id: "varc-summary", name: "Pick the best summary", par: 90, desc: "Four summaries of one paragraph. Only one leaves nothing out and adds nothing." },
  { kind: "bank", group: "Jumbles", id: "varc-opener", name: "Jumble: find the opener", par: 45, desc: "Four or five shuffled sentences. Which one starts it?" },
  { kind: "bank", group: "Jumbles", id: "varc-next", name: "Jumble: what comes next?", par: 40, desc: "One sentence and a few others. Which has to come straight after it?" },
  { kind: "bank", group: "Jumbles", id: "varc-jumble", name: "Full jumble", par: 90, desc: "Put four sentences in order, the way CAT asks for it." },
  { kind: "bank", group: "Vocabulary", id: "varc-blank", name: "Predict the blank", par: 30, desc: "Work out what the blank needs before you look at the words." },
  { kind: "bank", group: "Vocabulary", id: "varc-synonyms", name: "Near-synonym duel", par: 25, desc: "Frugal, thrifty, stingy, parsimonious: which fits this sentence?" },
  { kind: "bank", group: "Vocabulary", id: "varc-cloze", name: "Vocab cloze", par: 150, desc: "A paragraph with four blanks, the CAT 2026 way. All four have to be right." },
];

for (const s of SKILLS) s.section = s.id.split("-")[0];
// Levelled skills with hand-written sets (dilr/written, 16 Dec): served from
// the items table by level, with the generator only as a fallback.
const { WRITTEN, writtenPars } = require("./dilr/written");
for (const s of SKILLS) if (WRITTEN.has(s.id)) s.written = true;
const BY_ID = new Map(SKILLS.map((s) => [s.id, s]));

const SECTIONS = [
  { key: "qa", label: "QA", name: "Quantitative Aptitude" },
  { key: "dilr", label: "DILR", name: "Data Interpretation & Logical Reasoning" },
  { key: "varc", label: "VARC", name: "Verbal Ability & Reading Comprehension" },
];

const getSkill = (id) => BY_ID.get(id) || null;
const generatorFor = (id) => GENERATORS[id] || null;

function isRapid(skill, level) {
  if (Array.isArray(skill.rapid)) return skill.rapid.includes(level || 1);
  return !!skill.rapid;
}

// Par in seconds for this skill at this level.
function parFor(skill, level) {
  const gen = generatorFor(skill.id);
  const wp = skill.written ? writtenPars(skill.id) : null;
  if (skill.kind === "levelled" && wp) return wp[(level || 1) - 1];
  if (skill.kind === "levelled" && gen) return gen.pars[(level || 1) - 1];
  return skill.par;
}

// A drill is 5 reps, or a 10-item round for rapid fire (§3.4). A guest gets 4
// reps per skill, or one 10-item round (D6).
const drillSize = (skill, level) => (isRapid(skill, level) ? 10 : 5);
const guestLimit = (skill, level) => (isRapid(skill, level) ? 10 : 4);

// A guest can open the first GUEST_OPEN skills of each section; the rest
// show blurred with "Log in to access them for free" (R0, 15 Dec).
const GUEST_OPEN = 3;
const guestOpenIds = new Set(
  SECTIONS.flatMap((sec) => SKILLS.filter((s) => s.section === sec.key).slice(0, GUEST_OPEN).map((s) => s.id))
);
const guestOpen = (skill) => guestOpenIds.has(skill.id);

module.exports = { SKILLS, SECTIONS, getSkill, generatorFor, isRapid, parFor, drillSize, guestLimit, guestOpen, guestOpenIds, GUEST_OPEN };
