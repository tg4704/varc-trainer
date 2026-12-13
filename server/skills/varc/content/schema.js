// The VARC content (MVP_PLAN.md §6.2, M8): what each skill's written items
// look like, and the checks every item must pass (content.test.js runs them).
//
// One file per skill in this folder, named after the skill, exporting
// { ITEMS, CARD }. CARD is the skill page's write-up:
//   { intro, sections: [{ h, items: [..], ordered? }], note? }
//
// Shapes (every item also has a unique `id`, a `topic` from TOPICS and a
// `difficulty` of easy, medium or hard):
//
// varc-main-point  { para, options: [4], answer, flaws: [4] }
//   para is 80 to 140 words. flaws[answer] is null; every other entry is
//   { kind, why } with kind from MAIN_POINT_FLAWS.
// varc-summary     { para, options: [4], answer, flaws: [4] }
//   para is 100 to 170 words, options are 1 to 3 sentences, flaw kinds from
//   SUMMARY_FLAWS.
// varc-para-job    { title, paras: [4 or 5], jobs: [one per paragraph],
//                    asks: [{ focus, options: [4], answer, why }] }
//   A passage of 4 or 5 paragraphs (220 to 450 words in all). Each ask marks
//   paragraph `focus` and offers 4 jobs; options[answer] is that paragraph's
//   job. Every paragraph is asked about once.
// varc-filler      { sentences: [5 to 8], forget: [..], borderline: [..], why: [one per sentence] }
//   forget: the sentences you could forget once read (examples, asides,
//   data, restatements). borderline: either answer is fine. Never overlap.
// varc-voice       { sentences: [4 to 7], target, answer, why }
//   answer is a key of VOICES: whose view sentences[target] gives.
// varc-connect     { sentences: [3 to 7], a, b, answer, options: [4], why }
//   answer and options are keys of RELATIONS; options include answer.
// varc-inference   { para, statements: [4 × { text, answer, why }] }
//   answer is a key of LADDER. Each item is one paragraph with four
//   statements, and becomes four questions.
// varc-opener      { sentences: [4 or 5, in their right order], why }
// varc-next        { sentences: [4 or 5, in their right order], from, why }
//   asks which sentence must come straight after sentences[from].
// varc-jumble      { sentences: [4, in their right order], why }
// varc-blank       { sentence (one "___"), clue, need: { options: [4], answer },
//                    word: { options: [4], answer }, why }
// varc-synonyms    { words: [4], notes: [4], asks: [2 × { sentence (one "___"), answer, why }] }
//   a cluster of four close words; each ask becomes a question.
// varc-cloze       { para with {1} {2} {3} {4} in order, blanks: [4 × { options: [4], answer, why }] }
//   para is 120 to 170 words.

const TOPICS = ["economics", "humanities", "philosophy", "science", "social", "psychology", "history", "environment", "technology", "arts"];

const MAIN_POINT_FLAWS = ["too narrow", "too broad", "distorted", "misses the turn"];
const SUMMARY_FLAWS = ["adds new information", "too narrow", "distorts", "misses the turn"];

const VOICES = {
  author: "The author's own view",
  reported: "A view the author reports",
  rejected: "A view the author rejects",
  fact: "A plain fact",
};

const RELATIONS = {
  supports: "B supports A",
  contradicts: "B contradicts A",
  restates: "B restates A",
  example: "B is an example of A",
  limits: "B limits A",
  caused: "B is caused by A",
};

const LADDER = {
  stated: "Stated",
  inferred: "Can be inferred",
  cant_tell: "Can't tell",
  contradicted: "Contradicted",
};

const DIFFICULTIES = ["easy", "medium", "hard"];

// How many each skill needs (§6.2). Inference and synonyms count questions,
// not items: 4 per inference item, 2 per synonym cluster.
const COUNTS = {
  "varc-main-point": 40,
  "varc-summary": 30,
  "varc-para-job": 12, // passages; about 55 questions
  "varc-filler": 40,
  "varc-voice": 50,
  "varc-connect": 40,
  "varc-inference": 15, // × 4 = 60 questions
  "varc-opener": 40,
  "varc-next": 40,
  "varc-jumble": 40,
  "varc-blank": 40,
  "varc-synonyms": 60, // × 2 = 120 questions
  "varc-cloze": 20,
};

const words = (t) => t.trim().split(/\s+/).length;
const isStr = (x, min = 1) => typeof x === "string" && x.trim().length >= min;
const isIdx = (i, n) => Number.isInteger(i) && i >= 0 && i < n;
const strs = (a, n) => Array.isArray(a) && a.length === n && a.every((x) => isStr(x));
const blanks = (t) => (t.match(/___/g) || []).length;

