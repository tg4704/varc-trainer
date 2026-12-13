// The Progress page, the leaderboard and the hide-me switch
// (MVP_PLAN.md §3.10, §3.14). The read-only checks run anywhere; the ones
// that give a test user points need DATABASE_URL and delete the user after.
"use strict";

const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { api } = require("../support/apiClient");
const { createVerifiedUser, deleteUser, hasDb, query } = require("../support/fixtures");
const { closeDb } = require("../support/db");

const skip = !hasDb();
let user;

before(async (t) => {
  if (skip) return;
  user = await createVerifiedUser(t);
  // 25 points earned this week, 50 spent on a freeze: the boards count 25
  await query("INSERT INTO points_ledger (user_id, delta, reason, ref) VALUES ($1, 25, 'rep', 'test'), ($1, 75, 'daily', 'test')", [user.id]);
  await query("INSERT INTO points_ledger (user_id, delta, reason, ref) VALUES ($1, -50, 'freeze', NULL)", [user.id]);
});

after(async () => {
  await deleteUser(user);
  await closeDb();
});

test("progress as a guest: every skill, all not started, no leaks", async () => {
  const res = await api.get("/api/progress");
  assert.equal(res.status, 200);
  assert.equal(res.body.viewer, "guest");
  assert.ok(res.body.skills.length >= 50);
  assert.ok(res.body.skills.every((s) => s.status === "new"));
  assert.deepEqual(res.body.leaks, []);
  assert.equal(res.body.streak.current, 0);
  assert.ok(res.body.badges.toEarn.length > 0);
  assert.match(res.body.today, /^\d{4}-\d{2}-\d{2}$/);
});

test("leaderboard: three tabs anyone can read, usernames only", async () => {
  for (const tab of ["week", "all", "streak"]) {
    const res = await api.get(`/api/leaderboard?tab=${tab}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.tab, tab);
    assert.equal(res.body.me, null);
    assert.ok(res.body.rows.length <= 50);
    for (const r of res.body.rows) {
      assert.deepEqual(Object.keys(r).sort(), ["me", "rank", "username", "value"]);
    }
    const ranks = res.body.rows.map((r) => r.rank);
    assert.deepEqual(ranks, [...ranks].sort((a, b) => a - b));
  }
  const bad = await api.get("/api/leaderboard?tab=nope");
  assert.equal(bad.body.tab, "week");
});

test("settings need an account and a true or false", async () => {
  const guest = await api.patch("/api/me/settings", { body: { hideFromLeaderboards: true } });
  assert.equal(guest.status, 401);
  if (skip) return;
  const bad = await api.patch("/api/me/settings", { token: user.token, body: { hideFromLeaderboards: "yes" } });
  assert.equal(bad.status, 400);
});

test("a user with points is ranked by points earned, not their balance", { skip }, async () => {
  // switching the setting clears the cached boards, so the new points show
  const on = await api.patch("/api/me/settings", { token: user.token, body: { hideFromLeaderboards: false } });
  assert.equal(on.status, 200);
  for (const tab of ["week", "all"]) {
    const res = await api.get(`/api/leaderboard?tab=${tab}`, { token: user.token });
    assert.equal(res.body.me.value, 100);
    assert.ok(res.body.me.rank >= 1);
    const row = res.body.rows.find((r) => r.username === user.username);
    if (row) assert.equal(row.me, true);
  }
  const streak = await api.get("/api/leaderboard?tab=streak", { token: user.token });
  assert.deepEqual(streak.body.me, { rank: null, value: 0 });
});

test("hide me: off every board, and /me says so", { skip }, async () => {
  const off = await api.patch("/api/me/settings", { token: user.token, body: { hideFromLeaderboards: true } });
  assert.deepEqual(off.body, { hideFromLeaderboards: true });
  const me = await api.get("/api/auth/me", { token: user.token });
  assert.equal(me.body.user.hideFromLeaderboards, true);
  for (const tab of ["week", "all"]) {
    const res = await api.get(`/api/leaderboard?tab=${tab}`, { token: user.token });
    assert.deepEqual(res.body.me, { hidden: true });
    assert.ok(!res.body.rows.some((r) => r.username === user.username));
  }
  // others can't see them either
  const anon = await api.get("/api/leaderboard?tab=all");
  assert.ok(!anon.body.rows.some((r) => r.username === user.username));
  await api.patch("/api/me/settings", { token: user.token, body: { hideFromLeaderboards: false } });
});

test("progress as a user: points by week and where they came from", { skip }, async () => {
  const res = await api.get("/api/progress", { token: user.token });
  assert.equal(res.status, 200);
  assert.equal(res.body.viewer, "user");
  const p = res.body.points;
  assert.equal(p.balance, 50);
  assert.equal(p.earned, 100);
  assert.equal(p.spent, 50);
  assert.equal(p.weeks.length, 8);
  assert.equal(p.weeks.at(-1).earned, 100);
  assert.equal(p.from.practice, 25);
  assert.equal(p.from.daily, 75);
});

test("the data export includes the new tables", { skip }, async () => {
  const res = await api.get("/api/account/export", { token: user.token });
  assert.equal(res.status, 200);
  for (const k of ["skillReps", "points", "dailyAnswers", "dailyCompletions", "streakEvents", "badges"]) {
    assert.ok(Array.isArray(res.body[k]), k);
  }
  assert.equal(res.body.points.length, 3);
  assert.equal(res.body.profile.hide_from_leaderboards, false);
});
