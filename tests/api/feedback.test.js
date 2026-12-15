// Feedback, problem reports and the skill gym admin (MVP_PLAN.md §3.15,
// M13): the feedback tab as a guest, the one-time question, reporting a
// question you answered (and not someone else's), the funnel marks on a
// guest, and the admin inbox, reports, items, daily schedule and funnel.
//
// Needs DATABASE_URL and JWT_SECRET (local or staging): it makes users and
// guests and deletes them afterwards. Guests' feedback is limited to 20 in
// 10 minutes per IP, and one run sends about 8, so running this file three
// times in 10 minutes gets a 429; restart the server to clear the count.
"use strict";

const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const { api, withRateLimitRetry } = require("../support/apiClient");
const { hasDb, query, mintToken } = require("../support/fixtures");
const { closeDb } = require("../support/db");

const skip = !hasDb() || !process.env.JWT_SECRET;
const users = {};
const guests = [crypto.randomUUID(), crypto.randomUUID(), crypto.randomUUID()];
const asGuest = (n) => ({ headers: { "X-Guest-Id": guests[n] } });
const as = (n) => ({ token: users[n].token });

async function makeUser(name, role = "user", hash = "x") {
  const tag = `qa_fb_${name}_${crypto.randomBytes(3).toString("hex")}`;
  const row = await query(
    "INSERT INTO users (username, email, password_hash, role, email_verified) VALUES ($1, $2, $3, $4, 1) RETURNING id",
    [tag, `${tag}@qatest.local`, hash, role]
  );
  users[name] = { id: row.rows[0].id, token: mintToken(row.rows[0].id), username: tag };
}

before(async () => {
  if (skip) return;
  await makeUser("asha");
  await makeUser("boss", "admin");
  await makeUser("cara", "user", bcrypt.hashSync("feedback-test-1", 4));
});

after(async () => {
  if (!skip) {
    const ids = Object.values(users).map((u) => u.id);
    await query("DELETE FROM guests WHERE id = ANY($1::uuid[])", [guests]).catch(() => {});
    if (ids.length) await query("DELETE FROM users WHERE id = ANY($1::int[])", [ids]);
  }
  await closeDb();
});

// a guest answers one Mental Gym question and gets its rep id back
async function guestRep(n) {
  const q = await api.post("/api/drill/qa-squares/next", { ...asGuest(n), body: {} });
  assert.equal(q.status, 200);
  const a = await api.post("/api/drill/answer", { ...asGuest(n), body: { token: q.body.token, response: { value: 1 }, timeMs: 4000 } });
  assert.equal(a.status, 200);
  return a.body.repId;
}

test("a guest sends feedback; the path is cleaned and the skill worked out from it", { skip }, async () => {
  const res = await api.post("/api/feedback", {
    ...asGuest(0),
    body: { route: "/drill/qa-squares/result?email=a@b.c#x", rating: 4, body: "  Quick and clear  ", contact: "me@x.in" },
  });
  assert.equal(res.status, 201);
  const row = (await query("SELECT * FROM feedback WHERE id = $1", [res.body.id])).rows[0];
  assert.equal(row.route, "/drill/qa-squares/result");
  assert.equal(row.skill_id, "qa-squares");
  assert.equal(row.body, "Quick and clear");
  assert.equal(row.guest_id, guests[0]);
  assert.equal(row.user_id, null);

  const empty = await api.post("/api/feedback", { ...asGuest(0), body: { route: "/" } });
  assert.equal(empty.status, 400);
  const nobody = await api.post("/api/feedback", { body: { rating: 3 } });
  assert.equal(nobody.status, 400, "no guest id and no account: nobody to file it under");
});

test("the come-back question is answered once per person", { skip }, async () => {
  assert.equal((await api.get("/api/feedback/comeback", as("asha"))).body.answered, false);
  const one = await api.post("/api/feedback", { ...as("asha"), body: { kind: "comeback", body: "More DILR sets" } });
  assert.equal(one.status, 201);
  const two = await api.post("/api/feedback", { ...as("asha"), body: { kind: "comeback", body: "Again" } });
  assert.equal(two.status, 200);
  assert.equal(two.body.already, true);
  assert.equal((await api.get("/api/feedback/comeback", as("asha"))).body.answered, true);
  const n = await query("SELECT COUNT(*)::int AS n FROM feedback WHERE user_id = $1 AND kind = 'comeback'", [users.asha.id]);
  assert.equal(n.rows[0].n, 1);
});

