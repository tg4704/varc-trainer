// VARC bank items (MVP_PLAN.md §6.2, M8).
//
// Twelve skills come from the written content in ./content (one file per
// skill, shapes in content/schema.js). Their items are built here and seeded
// into `items` on startup like the QA Shortcuts (bank.js), under seed keys
// starting "varc:". Options are shuffled from a seed made of the item's id,
// so a restart gives the same order and the right answer isn't always in the
// same place.
//
// Spot the trap is built from the Drills bank in the `questions` table (the
// 210 standalone questions with a trap option), so it follows whatever that
// table holds: trapItems(db) is run by bank.js after the questions are in.
//
// Figures used here (drawn by client/src/screens/drill/figures.jsx):
//   passage   { kind, title?, paras: [[part]], focus? }  part is a string,
//             { t, mark } (mark: "hl", "u", "A" or "B"), or { blank: n }
//   numbered  { kind, items: [..] }                      sentences to order
//   rcq       { kind, para, question, options, marked } an RC question
//             with its right answer marked
const fs = require("fs");
const path = require("path");
const { makeRng } = require("../../lib/rng");
const { trapMeaning } = require("../../lib/trapMeanings");
const { problems, VOICES, RELATIONS, LADDER } = require("./content/schema");

const DIR = path.join(__dirname, "content");
const CONTENT_SKILLS = [
  "varc-main-point", "varc-para-job", "varc-filler", "varc-voice", "varc-connect", "varc-inference",
  "varc-summary", "varc-opener", "varc-next", "varc-jumble", "varc-blank", "varc-synonyms", "varc-cloze",
];

function hash(str) {
  let h = 2166136261;
  for (const ch of str) h = Math.imul(h ^ ch.codePointAt(0), 16777619);
  return h >>> 0;
}
const rngFor = (key) => makeRng(hash(key));

// Shuffles options and keeps track of where the right one went.
function shuffled(options, answer, key) {
  const order = rngFor(key).shuffle(options.map((_, i) => i));
  return { options: order.map((i) => options[i]), answer: order.indexOf(answer), order };
}

const n1 = (i) => i + 1;
const list = (xs) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);
const stop = (t) => (/[.?!]$/.test(t.trim()) ? t.trim() : `${t.trim()}.`);
const lowerFirst = (t) => t[0].toLowerCase() + t.slice(1);
const para = (text) => ({ kind: "passage", paras: [[text]] });

// One paragraph of sentences, with some of them marked.
function marked(sentences, marks) {
  const parts = [];
  sentences.forEach((s, i) => {
    if (i) parts.push(" ");
    parts.push(marks[i] ? { t: s, mark: marks[i] } : s);
  });
  return { kind: "passage", paras: [parts] };
}

const item = (skill, key, difficulty, format, payload, answer, explanation) => ({
  skill_id: skill,
  difficulty,
  format,
  payload,
  answer,
  explanation,
  source: "authored",
  pyq_ref: null,
  seed_key: `varc:${skill}:${key}`,
});

const SUMMARY_FLAW = {
  "adds new information": "adds something the paragraph doesn't say",
  "too narrow": "is too narrow",
  distorts: "twists the paragraph",
  "misses the turn": "misses the turn",
};

