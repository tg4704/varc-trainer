// DILR drills (M6): a set's two questions (multi) and sorting statements
// into Must, Could and Cannot (buckets), played as a guest. From M7, Set
// selection: a set to rate after a 90-second peek, and pick 2 of 4.
//
// Answering writes a rep, so those tests only run with DATABASE_URL set and
// delete their guest afterwards, like daily.test.js.
"use strict";

const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("crypto");
const { api } = require("../support/apiClient");
const { hasDb, query, closeDb } = require("../support/db");
const { createVerifiedUser, deleteUser } = require("../support/fixtures");

const guest = crypto.randomUUID();
const as = { headers: { "X-Guest-Id": guest } };
const skip = !hasDb();

// Guests can open only the first 3 skills of each section (R0), so the
// formats that live in later skills are played signed in.
const GUEST_OPEN = new Set(["qa-squares", "qa-cubes", "qa-fractions", "dilr-translate", "dilr-anchor", "dilr-grid", "varc-main-point", "varc-para-job", "varc-filler"]);
let user = null;
let asU = {};
before(async (t) => {
  if (!hasDb()) return;
  user = await createVerifiedUser(t);
  asU = { token: user.token };
});

after(async () => {
  if (hasDb()) await query("DELETE FROM guests WHERE id = $1", [guest]).catch(() => {});
  if (user) await deleteUser(user).catch(() => {});
  await closeDb();
});

const next = (skill) => api.post(`/api/drill/${skill}/next`, { ...(GUEST_OPEN.has(skill) ? as : asU), body: {} });

test("a guest past the first 3 skills of a section is sent to log in", { skip }, async () => {
  const res = await api.post("/api/drill/dilr-arrange/next", { ...as, body: {} });
  assert.equal(res.status, 200);
  assert.equal(res.body.gated, true);
  assert.equal(res.body.locked, true);
  assert.equal(res.body.token, undefined);
  const skills = await api.get("/api/skills?section=dilr", as);
  assert.deepEqual(skills.body.skills.filter((s) => s.guestOpen).map((s) => s.id), ["dilr-translate", "dilr-anchor", "dilr-grid"]);
});
const nothingGivenAway = (prompt) => !/"(answer|answers|correct|isCorrect|solution)"/.test(JSON.stringify(prompt));

test("grid deduction, level 1: pick the grid from pictures, no answer sent", async () => {
  const res = await next("dilr-grid");
  assert.equal(res.status, 200);
  assert.equal(res.body.format, "mcq");
  assert.ok(res.body.prompt.options.length >= 3);
  assert.equal(res.body.prompt.optionFigs.length, res.body.prompt.options.length);
  assert.ok(res.body.prompt.optionFigs.every((f) => f && ["sketch", "seats"].includes(f.kind)));
  assert.ok(nothingGivenAway(res.body.prompt));
});

test("a written set comes from the bank; a guest sees answers on their first skill only", { skip }, async () => {
  const q = await next("dilr-grid");
  const res = await api.post("/api/drill/answer", { ...as, body: { token: q.body.token, response: { index: 0 }, timeMs: 30000 } });
  assert.equal(res.status, 200);
  assert.equal(typeof res.body.correct, "boolean");
  assert.ok(res.body.answer && res.body.explanation, "the first skill a guest tries comes with its answers");
  const other = await next("dilr-translate");
  const second = await api.post("/api/drill/answer", { ...as, body: { token: other.body.token, response: { index: 0 }, timeMs: 30000 } });
  if (second.status === 200) assert.equal(second.body.answer, undefined, "after that, right or wrong only");
  const rows = await query(
    "SELECT i.seed_key FROM reps r JOIN items i ON i.id = r.item_id WHERE r.guest_id = $1 AND r.skill_id = 'dilr-grid' ORDER BY r.id DESC LIMIT 1",
    [guest]
  );
  assert.match(rows.rows[0].seed_key, /^dilrw:dilr-grid:/);
});

test("a set: a verdict for each question", { skip }, async () => {
  const q = await next("dilr-minmax");
  assert.equal(q.status, 200);
  assert.equal(q.body.format, "multi");
  assert.ok(nothingGivenAway(q.body.prompt));
  const n = q.body.prompt.questions.length;
  // half an answer is turned away, and doesn't use up the question
  const half = await api.post("/api/drill/answer", { ...asU, body: { token: q.body.token, response: { indices: [0] } } });
  assert.equal(half.status, 400);

  const res = await api.post("/api/drill/answer", { ...asU, body: { token: q.body.token, response: { indices: Array(n).fill(0) }, timeMs: 30000 } });
  assert.equal(res.status, 200);
  assert.equal(res.body.parts.length, n);
  assert.ok(res.body.parts.every((p) => typeof p === "boolean"));
  assert.equal(res.body.correct, res.body.parts.every(Boolean));
});