test("report a problem: only on a question you answered, once per answer", { skip }, async () => {
  const repId = await guestRep(0);
  const g = (await query("SELECT first_rep_at FROM guests WHERE id = $1", [guests[0]])).rows[0];
  assert.ok(g.first_rep_at, "the guest's first answer is marked for the funnel");

  const bad = await api.post("/api/items/flag", { ...asGuest(0), body: { repId, reason: "other" } });
  assert.equal(bad.status, 400, "'something else' needs a note");
  const first = await api.post("/api/items/flag", { ...asGuest(0), body: { repId, reason: "wrong", note: "I got 1" } });
  assert.equal(first.status, 201);
  const again = await api.post("/api/items/flag", { ...asGuest(0), body: { repId, reason: "typo" } });
  assert.equal(again.status, 200);
  assert.equal(again.body.updated, true);
  const row = (await query("SELECT * FROM item_flags WHERE rep_id = $1", [repId])).rows[0];
  assert.equal(row.reason, "typo");
  assert.equal(row.skill_id, "qa-squares");
  assert.ok(row.level >= 1 && row.seed != null, "a made-up question is kept as its level and seed");

  const theirs = await api.post("/api/items/flag", { ...asGuest(1), body: { repId, reason: "typo" } });
  assert.equal(theirs.status, 404, "someone else's answer can't be reported");
  const mine = await api.post("/api/items/flag", { ...as("asha"), body: { repId, reason: "typo" } });
  assert.equal(mine.status, 404);
});

test("a login wall is marked on the guest once", { skip }, async () => {
  const one = await api.post("/api/me/wall", { ...asGuest(1), body: { why: "answers" } });
  assert.equal(one.body.noted, true);
  const two = await api.post("/api/me/wall", { ...asGuest(1), body: { why: "limit" } });
  assert.equal(two.body.noted, false);
  const odd = await api.post("/api/me/wall", { ...asGuest(0), body: { why: "nonsense" } });
  assert.equal(odd.body.noted, false);
  const g = (await query("SELECT walled_at, wall_why FROM guests WHERE id = $1", [guests[1]])).rows[0];
  assert.ok(g.walled_at);
  assert.equal(g.wall_why, "answers");
  const user = await api.post("/api/me/wall", { ...as("asha"), body: { why: "answers" } });
  assert.equal(user.body.noted, false, "signed-in people aren't walled");
});

test("only admins see the skill gym admin", { skip }, async () => {
  for (const path of ["/api/admin/feedback", "/api/admin/item-flags", "/api/admin/funnel", "/api/admin/items", "/api/admin/daily-schedule", "/api/admin/sprints"]) {
    assert.equal((await api.get(path, as("asha"))).status, 403, path);
    assert.equal((await api.get(path)).status, 401, path);
  }
});

test("admin: the inbox, marking read, and a report with its question", { skip }, async () => {
  const inbox = await api.get("/api/admin/feedback?status=all", as("boss"));
  assert.equal(inbox.status, 200);
  const mine = inbox.body.rows.find((r) => r.body === "Quick and clear");
  assert.ok(mine, "the guest's note is in the inbox");
  assert.equal(mine.skillName, "Squares and roots");
  assert.equal(mine.guest, true);
  const read = await api.post(`/api/admin/feedback/${mine.id}/read`, { ...as("boss"), body: { read: true } });
  assert.equal(read.status, 200);
  const unread = await api.get("/api/admin/feedback?status=unread", as("boss"));
  assert.ok(!unread.body.rows.some((r) => r.id === mine.id));

  const flags = await api.get("/api/admin/item-flags?status=open", as("boss"));
  const f = flags.body.rows.find((r) => r.note === "I got 1" || (r.skillId === "qa-squares" && r.from.startsWith("Guest")));
  assert.ok(f, "the report is in the open list");
  assert.ok(f.question.text, "with the question rebuilt from its seed");
  assert.ok(f.question.answerText);
  const off = await api.post(`/api/admin/item-flags/${f.id}/resolve`, { ...as("boss"), body: { resolution: "turned_off" } });
  assert.equal(off.status, 400, "a made-up question can't be switched off");
  const ok = await api.post(`/api/admin/item-flags/${f.id}/resolve`, { ...as("boss"), body: { resolution: "invalid" } });
  assert.equal(ok.status, 200);
  const row = (await query("SELECT status, resolution, resolved_by FROM item_flags WHERE id = $1", [f.id])).rows[0];
  assert.deepEqual([row.status, row.resolution, row.resolved_by], ["resolved", "invalid", users.boss.id]);
  assert.equal((await api.post(`/api/admin/item-flags/${f.id}/reopen`, as("boss"))).status, 200);
});