// ── One builder per skill ─────────────────────────────────────────────────
const BUILD = {
  "varc-main-point": (it) => {
    const s = shuffled(it.options, it.answer, it.id);
    const wrong = s.order.map((orig, k) => (orig === it.answer ? null : `Option ${n1(k)} is ${it.flaws[orig].kind}: ${lowerFirst(stop(it.flaws[orig].why))}`)).filter(Boolean);
    return [item("varc-main-point", it.id, it.difficulty, "mcq",
      { text: "Which line best gives the main point of the paragraph?", options: s.options, figure: para(it.para) },
      { index: s.answer },
      ["The main point: ", { hl: it.options[it.answer] }, ` ${wrong.join(" ")}`])];
  },

  "varc-summary": (it) => {
    const s = shuffled(it.options, it.answer, it.id);
    const wrong = s.order.map((orig, k) => (orig === it.answer ? null : `Option ${n1(k)} ${SUMMARY_FLAW[it.flaws[orig].kind]}: ${lowerFirst(stop(it.flaws[orig].why))}`)).filter(Boolean);
    return [item("varc-summary", it.id, it.difficulty, "mcq",
      { text: "Which is the best summary of the paragraph?", options: s.options, figure: para(it.para) },
      { index: s.answer },
      ["The best summary is ", { hl: `option ${n1(s.answer)}` }, `. ${wrong.join(" ")}`])];
  },

  "varc-para-job": (it) =>
    it.asks.map((a, k) => {
      const s = shuffled(a.options, a.answer, `${it.id}:${k}`);
      return item("varc-para-job", `${it.id}:${a.focus}`, it.difficulty, "mcq",
        { text: "What does the marked paragraph do in the passage?", options: s.options, figure: { kind: "passage", title: it.title, paras: it.paras.map((p) => [p]), focus: a.focus } },
        { index: s.answer },
        ["Its job: ", { hl: it.jobs[a.focus].replace(/\.$/, "") }, `. ${stop(a.why)}`]);
    }),

  "varc-filler": (it) => {
    const forget = [...it.forget].sort((a, b) => a - b);
    const lines = it.why.map((w, i) => `(${n1(i)}) ${stop(w)}`);
    const either = it.borderline.length ? ` Sentence ${list(it.borderline.map(n1))} could go either way.` : "";
    return [item("varc-filler", it.id, it.difficulty, "tap",
      { text: "Tap the sentences you could forget once you've read the paragraph.", sentences: it.sentences },
      { indices: forget, either: [...it.borderline].sort((a, b) => a - b), n: it.sentences.length },
      ["You could forget ", { hl: forget.length === 1 ? `sentence ${n1(forget[0])}` : `sentences ${list(forget.map(n1))}` }, `.${either} ${lines.join(" ")}`])];
  },

  "varc-voice": (it) => {
    const keys = Object.keys(VOICES);
    return [item("varc-voice", it.id, it.difficulty, "mcq",
      { text: "Whose view is the underlined sentence?", options: keys.map((k) => VOICES[k]), figure: marked(it.sentences, { [it.target]: "u" }) },
      { index: keys.indexOf(it.answer) },
      ["It's ", { hl: lowerFirst(VOICES[it.answer]) }, `. ${stop(it.why)}`])];
  },

  "varc-connect": (it) => {
    const s = shuffled(it.options, it.options.indexOf(it.answer), it.id);
    return [item("varc-connect", it.id, it.difficulty, "mcq",
      { text: "How does sentence B relate to sentence A?", options: s.options.map((k) => RELATIONS[k]), figure: marked(it.sentences, { [it.a]: "A", [it.b]: "B" }) },
      { index: s.answer },
      [{ hl: RELATIONS[it.answer] }, `. ${stop(it.why)}`])];
  },

  "varc-inference": (it) => {
    const keys = Object.keys(LADDER);
    return it.statements.map((st, k) =>
      item("varc-inference", `${it.id}:${k}`, it.difficulty, "mcq",
        { lead: "Rate this statement against the paragraph.", text: st.text, options: keys.map((x) => LADDER[x]), figure: para(it.para) },
        { index: keys.indexOf(st.answer) },
        [{ hl: LADDER[st.answer] }, `. ${stop(st.why)}`]));
  },

  "varc-opener": (it) => {
    const s = shuffled(it.sentences, 0, it.id);
    return [item("varc-opener", it.id, it.difficulty, "mcq",
      { text: "Which sentence opens the paragraph?", options: s.options },
      { index: s.answer },
      ["It opens with ", { hl: `option ${n1(s.answer)}` }, `. ${stop(it.why)}`])];
  },

  "varc-next": (it) => {
    const others = it.sentences.filter((_, i) => i !== it.from);
    const right = others.indexOf(it.sentences[it.from + 1]);
    const s = shuffled(others, right, it.id);
    return [item("varc-next", it.id, it.difficulty, "mcq",
      { text: "Which sentence has to come straight after this one?", options: s.options, figure: marked([it.sentences[it.from]], { 0: "hl" }) },
      { index: s.answer },
      ["Next comes ", { hl: `option ${n1(s.answer)}` }, `. ${stop(it.why)}`])];
  },

  "varc-jumble": (it) => {
    // never show them already in order
    let order = rngFor(it.id).shuffle([0, 1, 2, 3]);
    if (order.every((x, i) => x === i)) order = [1, 0, 3, 2];
    const shown = order.map((i) => it.sentences[i]);
    const answer = it.sentences.map((_, i) => order.indexOf(i) + 1).join("");
    return [item("varc-jumble", it.id, it.difficulty, "sequence",
      { text: "Type the order the sentences should go in, like 2413.", items: shown, figure: { kind: "numbered", items: shown } },
      { order: answer },
      ["The order is ", { hl: answer }, `. ${stop(it.why)}`])];
  },

  "varc-blank": (it) => {
    const need = shuffled(it.need.options, it.need.answer, `${it.id}:need`);
    const word = shuffled(it.word.options, it.word.answer, `${it.id}:word`);
    return [item("varc-blank", it.id, it.difficulty, "multi",
      {
        text: it.sentence,
        sequential: true,
        questions: [
          { text: "First, what does the blank need?", options: need.options },
          { text: "Now, which word fits?", options: word.options },
        ],
      },
      { indices: [need.answer, word.answer] },
      ["It's ", { hl: it.word.options[it.word.answer] }, `. The clue: ${it.clue.replace(/;\s*/g, ", ").replace(/\.$/, "")}. ${stop(it.why)}`])];
  },

  "varc-synonyms": (it) =>
    it.asks.map((a, k) => {
      const s = shuffled(it.words, a.answer, `${it.id}:${k}`);
      const notes = it.words.map((w, i) => `${w[0].toUpperCase()}${w.slice(1)}: ${lowerFirst(stop(it.notes[i]))}`);
      return item("varc-synonyms", `${it.id}:${k}`, it.difficulty, "mcq",
        { text: a.sentence, options: s.options },
        { index: s.answer },
        [{ hl: it.words[a.answer] }, ` fits best. ${stop(a.why)} ${notes.join(" ")}`]);
    }),

  "varc-cloze": (it) => {
    const parts = [];
    const re = /\{(\d)\}/g;
    let last = 0;
    let m;
    while ((m = re.exec(it.para))) {
      if (m.index > last) parts.push(it.para.slice(last, m.index));
      parts.push({ blank: Number(m[1]) });
      last = m.index + m[0].length;
    }
    if (last < it.para.length) parts.push(it.para.slice(last));
    const bl = it.blanks.map((b, k) => shuffled(b.options, b.answer, `${it.id}:${k}`));
    const words = it.blanks.map((b) => b.options[b.answer]);
    return [item("varc-cloze", it.id, it.difficulty, "multi",
      {
        text: "Pick the word for each blank. All four have to be right.",
        questions: bl.map((b, k) => ({ text: `Blank ${n1(k)}`, options: b.options })),
        figure: { kind: "passage", paras: [parts] },
      },
      { indices: bl.map((b) => b.answer) },
      ["The words are ", { hl: list(words) }, `. ${it.blanks.map((b, k) => `Blank ${n1(k)}: ${lowerFirst(stop(b.why))}`).join(" ")}`])];
  },
};