test("sorting statements: one verdict per statement", { skip }, async () => {
  const q = await next("dilr-certainty");
  assert.equal(q.status, 200);
  assert.equal(q.body.format, "buckets");
  assert.deepEqual(q.body.prompt.buckets, ["Must be true", "Could be true", "Cannot be true"]);
  assert.ok(nothingGivenAway(q.body.prompt));
  const n = q.body.prompt.statements.length;
  const res = await api.post("/api/drill/answer", { ...asU, body: { token: q.body.token, response: { buckets: Array(n).fill(1) } } });
  assert.equal(res.status, 200);
  assert.equal(res.body.parts.length, n);
  assert.equal(res.body.correct, res.body.parts.every(Boolean));
});

test("a seat-picture question: one picture per option", async () => {
  const res = await next("dilr-translate");
  assert.equal(res.status, 200);
  assert.equal(res.body.format, "mcq");
  if (res.body.prompt.optionFigs) assert.equal(res.body.prompt.optionFigs.length, res.body.prompt.options.length);
});

// ── Set selection (M7) ──
const keptBack = (prompt) => !/"(difficulty|score|signals|why|answers)"/.test(JSON.stringify(prompt));

// the bank serves rate questions first; skip past them to a pick question
async function nextPick() {
  const seen = [];
  for (let i = 0; i < 60; i++) {
    const r = await api.post("/api/drill/dilr-set-select/next", { ...asU, body: { exclude: seen.slice(-50) } });
    if (r.body.format === "pick") return r;
    seen.push(r.body.itemId);
  }
  return null;
}

test("set selection: a set to rate, shown for 90 seconds, with its rating kept back", { skip }, async () => {
  const res = await next("dilr-set-select");
  assert.equal(res.status, 200);
  assert.equal(res.body.format, "mcq");
  assert.equal(res.body.prompt.figure.kind, "dset");
  assert.equal(res.body.prompt.figure.sets.length, 1);
  assert.equal(res.body.prompt.peek, 90);
  assert.ok(res.body.prompt.figure.sets[0].questions.length === 4);
  assert.ok(nothingGivenAway(res.body.prompt) && keptBack(res.body.prompt));
});

test("set selection: pick 2 of 4, two marks back, and one pick is turned away", { skip }, async () => {
  const q = await nextPick();
  assert.ok(q, "no pick question found");
  assert.equal(q.body.prompt.figure.sets.length, 4);
  assert.equal(q.body.prompt.pick, 2);
  assert.ok(keptBack(q.body.prompt));
  const one = await api.post("/api/drill/answer", { ...asU, body: { token: q.body.token, response: { indices: [0] } } });
  assert.equal(one.status, 400);
  const two = await api.post("/api/drill/answer", { ...asU, body: { token: q.body.token, response: { indices: [3, 1] }, timeMs: 60000 } });
  assert.equal(two.status, 200);
  assert.equal(two.body.parts.length, 2);
  assert.equal(typeof two.body.correct, "boolean");
  assert.notEqual(two.body.answer, undefined, "a signed-in user is shown the answer");
});

// ── VARC (M8) ──
const quiet = (prompt) => !/"(forget|borderline|why|flaws|jobs|trap_index|trap_type|correct_index)"/.test(JSON.stringify(prompt));

test("spot the trap: an RC question with its right answer marked, then two steps", { skip }, async () => {
  const q = await next("varc-trap");
  assert.equal(q.status, 200);
  assert.equal(q.body.format, "multi");
  assert.equal(q.body.prompt.sequential, true);
  assert.equal(q.body.prompt.figure.kind, "rcq");
  assert.ok(Number.isInteger(q.body.prompt.figure.marked));
  assert.equal(q.body.prompt.questions.length, 2);
  assert.ok(!q.body.prompt.questions[0].options.includes(`Option ${q.body.prompt.figure.marked + 1}`), "the right answer isn't offered as the trap");
  assert.ok(nothingGivenAway(q.body.prompt) && quiet(q.body.prompt));
  const res = await api.post("/api/drill/answer", { ...asU, body: { token: q.body.token, response: { indices: [0, 0] }, timeMs: 40000 } });
  assert.equal(res.status, 200);
  assert.equal(res.body.parts.length, 2);
  assert.notEqual(res.body.answer, undefined, "a signed-in user is shown the answer");
});