function problems(skill, it) {
  const out = [];
  const bad = (m) => out.push(`${skill} ${it && it.id}: ${m}`);
  if (!it || !isStr(it.id)) return [`${skill}: an item has no id`];
  if (!TOPICS.includes(it.topic)) bad(`topic must be one of ${TOPICS.join(", ")}`);
  if (!DIFFICULTIES.includes(it.difficulty)) bad("difficulty must be easy, medium or hard");

  const mcq = (n, flawKinds) => {
    if (!strs(it.options, n)) bad(`needs ${n} options`);
    if (!isIdx(it.answer, n)) bad("answer must index an option");
    else if (new Set(it.options).size !== n) bad("options repeat");
    if (flawKinds) {
      if (!Array.isArray(it.flaws) || it.flaws.length !== n) bad("needs a flaw per option");
      else
        it.flaws.forEach((f, i) => {
          if (i === it.answer) {
            if (f !== null) bad("the right option's flaw must be null");
          } else if (!f || !flawKinds.includes(f.kind) || !isStr(f.why, 15)) bad(`option ${i + 1} needs a flaw kind and why`);
        });
    }
  };
  const sentences = (lo, hi) => {
    if (!Array.isArray(it.sentences) || it.sentences.length < lo || it.sentences.length > hi || !it.sentences.every((s) => isStr(s, 10))) bad(`needs ${lo} to ${hi} sentences`);
    return Array.isArray(it.sentences) ? it.sentences.length : 0;
  };

  switch (skill) {
    case "varc-main-point": {
      if (!isStr(it.para) || words(it.para) < 80 || words(it.para) > 140) bad(`para must be 80 to 140 words (is ${isStr(it.para) ? words(it.para) : 0})`);
      mcq(4, MAIN_POINT_FLAWS);
      break;
    }
    case "varc-summary": {
      if (!isStr(it.para) || words(it.para) < 100 || words(it.para) > 170) bad(`para must be 100 to 170 words (is ${isStr(it.para) ? words(it.para) : 0})`);
      mcq(4, SUMMARY_FLAWS);
      break;
    }
    case "varc-para-job": {
      if (!isStr(it.title)) bad("needs a title");
      const n = Array.isArray(it.paras) ? it.paras.length : 0;
      if (n < 4 || n > 5 || !it.paras.every((p) => isStr(p, 40))) bad("needs 4 or 5 paragraphs");
      else {
        const total = it.paras.reduce((a, p) => a + words(p), 0);
        if (total < 220 || total > 450) bad(`passage must be 220 to 450 words (is ${total})`);
      }
      if (!strs(it.jobs, n)) bad("needs a job per paragraph");
      if (!Array.isArray(it.asks) || it.asks.length !== n) bad("needs one ask per paragraph");
      else {
        const seen = new Set();
        it.asks.forEach((a, k) => {
          if (!isIdx(a.focus, n)) bad(`ask ${k + 1}: focus must index a paragraph`);
          seen.add(a.focus);
          if (!strs(a.options, 4) || new Set(a.options).size !== 4) bad(`ask ${k + 1}: needs 4 different options`);
          if (!isIdx(a.answer, 4)) bad(`ask ${k + 1}: answer must index an option`);
          else if (it.jobs && a.options[a.answer] !== it.jobs[a.focus]) bad(`ask ${k + 1}: the answer must be that paragraph's job, word for word`);
          if (!isStr(a.why, 20)) bad(`ask ${k + 1}: needs a why`);
        });
        if (seen.size !== n) bad("every paragraph must be asked about once");
      }
      break;
    }
    case "varc-filler": {
      const n = sentences(5, 8);
      const f = it.forget, b = it.borderline;
      if (!Array.isArray(f) || !f.every((i) => isIdx(i, n)) || f.length < 1) bad("forget must list at least one sentence");
      if (!Array.isArray(b) || !b.every((i) => isIdx(i, n))) bad("borderline must be a list of sentence indexes (can be empty)");
      if (Array.isArray(f) && Array.isArray(b)) {
        if (f.some((i) => b.includes(i))) bad("forget and borderline overlap");
        if (n - f.length - b.length < 2) bad("keep at least 2 sentences");
        if (new Set(f).size !== f.length) bad("forget repeats");
      }
      if (!Array.isArray(it.why) || it.why.length !== n || !it.why.every((w) => isStr(w, 8))) bad("needs a why for every sentence");
      break;
    }
    case "varc-voice": {
      const n = sentences(4, 7);
      if (!isIdx(it.target, n)) bad("target must index a sentence");
      if (!VOICES[it.answer]) bad(`answer must be one of ${Object.keys(VOICES).join(", ")}`);
      if (!isStr(it.why, 20)) bad("needs a why");
      break;
    }
    case "varc-connect": {
      const n = sentences(3, 7);
      if (!isIdx(it.a, n) || !isIdx(it.b, n) || it.a === it.b) bad("a and b must be two different sentences");
      if (!RELATIONS[it.answer]) bad(`answer must be one of ${Object.keys(RELATIONS).join(", ")}`);
      if (!Array.isArray(it.options) || it.options.length !== 4 || !it.options.every((o) => RELATIONS[o]) || new Set(it.options).size !== 4 || !it.options.includes(it.answer)) bad("options must be 4 different relations including the answer");
      if (!isStr(it.why, 20)) bad("needs a why");
      break;
    }
    case "varc-inference": {
      if (!isStr(it.para) || words(it.para) < 70 || words(it.para) > 150) bad("para must be 70 to 150 words");
      if (!Array.isArray(it.statements) || it.statements.length !== 4) bad("needs 4 statements");
      else {
        it.statements.forEach((s, k) => {
          if (!s || !isStr(s.text, 15) || !LADDER[s.answer] || !isStr(s.why, 20)) bad(`statement ${k + 1} needs text, an answer from LADDER and a why`);
        });
        if (new Set(it.statements.map((s) => s && s.answer)).size < 3) bad("the four statements should use at least 3 different answers");
      }
      break;
    }
    case "varc-opener":
    case "varc-next": {
      sentences(4, 5);
      if (skill === "varc-next" && (!Number.isInteger(it.from) || it.from < 0 || it.from > (it.sentences || []).length - 2)) bad("from must be a sentence that has one after it");
      if (!isStr(it.why, 20)) bad("needs a why");
      break;
    }
    case "varc-jumble": {
      sentences(4, 4);
      if (!isStr(it.why, 20)) bad("needs a why");
      break;
    }
    case "varc-blank": {
      if (!isStr(it.sentence) || blanks(it.sentence) !== 1) bad('sentence must have exactly one "___"');
      if (!isStr(it.clue)) bad("needs the clue word or words");
      for (const step of ["need", "word"]) {
        const s = it[step];
        if (!s || !strs(s.options, 4) || new Set(s.options).size !== 4 || !isIdx(s.answer, 4)) bad(`${step} needs 4 different options and an answer`);
      }
      if (!isStr(it.why, 20)) bad("needs a why");
      break;
    }
    case "varc-synonyms": {
      if (!strs(it.words, 4) || new Set(it.words).size !== 4) bad("needs 4 different words");
      if (!strs(it.notes, 4)) bad("needs a note per word");
      if (!Array.isArray(it.asks) || it.asks.length !== 2) bad("needs 2 asks");
      else
        it.asks.forEach((a, k) => {
          if (!a || !isStr(a.sentence) || blanks(a.sentence) !== 1) bad(`ask ${k + 1}: sentence must have exactly one "___"`);
          if (!a || !isIdx(a.answer, 4)) bad(`ask ${k + 1}: answer must index a word`);
          if (!a || !isStr(a.why, 20)) bad(`ask ${k + 1}: needs a why`);
        });
      if (Array.isArray(it.asks) && it.asks.length === 2 && it.asks[0].answer === it.asks[1].answer) bad("the two asks should have different answers");
      break;
    }
    case "varc-cloze": {
      if (!isStr(it.para) || words(it.para) < 120 || words(it.para) > 170) bad("para must be 120 to 170 words");
      else if (!/\{1\}[\s\S]*\{2\}[\s\S]*\{3\}[\s\S]*\{4\}/.test(it.para) || (it.para.match(/\{\d\}/g) || []).length !== 4) bad("para needs {1} {2} {3} {4} once each, in order");
      if (!Array.isArray(it.blanks) || it.blanks.length !== 4) bad("needs 4 blanks");
      else
        it.blanks.forEach((b, k) => {
          if (!b || !strs(b.options, 4) || new Set(b.options).size !== 4 || !isIdx(b.answer, 4) || !isStr(b.why, 15)) bad(`blank ${k + 1} needs 4 different options, an answer and a why`);
        });
      break;
    }
    default:
      bad("unknown skill");
  }
  return out;
}

// What a skill's file has to export, and its write-up.
function cardProblems(skill, card) {
  const out = [];
  if (!card || !isStr(card.intro, 40)) out.push(`${skill}: CARD needs an intro`);
  if (!card || !Array.isArray(card.sections) || card.sections.length < 2) out.push(`${skill}: CARD needs at least 2 sections`);
  else card.sections.forEach((s, i) => {
    if (!isStr(s.h) || !Array.isArray(s.items) || s.items.length < 2 || !s.items.every((x) => isStr(x, 10))) out.push(`${skill}: CARD section ${i + 1} needs a heading and at least 2 items`);
  });
  return out;
}

module.exports = { TOPICS, MAIN_POINT_FLAWS, SUMMARY_FLAWS, VOICES, RELATIONS, LADDER, COUNTS, problems, cardProblems, words };