// ── Loading the content ──────────────────────────────────────────────────
// A missing file means the skill isn't written yet; an item that fails its
// checks is left out with a warning, so one bad item never stops a start-up.
function loadSkill(skill) {
  const file = path.join(DIR, `${skill}.js`);
  if (!fs.existsSync(file)) return null;
  let mod;
  try {
    mod = require(file);
  } catch (e) {
    console.warn(`[varc] can't load ${skill}: ${e.message}`);
    return null;
  }
  const good = [];
  for (const it of mod.ITEMS || []) {
    const errs = problems(skill, it);
    if (errs.length) console.warn(`[varc] skipping ${skill} ${it && it.id}: ${errs[0]}`);
    else good.push(it);
  }
  return { items: good, card: mod.CARD || null };
}

let cache = null;
function content() {
  if (!cache) {
    cache = {};
    for (const skill of CONTENT_SKILLS) {
      const c = loadSkill(skill);
      if (c) cache[skill] = c;
    }
  }
  return cache;
}

function varcItems() {
  const out = [];
  for (const [skill, c] of Object.entries(content())) for (const it of c.items) out.push(...BUILD[skill](it));
  return out;
}

// ── Spot the trap, from the Drills bank ──────────────────────────────────
const TRAP_LABEL = {
  too_extreme: "Too extreme",
  out_of_scope: "Out of scope",
  real_but_unstated: "True, but not stated",
  partially_correct: "Only partly right",
  too_broad: "Too broad",
  distortion: "Twists what the text says",
  wrong_question: "Answers a different question",
  wrong_location: "From the wrong part of the text",
  mislabelled: "Right idea, wrong label",
  wordplay: "Plays on a word",
  tone_mismatch: "Wrong tone",
};
const COMMON = ["too_extreme", "out_of_scope", "real_but_unstated", "partially_correct", "too_broad", "distortion"];
const LEVEL = { easy: "easy", medium: "medium", tough: "hard", hard: "hard" };

