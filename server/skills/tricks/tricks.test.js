// The QA Shortcuts bank (tricks/index.js): every prototype question comes
// across, every answer checks as right against its own item, and Spot the
// trick's wrong options follow the rules in MVP_PLAN.md §4.2.
const test = require("node:test");
const assert = require("node:assert/strict");
const { getSkill } = require("../registry");
const { check } = require("../formats");
const { items, trickCard, hasTrickCard, formulasPage, pyqSource, skillIdFor, CONFUSE, TRICKS, PR } = require("./index");

const all = items();
const trickItems = all.filter((i) => i.skill_id !== "qa-spot-trick");
const spotItems = all.filter((i) => i.skill_id === "qa-spot-trick");
const BAD_COPY = /—|–|\bcrucial\b|\bdelve\b|\bsimply\b|\bleverage\b/i;

test("all 253 prototype questions are in the bank", () => {
  const pyq = TRICKS.reduce((n, t) => n + t.pyq.length, 0);
  const ex = TRICKS.reduce((n, t) => n + t.ex.length, 0);
  const pr = TRICKS.reduce((n, t) => n + PR[t.id].length, 0);
  assert.equal(pyq + ex + pr, 253);
  // the PYQs and practice questions are playable as themselves; worked
  // examples stay on the skill page and only come back in Spot the trick
  assert.equal(trickItems.length, pyq + pr);
  assert.equal(spotItems.length, 253);
});

test("every trick maps to a registered QA Shortcuts skill with about 12 questions", () => {
  assert.equal(TRICKS.length, 17);
  for (const t of TRICKS) {
    const skill = getSkill(skillIdFor(t.id));
    assert.ok(skill, `${t.id} has no skill`);
    assert.equal(skill.kind, "bank");
    assert.equal(skill.group, "Shortcuts");
    assert.equal(skill.par, 90);
    assert.deepEqual(skill.mastery, { window: 10, need: 8 });
    const n = trickItems.filter((i) => i.skill_id === skill.id).length;
    assert.ok(n >= 10 && n <= 12, `${skill.id} has ${n} questions`);
  }
  assert.ok(getSkill("qa-spot-trick"));
});

test("seed keys are unique", () => {
  assert.equal(new Set(all.map((i) => i.seed_key)).size, all.length);
});

test("every item's own answer checks as right, and items are well formed", () => {
  for (const i of all) {
    assert.ok(["mcq", "tita-number"].includes(i.format), i.seed_key);
    assert.ok(["easy", "medium", "hard"].includes(i.difficulty), i.seed_key);
    assert.ok(typeof i.payload.text === "string" && i.payload.text.length > 10, i.seed_key);
    const response = i.format === "mcq" ? { index: i.answer.index } : { value: String(i.answer.value) };
    const r = check(i.format, i.answer, response);
    assert.equal(r.ok, true, `${i.seed_key} does not accept its own answer`);
    if (i.format === "mcq") {
      assert.ok(i.payload.options.length >= 2 && i.payload.options.length <= 6, i.seed_key);
      assert.equal(new Set(i.payload.options).size, i.payload.options.length, `${i.seed_key} repeats an option`);
      assert.ok(i.answer.index >= 0 && i.answer.index < i.payload.options.length, i.seed_key);
    } else {
      assert.ok(Number.isFinite(i.answer.value), `${i.seed_key} has a TITA answer that isn't a number`);
      assert.equal(i.payload.sentence, true);
    }
    assert.ok(Array.isArray(i.explanation) && i.explanation.length, `${i.seed_key} has no working`);
  }
});

test("PYQs carry where they're from and a link to the solved paper", () => {
  const pyqs = trickItems.filter((i) => i.source === "pyq_reworded");
  assert.ok(pyqs.length >= 60);
  for (const i of pyqs) {
    assert.match(i.pyq_ref, /^CAT 20(2[0-5]) Slot [123] Q\d+$/);
    assert.match(i.payload.src.url, /^https:\/\/cracku\.in\/cat-20(2[0-5])-slot-[123]-quant-question-paper-solved$/);
    assert.match(i.payload.src.ref, /^CAT 20\d\d, slot [123], question \d+$/);
  }
  assert.deepEqual(pyqSource("CAT 2021 Slot 3 Q1"), {
    ref: "CAT 2021, slot 3, question 1",
    url: "https://cracku.in/cat-2021-slot-3-quant-question-paper-solved",
  });
  assert.throws(() => pyqSource("CAT 2021 S3 Q1"));
});

