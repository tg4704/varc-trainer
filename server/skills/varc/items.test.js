// The VARC item builder (M8): each skill's written content becomes bank items
// whose stored answer checks as right, whose prompt gives nothing away, and
// whose working has exactly one highlight. Uses small sample items so it
// runs whatever state the content files are in.
const test = require("node:test");
const assert = require("node:assert/strict");
const { BUILD, trapItem, CONTENT_SKILLS, TRAP_LABEL, varcCard } = require("./items");
const { check, answerText } = require("../formats");
const { problems } = require("./content/schema");

const P = "Economists once assumed that people weigh costs and benefits before every purchase. Field studies tell a different story. Shoppers lean on habit, on defaults and on whatever is placed at eye level. A store that moves the same jam to a higher shelf sells less of it, though nothing about the jam has changed. The model of the careful calculator survives in textbooks because it is easy to work with, not because it describes what people do. Its critics have known this for decades.";
const LONG = `${P} ${P.slice(0, 200)}`;

const SAMPLES = {
  "varc-main-point": { id: "mp99", topic: "economics", difficulty: "easy", para: P, options: ["Shoppers act out of habit more than the textbook model allows.", "Stores should place their best products at eye level.", "Economists have never studied real shoppers.", "Jam sells better on lower shelves."], answer: 0, flaws: [null, { kind: "distorted", why: "The paragraph gives no advice to stores." }, { kind: "distorted", why: "It says field studies exist, so they have been studied." }, { kind: "too narrow", why: "The jam is one example of the main claim." }] },
  "varc-summary": { id: "su99", topic: "economics", difficulty: "medium", para: LONG, options: ["Real shoppers rely on habit and placement, so the careful-calculator model survives for convenience rather than accuracy.", "Shoppers buy more jam from low shelves.", "Economists now agree that people never calculate costs.", "The careful-calculator model is accurate but hard to teach."], answer: 0, flaws: [null, { kind: "too narrow", why: "Only the jam example is kept." }, { kind: "distorts", why: "Never is stronger than anything the paragraph says." }, { kind: "misses the turn", why: "The paragraph says the model is easy to use, not accurate." }] },
  "varc-para-job": { id: "pj99", topic: "economics", difficulty: "medium", title: "Shelves and choices", paras: [P, P.replace("Economists", "Planners"), P.replace("Economists", "Teachers"), P.replace("Economists", "Writers")], jobs: ["Sets out the claim", "Gives an example", "Raises an objection", "Draws the conclusion"], asks: [0, 1, 2, 3].map((f) => ({ focus: f, options: ["Sets out the claim", "Gives an example", "Raises an objection", "Draws the conclusion"], answer: f, why: "The paragraph does exactly this in its opening lines." })) },
  "varc-filler": { id: "fi99", topic: "economics", difficulty: "easy", sentences: P.match(/[^.]+\./g).map((s) => s.trim()).slice(0, 5), forget: [3], borderline: [2], why: ["The old view", "The turn", "What shoppers do", "An example of sentence 3", "The conclusion"] },
  "varc-voice": { id: "vo99", topic: "economics", difficulty: "easy", sentences: P.match(/[^.]+\./g).map((s) => s.trim()), target: 0, answer: "rejected", why: "The author goes on to say field studies tell a different story." },
  "varc-connect": { id: "co99", topic: "economics", difficulty: "easy", sentences: P.match(/[^.]+\./g).map((s) => s.trim()), a: 2, b: 3, answer: "example", options: ["supports", "example", "limits", "restates"], why: "The jam on a higher shelf is one case of placement shaping what people buy." },
  "varc-inference": { id: "in99", topic: "economics", difficulty: "hard", para: P, statements: [{ text: "Shelf height can change how much of a product sells.", answer: "stated", why: "The jam example says so directly." }, { text: "Textbooks keep the old model partly because it is convenient.", answer: "inferred", why: "Easy to work with is a kind of convenience." }, { text: "Most shoppers never compare prices.", answer: "cant_tell", why: "The paragraph never says how many compare prices." }, { text: "The careful-calculator model describes real shoppers well.", answer: "contradicted", why: "The last sentence says it does not." }] },
  "varc-opener": { id: "op99", topic: "economics", difficulty: "easy", sentences: P.match(/[^.]+\./g).map((s) => s.trim()).slice(0, 4), why: "Only the first sentence needs nothing before it." },
  "varc-next": { id: "nx99", topic: "economics", difficulty: "easy", sentences: P.match(/[^.]+\./g).map((s) => s.trim()).slice(0, 5), from: 1, why: "A different story needs to be told straight after it is promised." },
  "varc-jumble": { id: "ju99", topic: "economics", difficulty: "medium", sentences: P.match(/[^.]+\./g).map((s) => s.trim()).slice(0, 4), why: "The view, the turn, the evidence, then the example." },
  "varc-blank": { id: "bl99", topic: "economics", difficulty: "easy", sentence: "Far from being careless, the shoppers were remarkably ___ with their money.", clue: "far from", need: { options: ["A word opposite to careless", "A word meaning careless", "A neutral word for an amount", "A word about time"], answer: 0 }, word: { options: ["prudent", "reckless", "numerous", "late"], answer: 0 }, why: "Far from flips careless, so the blank needs its opposite." },
  "varc-synonyms": { id: "sy99", topic: "economics", difficulty: "medium", words: ["frugal", "stingy", "thrifty", "parsimonious"], notes: ["Careful with money, in a good way.", "Unwilling to give, in a bad way.", "Good at saving.", "Extremely unwilling to spend, formal."], asks: [{ sentence: "Her ___ habits let her save for a house on a small salary.", answer: 0, why: "The sentence praises her, so a positive word fits." }, { sentence: "He was too ___ to tip the waiter even a rupee.", answer: 1, why: "Refusing a small tip is meant badly." }] },
  "varc-cloze": { id: "cl99", topic: "economics", difficulty: "hard", para: `${P} The model is {1} because it is easy to {2}, and its users are {3} to give it up, even when the data {4} against it. Teachers say a simple model is a fair place to start, and students rarely get far enough to meet its limits.`, blanks: [0, 1, 2, 3].map((k) => ({ options: [`right${k}`, `wrong${k}a`, `wrong${k}b`, `wrong${k}c`], answer: 0, why: "Only this word fits the grammar and the sense." })) },
};

