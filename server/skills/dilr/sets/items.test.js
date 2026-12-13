// Set selection's bank items (M7): what they show, what they keep back, and
// that every pick-2 question has one clear answer.
const test = require("node:test");
const assert = require("node:assert/strict");
const { SETS } = require("./sets");
const { setItems, quads, pickItem, rateItem, PEEK } = require("./items");
const { check, answerText } = require("../../formats");

const FULL = process.env.SETS_PARTIAL !== "1";

// stand-in sets with every score, for the quad rules
const D = ["easy", "easy", "easy", "medium", "medium", "medium", "hard", "hard", "hard"];
const FAKE = [...Array(24)].map((_, i) => ({ ...SETS[0], id: `s${String(i + 1).padStart(2, "0")}`, title: `Set ${i + 1}`, score: (i % 9) + 1, difficulty: D[i % 9] }));

const hls = (parts) => parts.filter((p) => typeof p !== "string").length;

test("a rate question for every set, peeked for 90 seconds, marked by its difficulty", () => {
  for (const s of SETS) {
    const it = rateItem(s);
    assert.equal(it.format, "mcq");
    assert.equal(it.payload.peek, PEEK);
    assert.equal(it.payload.options.length, 3);
    assert.equal(it.answer.index, { easy: 0, medium: 1, hard: 2 }[s.difficulty]);
    assert.equal(hls(it.explanation), 1);
    assert.ok(check("mcq", it.answer, { index: it.answer.index }).ok);
  }
});

test("the student sees the set but never its rating or answers", () => {
  const items = [...SETS.map(rateItem), ...quads(FAKE).map(pickItem)];
  for (const it of items) {
    const seen = JSON.stringify(it.payload);
    for (const key of ['"difficulty"', '"score"', '"signals"', '"why"', '"answers"']) assert.ok(!seen.includes(key), `${it.seed_key} shows ${key}`);
    for (const s of it.payload.figure.sets) assert.deepEqual(Object.keys(s).sort(), ["data", "questions", "setup", "title", "type"]);
  }
});

test("quads: 24, each with a clear two quickest, no set used more than 5 times", () => {
  const qs = quads(FAKE);
  assert.equal(qs.length, 24);
  const uses = new Map();
  const keys = new Set();
  for (const { four } of qs) {
    const sc = four.map((s) => s.score).sort((a, b) => a - b);
    assert.ok(sc[2] - sc[1] >= 2, JSON.stringify(sc));
    assert.equal(new Set(four.map((s) => s.id)).size, 4);
    keys.add(four.map((s) => s.id).sort().join());
    for (const s of four) uses.set(s.id, (uses.get(s.id) || 0) + 1);
  }
  assert.equal(keys.size, 24, "no quad twice");
  assert.ok(Math.max(...uses.values()) <= 5);
  // the same sets give the same quads
  assert.deepEqual(quads(FAKE).map((q) => q.four.map((s) => s.id)), qs.map((q) => q.four.map((s) => s.id)));
});

test("a pick question's answer is its two lowest scores, and only that is right", () => {
  for (const q of quads(FAKE)) {
    const it = pickItem(q);
    const lowest = [...q.four].sort((a, b) => a.score - b.score).slice(0, 2).map((s) => s.title).sort();
    assert.deepEqual(it.answer.indices.map((i) => it.payload.options[i]).sort(), lowest);
    assert.equal(it.payload.pick, 2);
    assert.equal(hls(it.explanation), 1);
    assert.ok(check("pick", it.answer, { indices: [...it.answer.indices].reverse() }).ok);
    let right = 0;
    for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) if (check("pick", it.answer, { indices: [a, b] }).ok) right++;
    assert.equal(right, 1);
    assert.match(answerText("pick", it.payload, it.answer), / and /);
  }
});

test("the real bank: 24 rate and 24 pick questions with unique keys", { skip: !FULL }, () => {
  const items = setItems();
  assert.equal(items.filter((i) => i.format === "mcq").length, 24);
  assert.equal(items.filter((i) => i.format === "pick").length, 24);
  assert.equal(new Set(items.map((i) => i.seed_key)).size, items.length);
});

test("copy: no dashes in what the items say", () => {
  const text = JSON.stringify([...SETS.map(rateItem), ...quads(FAKE).map(pickItem)].map((i) => [i.payload.lead, i.payload.text, i.payload.options, i.explanation]));
  assert.ok(!/[—–]/.test(text));
});