// these need the written content (server/skills/varc/content); they skip
// when a skill has none yet
async function varcNext(skill) {
  const r = await next(skill);
  return r.status === 200 ? r : null;
}

test("strip the filler: tap sentences, one mark per sentence", { skip }, async (t) => {
  const q = await varcNext("varc-filler");
  if (!q) return t.skip("no filler items yet");
  assert.equal(q.body.format, "tap");
  const n = q.body.prompt.sentences.length;
  assert.ok(n >= 5 && quiet(q.body.prompt));
  const bad = await api.post("/api/drill/answer", { ...asU, body: { token: q.body.token, response: { indices: [n] } } });
  assert.equal(bad.status, 400);
  const res = await api.post("/api/drill/answer", { ...asU, body: { token: q.body.token, response: { indices: [0] }, timeMs: 50000 } });
  assert.equal(res.status, 200);
  assert.equal(res.body.parts.length, n);
});

test("full jumble: type the order; anything but 1 to 4 once each is turned away", { skip }, async (t) => {
  const q = await varcNext("varc-jumble");
  if (!q) return t.skip("no jumble items yet");
  assert.equal(q.body.format, "sequence");
  assert.equal(q.body.prompt.items.length, 4);
  assert.equal(q.body.prompt.figure.kind, "numbered");
  for (const value of ["1123", "123", "12345"]) {
    const r = await api.post("/api/drill/answer", { ...asU, body: { token: q.body.token, response: { value } } });
    assert.equal(r.status, 400, value);
  }
  const res = await api.post("/api/drill/answer", { ...asU, body: { token: q.body.token, response: { value: "4321" }, timeMs: 80000 } });
  assert.equal(res.status, 200);
  assert.equal(typeof res.body.correct, "boolean");
});

test("vocab cloze: four blanks in the passage, four parts back", { skip }, async (t) => {
  const q = await varcNext("varc-cloze");
  if (!q) return t.skip("no cloze items yet");
  assert.equal(q.body.format, "multi");
  assert.equal(q.body.prompt.questions.length, 4);
  const blanks = q.body.prompt.figure.paras[0].filter((x) => x && x.blank != null);
  assert.equal(blanks.length, 4);
  const res = await api.post("/api/drill/answer", { ...asU, body: { token: q.body.token, response: { indices: [0, 1, 2, 3] }, timeMs: 120000 } });
  assert.equal(res.status, 200);
  assert.equal(res.body.parts.length, 4);
});

// Live bug, 2026-12-16: the level-up UPDATE sent $3 as both smallint and
// integer, so Postgres refused it the moment someone earned level 2. The rep
// was saved first, so every retry said "already answered" and the person was
// stuck. Nine good reps are seeded, the tenth is answered through the API.
test("the tenth good answer moves a skill up a level, and a repeat gets the saved result", { skip }, async () => {
  const uid = user.id;
  await query("DELETE FROM reps WHERE user_id = $1 AND skill_id = 'qa-squares'", [uid]);
  await query("DELETE FROM user_skills WHERE user_id = $1 AND skill_id = 'qa-squares'", [uid]);
  for (let i = 0; i < 9; i++) {
    await query(
      "INSERT INTO reps (user_id, skill_id, level, context, is_correct, time_ms, token_nonce) VALUES ($1, 'qa-squares', 1, 'practice', true, 1000, $2)",
      [uid, `lvltest-${uid}-${i}-${crypto.randomUUID()}`]
    );
  }
  const q = await api.post("/api/drill/qa-squares/next", { ...asU, body: {} });
  assert.equal(q.status, 200);
  const response = q.body.format === "mcq" ? { index: 0 } : { value: "1" };
  const body = { token: q.body.token, response, timeMs: 1000 };
  const res = await api.post("/api/drill/answer", { ...asU, body });
  assert.equal(res.status, 200, JSON.stringify(res.body));
  assert.deepEqual(res.body.levelUp, { from: 1, to: 2 });
  const row = await query("SELECT unlocked_level FROM user_skills WHERE user_id = $1 AND skill_id = 'qa-squares'", [uid]);
  assert.equal(row.rows[0].unlocked_level, 2);

  const again = await api.post("/api/drill/answer", { ...asU, body });
  assert.equal(again.status, 200);
  assert.equal(again.body.repeat, true);
  assert.equal(again.body.repId, res.body.repId);
});