test("admin: a bank question switched off stays off and can come back", { skip }, async () => {
  const list = await api.get("/api/admin/items?skill=varc-jumble&status=active", as("boss"));
  assert.equal(list.status, 200);
  const id = list.body.rows[0].id;
  assert.equal((await api.post(`/api/admin/items/${id}/active`, { ...as("boss"), body: { active: false } })).status, 200);
  let row = (await query("SELECT is_active, turned_off_at, turned_off_by FROM items WHERE id = $1", [id])).rows[0];
  assert.equal(row.is_active, false);
  assert.ok(row.turned_off_at);
  assert.equal(row.turned_off_by, users.boss.id);
  const detail = await api.get(`/api/admin/items/${id}`, as("boss"));
  assert.equal(detail.body.item.active, false);
  assert.equal((await api.post(`/api/admin/items/${id}/active`, { ...as("boss"), body: { active: true } })).status, 200);
  row = (await query("SELECT is_active, turned_off_at FROM items WHERE id = $1", [id])).rows[0];
  assert.equal(row.is_active, true);
  assert.equal(row.turned_off_at, null);
});

test("admin: change a coming day's question, then put it back", { skip }, async () => {
  const sched = await api.get("/api/admin/daily-schedule", as("boss"));
  assert.equal(sched.status, 200);
  const today = sched.body.today;
  const future = sched.body.days.find((d) => d.when === "future" && !d.saved);
  assert.ok(future, "a coming day that isn't saved yet");
  const qaChoice = sched.body.choices[0].find((c) => c.kind === "levelled" && !future.items.some((i) => i.skillId === c.id));

  const refused = await api.post(`/api/admin/daily-schedule/${today}/slot/0`, { ...as("boss"), body: { skillId: qaChoice.id, level: qaChoice.levels[0] } });
  assert.equal(refused.status, 400, "today's set is already out");
  const wrongPlace = await api.post(`/api/admin/daily-schedule/${future.date}/slot/2`, { ...as("boss"), body: { skillId: qaChoice.id, level: qaChoice.levels[0] } });
  assert.equal(wrongPlace.status, 400, "a QA skill can't take the VARC place");

  const set = await api.post(`/api/admin/daily-schedule/${future.date}/slot/0`, { ...as("boss"), body: { skillId: qaChoice.id, level: qaChoice.levels[0] } });
  assert.equal(set.status, 200);
  const day = set.body.days.find((d) => d.date === future.date);
  assert.equal(day.changed, true);
  assert.equal(day.items[0].skillId, qaChoice.id);
  assert.equal(day.items[0].level, qaChoice.levels[0]);

  const back = await api.delete(`/api/admin/daily-schedule/${future.date}`, as("boss"));
  assert.equal(back.status, 200);
  assert.equal(back.body.days.find((d) => d.date === future.date).saved, false);
});

test("admin: the funnel counts guests and walls", { skip }, async () => {
  const f = await api.get("/api/admin/funnel?days=7", as("boss"));
  assert.equal(f.status, 200);
  assert.equal(f.body.series.length, 7);
  assert.ok(f.body.cohort.guests >= 2);
  assert.ok(f.body.cohort.tried >= 1);
  assert.ok(f.body.wall.shown >= 1);
  assert.ok(f.body.wall.byWhy.some((w) => w.why === "answers"));
  assert.ok(f.body.feedback.recent >= 2);
  // the 8 most-played skills this week; which ones depends on what else ran
  assert.ok(f.body.topSkills.length >= 1 && f.body.topSkills.length <= 8);
  assert.ok(f.body.topSkills.every((s) => s.skillId && s.name && s.reps >= 1));
});

test("a guest's feedback and reports move to the account when they sign in", { skip }, async () => {
  const fb = await api.post("/api/feedback", { ...asGuest(2), body: { rating: 5, body: "Before I signed in" } });
  assert.equal(fb.status, 201);
  const repId = await guestRep(2);
  const flag = await api.post("/api/items/flag", { ...asGuest(2), body: { repId, reason: "confusing" } });
  assert.equal(flag.status, 201);

  const login = await withRateLimitRetry(() =>
    api.post("/api/auth/login", { ...asGuest(2), body: { identifier: users.cara.username, password: "feedback-test-1" } })
  );
  assert.equal(login.status, 200);

  const f = (await query("SELECT user_id, guest_id FROM feedback WHERE id = $1", [fb.body.id])).rows[0];
  assert.deepEqual([f.user_id, f.guest_id], [users.cara.id, null]);
  const r = (await query("SELECT user_id, guest_id FROM item_flags WHERE id = $1", [flag.body.id])).rows[0];
  assert.deepEqual([r.user_id, r.guest_id], [users.cara.id, null]);
  const g = (await query("SELECT merged_at FROM guests WHERE id = $1", [guests[2]])).rows[0];
  assert.ok(g.merged_at, "the guest is marked as signed in, for the funnel");
});
