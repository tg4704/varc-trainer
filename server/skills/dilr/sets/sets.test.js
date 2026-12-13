// Checks the Set selection content (M7): every set has the right shape,
// the section as a whole is balanced, and the copy follows the house rules.
const test = require("node:test");
const assert = require("node:assert/strict");
const { SETS } = require("./sets");
const { problems, BANDS, KINDS } = require("./schema");

const FULL = process.env.SETS_PARTIAL !== "1"; // the counts below apply once all 24 are written

test("every set has the right shape", () => {
  const errs = SETS.flatMap(problems);
  assert.deepEqual(errs, []);
});

test("ids and titles are unique", () => {
  assert.equal(new Set(SETS.map((s) => s.id)).size, SETS.length);
  assert.equal(new Set(SETS.map((s) => s.title.toLowerCase())).size, SETS.length);
});

test("24 sets: 8 easy, 9 medium, 7 hard, in at least 9 kinds", { skip: !FULL }, () => {
  assert.equal(SETS.length, 24);
  const by = (d) => SETS.filter((s) => s.difficulty === d).length;
  assert.deepEqual([by("easy"), by("medium"), by("hard")], [8, 9, 7]);
  assert.ok(new Set(SETS.map((s) => s.kind)).size >= 9);
  for (const k of ["Grid", "Arrangement", "Table with gaps", "Chart", "Tournament"]) assert.ok(SETS.some((s) => s.kind === k), k);
});

test("easy sets lean on easing signals and hard sets on slowing ones", () => {
  const { SIGNALS } = require("./schema");
  for (const s of SETS) {
    const ease = s.signals.filter((k) => SIGNALS[k].ease).length;
    const slow = s.signals.length - ease;
    if (s.difficulty === "easy") assert.ok(ease > slow, `${s.id} is easy but its signals say otherwise`);
    if (s.difficulty === "hard") assert.ok(slow > ease, `${s.id} is hard but its signals say otherwise`);
  }
});

test("a mix of typed and option questions", () => {
  const tita = SETS.flatMap((s) => s.questions).filter((q) => q.tita).length;
  const total = SETS.length * 4;
  assert.ok(tita >= total * 0.3 && tita <= total * 0.7, `${tita} of ${total} typed`);
  // a set flagged as mostly typed really is
  for (const s of SETS) if (s.signals.includes("tita")) assert.ok(s.questions.filter((q) => q.tita).length >= 3, s.id);
});

test("copy: plain punctuation, no dashes", () => {
  const text = JSON.stringify(SETS);
  assert.ok(!/[—–]/.test(text), "no em or en dashes");
  assert.ok(!/ -- /.test(text), "no double hyphens");
  assert.ok(!/[“”‘’]/.test(text), "straight quotes only");
});

test("scores fall inside their band", () => {
  for (const s of SETS) {
    const [lo, hi] = BANDS[s.difficulty];
    assert.ok(s.score >= lo && s.score <= hi, s.id);
  }
  assert.ok(KINDS.length >= 9);
});