// What a user would send to give the stored answer.
function responseFor(it) {
  switch (it.format) {
    case "mcq":
      return { index: it.answer.index };
    case "multi":
    case "pick":
    case "tap":
      return { indices: it.answer.indices };
    case "sequence":
      return { value: it.answer.order };
    default:
      throw new Error(it.format);
  }
}

const hls = (exp) => exp.filter((x) => x && typeof x === "object" && "hl" in x).length;

test("the sample items are valid content", () => {
  for (const [skill, it] of Object.entries(SAMPLES)) assert.deepEqual(problems(skill, it), [], skill);
  assert.deepEqual(Object.keys(SAMPLES).sort(), [...CONTENT_SKILLS].sort());
});

for (const [skill, it] of Object.entries(SAMPLES)) {
  test(`${skill}: built items check as right, with one highlight in the working`, () => {
    const built = BUILD[skill](it);
    assert.ok(built.length >= 1);
    for (const b of built) {
      assert.equal(b.skill_id, skill);
      assert.match(b.seed_key, new RegExp(`^varc:${skill}:${it.id}`));
      const r = check(b.format, b.answer, responseFor(b));
      assert.equal(r.error, undefined, JSON.stringify(r));
      assert.equal(r.ok, true);
      assert.equal(hls(b.explanation), 1, JSON.stringify(b.explanation));
      assert.ok(answerText(b.format, b.payload, b.answer));
      // building twice gives the same thing (options don't reshuffle on restart)
    }
    assert.deepEqual(BUILD[skill](it), built);
    assert.equal(new Set(built.map((b) => b.seed_key)).size, built.length);
  });
}

test("prompts give nothing away", () => {
  for (const [skill, it] of Object.entries(SAMPLES)) {
    for (const b of BUILD[skill](it)) {
      const text = JSON.stringify(b.payload);
      for (const key of ["forget", "borderline", "why", "flaws", "answer", "jobs", "need", "word"]) assert.ok(!text.includes(`"${key}":`), `${skill} leaks ${key}`);
    }
  }
});

test("main point and summary: the right option moves, and the working names each wrong one", () => {
  const b = BUILD["varc-main-point"](SAMPLES["varc-main-point"])[0];
  assert.equal(b.payload.options[b.answer.index], SAMPLES["varc-main-point"].options[0]);
  const text = b.explanation.map((x) => (typeof x === "string" ? x : x.hl)).join("");
  assert.equal((text.match(/Option \d is/g) || []).length, 3);
  assert.ok(!/Option \d is null/.test(text));
});