function trapItem(q) {
  const options = typeof q.options_json === "string" ? JSON.parse(q.options_json) : q.options_json;
  if (!Array.isArray(options) || options.length < 3 || !TRAP_LABEL[q.trap_type]) return null;
  if (q.trap_index === q.correct_index || !options[q.trap_index] || !options[q.correct_index]) return null;
  const wrong = options.map((_, i) => i).filter((i) => i !== q.correct_index);
  const kinds = [q.trap_type, ...rngFor(`${q.id}:k`).shuffle(COMMON.filter((k) => k !== q.trap_type)).slice(0, 3)];
  const kind = shuffled(kinds, 0, `${q.id}:kind`);
  return {
    skill_id: "varc-trap",
    difficulty: LEVEL[q.difficulty] || "medium",
    format: "multi",
    payload: {
      text: "The right answer is marked. Find the trap.",
      sequential: true,
      figure: { kind: "rcq", para: q.paragraph, question: q.question, options: options.map((o) => o.text), marked: q.correct_index },
      questions: [
        { text: "Which wrong option was built to catch you?", options: wrong.map((i) => `Option ${n1(i)}`) },
        { text: "What kind of trap is it?", options: kind.options.map((k) => TRAP_LABEL[k]) },
      ],
    },
    answer: { indices: [wrong.indexOf(q.trap_index), kind.answer] },
    explanation: [`The trap is option ${n1(q.trap_index)}: `, { hl: TRAP_LABEL[q.trap_type].toLowerCase() }, `. It ${trapMeaning(q.trap_type)}.`],
    source: "authored",
    pyq_ref: null,
    seed_key: `trap:${q.id}`,
  };
}

async function trapItems(db) {
  const rows = await db.all(
    `SELECT id, paragraph, question, options_json, correct_index, trap_index, trap_type, difficulty
     FROM questions WHERE passage_id IS NULL AND is_active = 1 AND trap_index IS NOT NULL AND trap_type IS NOT NULL ORDER BY id`
  );
  return rows.map(trapItem).filter(Boolean);
}

// ── Skill page write-ups ─────────────────────────────────────────────────
const TRAP_CARD = {
  intro:
    "Every CAT RC question has one right answer and three wrong ones, and usually one of the wrong ones is built to look right. Once you know the usual ways a trap is built, you see it coming and stop picking it.",
  sections: [
    {
      h: "The usual traps",
      items: [
        "Too extreme: the text says \"often\" and the option says \"always\".",
        "Out of scope: the option brings in an idea the text never touches.",
        "True, but not stated: you'd agree with it, but the text doesn't say it.",
        "Only partly right: half the option matches, the other half doesn't.",
        "Twists what the text says: a cause and effect flipped, or a claim made stronger or weaker.",
      ],
    },
    {
      h: "How to do it",
      ordered: true,
      items: [
        "Read the right answer first and see exactly why it's right.",
        "For each wrong option, find the word or phrase that breaks it.",
        "The trap is the one that breaks most quietly: one word too strong, or true in the world but not in the text.",
        "Name the kind of trap. Naming it is what makes you spot it next time.",
      ],
    },
  ],
  note: "The questions are Graspr's own RC questions, with the right answer marked for you.",
};

const toCard = (c) => ({ kind: "guide", intro: c.intro, sections: c.sections, note: c.note });

function varcCard(skillId) {
  if (skillId === "varc-trap") return toCard(TRAP_CARD);
  const c = content()[skillId];
  return c && c.card ? toCard(c.card) : null;
}
const hasVarcCard = (skillId) => skillId === "varc-trap" || !!(content()[skillId] && content()[skillId].card);

module.exports = { varcItems, trapItems, trapItem, varcCard, hasVarcCard, BUILD, CONTENT_SKILLS, TRAP_LABEL };