test("Spot the trick: 4 different tricks, the right one included, same every time", () => {
  const names = new Map(TRICKS.map((t) => [getSkill(skillIdFor(t.id)).name, t.id]));
  for (const i of spotItems) {
    const opts = i.payload.options;
    assert.equal(opts.length, 4, i.seed_key);
    assert.equal(new Set(opts).size, 4, `${i.seed_key} repeats a trick`);
    for (const o of opts) assert.ok(names.has(o), `${i.seed_key}: ${o} isn't a trick name`);
    const code = i.seed_key.slice(5).split("-")[0];
    assert.equal(names.get(opts[i.answer.index]), code, `${i.seed_key} marks the wrong trick right`);
    assert.ok(i.payload.lead);
    assert.equal(i.explanation[1].hl, opts[i.answer.index]);
  }
  // deterministic: built twice, the same options in the same order
  const again = require("./index").items();
  assert.deepEqual(again.map((i) => i.payload.options), all.map((i) => i.payload.options));
});

test("Spot the trick: plug-in and special values are only wrong options where they can't work", () => {
  const optName = getSkill("qa-trick-opt").name;
  const spvName = getSkill("qa-trick-spv").name;
  const NUMBERS_ONLY = /^[\d\s.,:%₹−+\-/()√]+$/;
  for (const i of spotItems) {
    const source = all.find((x) => x.seed_key === `trick:${i.seed_key.slice(5)}`);
    const typed = source ? source.format === "tita-number" : !TRICKS.some((t) => t.ex.find((e) => e.id === i.seed_key.slice(5) && e.o));
    const opts = i.payload.options.filter((_, j) => j !== i.answer.index);
    if (opts.includes(optName)) assert.ok(typed, `${i.seed_key}: plug-in offered as wrong on a multiple choice question`);
    if (opts.includes(spvName) && source && !typed) {
      assert.ok(source.payload.options.every((o) => NUMBERS_ONLY.test(o)), `${i.seed_key}: special values offered as wrong on formula options`);
    }
  }
});

test("Spot the trick: easy items use far-off tricks, the rest mostly the confusable ones", () => {
  let near = 0;
  let hardOnes = 0;
  for (const i of spotItems) {
    const code = i.seed_key.slice(5).split("-")[0];
    const names = i.payload.options.filter((_, j) => j !== i.answer.index);
    const codes = names.map((n) => TRICKS.find((t) => getSkill(skillIdFor(t.id)).name === n).id);
    if (i.difficulty === "easy") {
      for (const c of codes) assert.ok(!CONFUSE[code].includes(c), `${i.seed_key}: easy item offers ${c}, which looks like ${code}`);
    } else {
      hardOnes++;
      if (codes.some((c) => CONFUSE[code].includes(c))) near++;
    }
  }
  assert.equal(near, hardOnes);
});

test("the confusable pairs from the plan are there: ALL/INV, EXT/SYM, INT/DOM", () => {
  for (const [a, b] of [["ALL", "INV"], ["EXT", "SYM"], ["INT", "DOM"]]) {
    assert.ok(CONFUSE[a].includes(b) && CONFUSE[b].includes(a), `${a} and ${b}`);
  }
});

test("trick cards: spot it, 3 steps, 3 worked examples with answers", () => {
  for (const t of TRICKS) {
    const id = skillIdFor(t.id);
    assert.ok(hasTrickCard(id));
    const card = trickCard(id);
    assert.equal(card.kind, "trick");
    assert.ok(card.spot.length >= 2, `${id} spot`);
    assert.equal(card.how.length, 3, `${id} how`);
    assert.equal(card.examples.length, 3, `${id} examples`);
    for (const e of card.examples) {
      assert.ok(e.text && e.answer && e.working.length, id);
      assert.doesNotMatch(e.text, /\(TITA\)/);
    }
    assert.ok(card.pyqs >= 2 && card.years.length >= 1, id);
  }
  assert.equal(trickCard("qa-squares"), null);
  assert.equal(hasTrickCard("qa-spot-trick"), false);
});