test("filler: the stored answer is the sentences to forget, with the borderline one free", () => {
  const b = BUILD["varc-filler"](SAMPLES["varc-filler"])[0];
  assert.deepEqual(b.answer, { indices: [3], either: [2], n: 5 });
  assert.equal(check("tap", b.answer, { indices: [2, 3] }).ok, true);
  assert.equal(check("tap", b.answer, { indices: [] }).ok, false);
});

test("next: the right option is the sentence that follows", () => {
  const it = SAMPLES["varc-next"];
  const b = BUILD["varc-next"](it)[0];
  assert.equal(b.payload.options[b.answer.index], it.sentences[it.from + 1]);
  assert.equal(b.payload.options.length, it.sentences.length - 1);
  assert.ok(!b.payload.options.includes(it.sentences[it.from]));
});

test("jumble: shown out of order, and the typed answer puts them back", () => {
  const it = SAMPLES["varc-jumble"];
  const b = BUILD["varc-jumble"](it)[0];
  assert.notDeepEqual(b.payload.items, it.sentences);
  const back = [...b.answer.order].map((d) => b.payload.items[Number(d) - 1]);
  assert.deepEqual(back, it.sentences);
});

test("blank, synonyms and cloze map their answers to the shuffled options", () => {
  const bl = BUILD["varc-blank"](SAMPLES["varc-blank"])[0];
  assert.equal(bl.payload.sequential, true);
  assert.equal(bl.payload.questions[1].options[bl.answer.indices[1]], "prudent");
  const sy = BUILD["varc-synonyms"](SAMPLES["varc-synonyms"]);
  assert.equal(sy.length, 2);
  assert.equal(sy[1].payload.options[sy[1].answer.index], "stingy");
  const cl = BUILD["varc-cloze"](SAMPLES["varc-cloze"])[0];
  cl.answer.indices.forEach((a, k) => assert.equal(cl.payload.questions[k].options[a], `right${k}`));
  const blanks = cl.payload.figure.paras[0].filter((x) => x && x.blank != null).map((x) => x.blank);
  assert.deepEqual(blanks, [1, 2, 3, 4]);
});

test("para job and inference make one question per paragraph or statement", () => {
  assert.equal(BUILD["varc-para-job"](SAMPLES["varc-para-job"]).length, 4);
  const inf = BUILD["varc-inference"](SAMPLES["varc-inference"]);
  assert.deepEqual(inf.map((b) => b.answer.index), [0, 1, 2, 3]);
});

// ── Spot the trap ──
const ROW = {
  id: "q042",
  paragraph: P,
  question: "Which can be inferred?",
  options_json: JSON.stringify([{ text: "A" }, { text: "B" }, { text: "C" }, { text: "D" }]),
  correct_index: 1,
  trap_index: 3,
  trap_type: "too_extreme",
  difficulty: "tough",
};

test("trap: built from a Drills question, with the trap and its kind as a two-step answer", () => {
  const b = trapItem(ROW);
  assert.equal(b.skill_id, "varc-trap");
  assert.equal(b.seed_key, "trap:q042");
  assert.equal(b.difficulty, "hard");
  assert.equal(b.payload.figure.marked, 1);
  const [which, kind] = b.answer.indices;
  assert.equal(b.payload.questions[0].options[which], "Option 4");
  assert.ok(!b.payload.questions[0].options.includes("Option 2"), "the right answer isn't offered as the trap");
  assert.equal(b.payload.questions[1].options[kind], TRAP_LABEL.too_extreme);
  assert.equal(new Set(b.payload.questions[1].options).size, 4);
  assert.equal(check("multi", b.answer, { indices: b.answer.indices }).ok, true);
  assert.equal(hls(b.explanation), 1);
  assert.ok(!JSON.stringify(b.payload).includes("trap_"));
});

test("trap: rows that can't make a fair item are skipped", () => {
  assert.equal(trapItem({ ...ROW, trap_type: "made_up" }), null);
  assert.equal(trapItem({ ...ROW, trap_index: 1 }), null);
  assert.equal(trapItem({ ...ROW, trap_index: 7 }), null);
  assert.equal(trapItem({ ...ROW, options_json: "[]" }), null);
});

test("trap has its own write-up", () => {
  const c = varcCard("varc-trap");
  assert.equal(c.kind, "guide");
  assert.ok(c.sections.length >= 2);
});
