// Keep sharp (Dec 2026): an exam-ready skill goes rusty after 7 days without
// a check; 5 good answers at the top level in one sitting bring it back and
// count towards the day's streak; 10 fast ones earn the Sharp mark.
"use strict";

const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { api } = require("../support/apiClient");
const { hasDb, query, closeDb } = require("../support/db");
const { createVerifiedUser, deleteUser } = require("../support/fixtures");

const skip = !hasDb();
let user = null;

before(async (t) => {
  if (skip) return;
  user = await createVerifiedUser(t);
  // Squares and roots at level 5, last checked 10 days ago
  await query(
    `INSERT INTO user_skills (user_id, skill_id, level, unlocked_level, fresh_at)
     VALUES ($1, 'qa-squares', 5, 5, NOW() - INTERVAL '10 days')`,
    [user.id]
  );
});

after(async () => {
  if (user) await deleteUser(user).catch(() => {});
  await closeDb();
});

function solve(text) {
  let m = /^(\d+)²$/.exec(text);
  if (m) return Number(m[1]) ** 2;
  m = /^√(\d+)$/.exec(text);
  return Math.round(Math.sqrt(Number(m[1])));
}

async function answerOne(right = true) {
  const q = await api.post("/api/drill/qa-squares/next", { token: user.token, body: {} });
  assert.equal(q.status, 200);
  assert.equal(q.body.level, 5);
  const value = String(solve(q.body.prompt.text) + (right ? 0 : 1));
  const res = await api.post("/api/drill/answer", { token: user.token, body: { token: q.body.token, response: { value }, timeMs: 1000 } });
  assert.equal(res.status, 200);
  return res.body;
}

const summary = async () => (await api.get("/api/me/summary", { token: user.token })).body;

test("a rusty skill is on the Keep sharp list and its card says so", { skip }, async () => {
  const s = await summary();
  assert.equal(s.keepSharp.atTop, 1);
  assert.deepEqual(s.keepSharp.due.map((d) => [d.id, d.state]), [["qa-squares", "rusty"]]);
  assert.equal(s.streak.todayDone, false);
  const skill = await api.get("/api/skills/qa-squares", { token: user.token });
  assert.equal(skill.body.stats.fresh.state, "rusty");
});

test("five good answers bring it back, pay 5 points and count for today's streak", { skip }, async () => {
  for (let i = 0; i < 4; i++) assert.equal((await answerOne()).kept, null);
  const fifth = await answerOne();
  assert.equal(fifth.kept.was, "rusty");
  assert.equal(fifth.kept.streak, 1);
  assert.ok(fifth.points >= 6, `points ${fifth.points}`); // +1 for the answer, +5 for the check

  const s = await summary();
  assert.equal(s.keepSharp.due.length, 0);
  assert.deepEqual(s.keepSharp.checkedToday.map((c) => [c.id, c.was]), [["qa-squares", "rusty"]]);
  assert.equal(s.streak.todayDone, true);
  assert.equal(s.streak.current, 1);

  // a sixth good answer keeps it fresh but isn't another check
  assert.equal((await answerOne()).kept, null);
});

test("ten fast answers earn Sharp, once", { skip }, async () => {
  let sharp = 0;
  for (let i = 0; i < 4; i++) if ((await answerOne()).sharp) sharp++;
  assert.equal(sharp, 1, "the tenth answer earns it");
  assert.equal((await answerOne()).sharp, false);
  const skill = await api.get("/api/skills/qa-squares", { token: user.token });
  assert.ok(skill.body.stats.sharpAt);
  assert.equal(skill.body.stats.fresh.state, "fresh");
});

test("a sitting with two wrong answers doesn't count as a check", { skip }, async () => {
  await query("UPDATE user_skills SET fresh_at = NOW() - INTERVAL '8 days' WHERE user_id = $1", [user.id]);
  await query("DELETE FROM reps WHERE user_id = $1", [user.id]);
  const out = [];
  for (const right of [true, false, true, false, true]) out.push(await answerOne(right));
  assert.ok(out.every((r) => r.kept === null));
  assert.equal((await summary()).keepSharp.due[0].state, "rusty");
});