test("the formula sheet has every trick, 14 formulas and 7 traps", () => {
  const f = formulasPage();
  assert.equal(f.tricks.length, 17);
  for (const t of f.tricks) {
    assert.ok(t.see && t.rule && t.pyqs.length, t.skillId);
    for (const r of t.pyqs) assert.match(r, /^CAT 20\d\d, slot [123], Q\d+$/);
  }
  assert.equal(f.formulas.length, 14);
  assert.equal(f.traps.length, 7);
});

// Everything a learner reads from this bank: the working under each question,
// the trick pages and the formula sheet. Question texts are left out of the
// letter check because they name points and people A to D.
const joinParts = (parts) => parts.map((p) => (typeof p === "string" ? p : p.hl)).join("");
function readerCopy() {
  const out = [];
  for (const i of all) out.push([i.seed_key, joinParts(i.explanation)]);
  for (const t of TRICKS) {
    const card = trickCard(skillIdFor(t.id));
    out.push([t.id, card.intro], ...card.spot.map((s) => [t.id, s]), ...card.how.map((s) => [t.id, s]));
    for (const e of card.examples) out.push([t.id, joinParts(e.working)]);
  }
  const f = formulasPage();
  for (const t of f.tricks) out.push([t.skillId, t.see], [t.skillId, t.rule]);
  for (const x of f.formulas) out.push([x.name, x.name], ...x.lines.map((l) => [x.name, l]));
  for (const t of f.traps) out.push(["trap", t]);
  return out;
}

// The drill numbers options 1 to 4, so working that says "kills B" or
// "start with B or C" points at nothing. Name the option by its value.
const LETTER_OPTION = [
  /\boptions? \(?[A-D]\b/, // "option B", "options (A"
  /\b[A-D] or [A-D]\b/, // "(B or C)"
  /\b(?:[Kk]ills?|[Rr]ules? out|[Cc]ross(?:es)? out|[Oo]nly) [A-D]\b/, // "kills B", "only A"
  /\b[A-D](?:,? (?:and )?[A-D])* (?:is|contains|gives|works|survives)\b/, // "A gives 1/2"
  /\bin [A-D] but not [A-D]\b/, // "in A but not D"
];
// Symbols standing in for words, and words that read as machine-written.
const PROSE_SYMBOLS = /[✓✗→⇒∴∥Δ]|\d×(?=\s|$)/;
const STOCK_WORDS = /\b(?:crucial|delve|leverage|simply|additionally|enhance|showcase|robust|seamless|pivotal|vital)\b|\bnote that\b/i;

test("the shortcut copy is plain: no dashes, no option letters, no stand-in symbols", () => {
  const copy = readerCopy();
  assert.ok(copy.length > 700, `only ${copy.length} pieces of copy found`);
  for (const [where, text] of copy) {
    assert.doesNotMatch(text, /[—–]/, `${where}: dash in "${text}"`);
    for (const re of LETTER_OPTION) assert.doesNotMatch(text, re, `${where}: names an option by letter in "${text}"`);
    assert.doesNotMatch(text, PROSE_SYMBOLS, `${where}: symbol used as a word in "${text}"`);
    assert.doesNotMatch(text, STOCK_WORDS, `${where}: "${text}"`);
    assert.doesNotMatch(text, /[A-Za-z]!/, `${where}: exclamation in "${text}"`);
  }
  // questions and options carry no dashes either
  for (const i of all) {
    assert.doesNotMatch(i.payload.text, /[—–]/, i.seed_key);
    for (const o of i.payload.options || []) assert.doesNotMatch(o, /[—–]/, i.seed_key);
  }
});

test("the words Graspr adds around the prototype's copy read as plain English", () => {
  for (const i of spotItems) {
    assert.doesNotMatch(i.payload.lead, BAD_COPY);
    assert.doesNotMatch(i.explanation.map((p) => (typeof p === "string" ? p : p.hl)).join(""), BAD_COPY);
  }
  for (const t of formulasPage().traps) assert.doesNotMatch(t, BAD_COPY);
});
