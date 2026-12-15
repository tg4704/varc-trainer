// The discussion under each daily (MVP_PLAN.md §3.11): who can read it,
// posting and replying, reports that hide a post, the hourly limit, and the
// admin queue.
//
// Needs DATABASE_URL and JWT_SECRET (local or staging): the test makes its
// own users and a daily set for a day long past, and removes them after.
// Against production only the read-only checks run.
"use strict";

const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("crypto");
const { api } = require("../support/apiClient");
const { hasDb, query, mintToken } = require("../support/fixtures");
const { closeDb } = require("../support/db");

// Discussions are switched off for now (R1, 15 Dec), so this whole file is skipped.
const OFF = true;
const skip = OFF || !hasDb() || !process.env.JWT_SECRET;
// a random day in 2001, so runs never share a thread
const DAY = `2001-${String(1 + crypto.randomInt(12)).padStart(2, "0")}-${String(1 + crypto.randomInt(28)).padStart(2, "0")}`;
let madeDay = false;
const users = {}; // name -> { id, token }

async function makeUser(name, role = "user") {
  const tag = `qa_disc_${name}_${crypto.randomBytes(3).toString("hex")}`;
  const row = await query(
    "INSERT INTO users (username, email, password_hash, role, email_verified) VALUES ($1, $2, 'x', $3, 1) RETURNING id",
    [tag, `${tag}@qatest.local`, role]
  );
  const id = row.rows[0].id;
  users[name] = { id, username: tag, token: mintToken(id) };
}

before(async () => {
  if (skip) return;
  const items = [0, 1, 2].map((slot) => ({ slot, section: ["qa", "dilr", "varc"][slot], skillId: "qa-squares" }));
  const ins = await query(
    "INSERT INTO daily_challenges (date, items_json) VALUES ($1::date, $2) ON CONFLICT (date) DO NOTHING RETURNING date",
    [DAY, JSON.stringify(items)]
  );
  madeDay = ins.rowCount > 0;
  for (const n of ["asha", "ben", "chen", "dev"]) await makeUser(n);
  await makeUser("mod", "admin");
});

after(async () => {
  if (!skip) {
    const ids = Object.values(users).map((u) => u.id);
    if (ids.length) await query("DELETE FROM users WHERE id = ANY($1::int[])", [ids]);
    if (madeDay) await query("DELETE FROM daily_challenges WHERE date = $1::date", [DAY]);
  }
  await closeDb();
});

const as = (name) => ({ token: users[name].token });
const post = (name, body) => api.post(`/api/discuss/${DAY}`, { ...as(name), body });
const thread = (name) => api.get(`/api/discuss/${DAY}`, as(name));

test("guests can't read a thread, and the count says why", { skip }, async () => {
  const res = await api.get("/api/discuss/2026-12-12");
  assert.ok([401, 404].includes(res.status));
  const bad = await api.get("/api/discuss/not-a-date");
  assert.equal(bad.status, 400);
  const future = await api.get("/api/discuss/2999-01-01/count");
  assert.equal(future.status, 404);
});

test("a guest sees the count but not the thread", { skip }, async () => {
  const c = await api.get(`/api/discuss/${DAY}/count`);
  assert.equal(c.status, 200);
  assert.deepEqual({ open: c.body.open, reason: c.body.reason }, { open: false, reason: "login" });
  const t = await api.get(`/api/discuss/${DAY}`);
  assert.equal(t.status, 401);
  assert.equal(t.body.reason, "login");
});

test("posting, replying and the checks on both", { skip }, async () => {
  const p = await post("asha", { body: "  Grid first.\n\n\n\nThen the sure cells.  ", slot: 1 });
  assert.equal(p.status, 201);
  users.asha.post = p.body.id;

  const r = await post("ben", { body: "Same here.", parentId: p.body.id });
  assert.equal(r.status, 201);
  // a reply to a reply goes under the same top-level post
  const rr = await post("chen", { body: "Me too.", parentId: r.body.id });
  assert.equal(rr.status, 201);
  // a double tap doesn't post twice
  const dup = await post("ben", { body: "Same here.", parentId: p.body.id });
  assert.equal(dup.status, 200);
  assert.equal(dup.body.id, r.body.id);

  assert.equal((await post("ben", { body: "   " })).status, 400);
  assert.equal((await post("ben", { body: "x".repeat(1001) })).status, 400);
  assert.equal((await post("ben", { body: "hi", slot: 3 })).status, 400);
  assert.equal((await post("ben", { body: "hi", parentId: 999999999 })).status, 404);

  const t = await thread("dev");
  assert.equal(t.status, 200);
  assert.equal(t.body.today, false);
  assert.equal(t.body.items.length, 3);
  assert.equal(t.body.count, 3);
  const top = t.body.posts.find((x) => x.id === p.body.id);
  assert.equal(top.body, "Grid first.\n\nThen the sure cells.");
  assert.equal(top.slot, 1);
  assert.equal(top.author, users.asha.username);
  assert.equal(top.mine, false);
  assert.deepEqual(top.replies.map((x) => x.body), ["Same here.", "Me too."]);
  // usernames only: no ids or emails
  assert.deepEqual(Object.keys(top).sort(), ["author", "body", "createdAt", "id", "mine", "replies", "reported", "slot", "state"]);
});

test("three reports hide a post from everyone but its author", { skip }, async () => {
  const p = await post("dev", { body: "cheap watches at example dot com" });
  const id = p.body.id;
  users.dev.post = id;
  assert.equal((await api.post(`/api/discuss/posts/${id}/report`, { ...as("dev"), body: { reason: "spam" } })).status, 400);
  assert.equal((await api.post(`/api/discuss/posts/${id}/report`, { ...as("asha"), body: { reason: "nope" } })).status, 400);
  const reports = [];
  for (const n of ["asha", "asha", "ben", "chen"]) {
    reports.push((await api.post(`/api/discuss/posts/${id}/report`, { ...as(n), body: { reason: "spam" } })).body.hidden);
  }
  // asha's second report counts once, so it's chen's that hides it
  assert.deepEqual(reports, [false, false, false, true]);

  const other = (await thread("asha")).body.posts.find((x) => x.id === id);
  assert.equal(other.state, "hidden");
  assert.equal(other.body, null);
  assert.equal(other.reported, true);
  const mine = (await thread("dev")).body.posts.find((x) => x.id === id);
  assert.equal(mine.body, "cheap watches at example dot com");
});

test("the admin queue: list, delete, restore", { skip }, async () => {
  assert.equal((await api.get("/api/admin/discussion", as("asha"))).status, 403);
  const id = users.dev.post;
  const hidden = await api.get("/api/admin/discussion?filter=hidden", as("mod"));
  assert.equal(hidden.status, 200);
  const row = hidden.body.posts.find((x) => Number(x.id) === id);
  assert.ok(row, "the hidden post is in the queue");
  assert.equal(row.reports.length, 3);

  assert.equal((await api.post(`/api/admin/discussion/${id}/restore`, as("mod"))).status, 200);
  const back = (await thread("asha")).body.posts.find((x) => x.id === id);
  assert.equal(back.state, "ok");
  assert.equal(back.reported, false); // reports are cleared on restore

  assert.equal((await api.post(`/api/admin/discussion/${id}/delete`, as("mod"))).status, 200);
  assert.ok(!(await thread("asha")).body.posts.some((x) => x.id === id));
  assert.equal((await api.post(`/api/admin/discussion/${id}/delete`, as("mod"))).status, 404);
});

test("deleting your own post", { skip }, async () => {
  const id = users.asha.post;
  assert.equal((await api.delete(`/api/discuss/posts/${id}`, as("ben"))).status, 403);
  assert.equal((await api.delete(`/api/discuss/posts/${id}`, as("asha"))).status, 200);
  // it had replies, so it keeps its place, emptied
  const p = (await thread("ben")).body.posts.find((x) => x.id === id);
  assert.equal(p.state, "deleted");
  assert.equal(p.body, null);
  assert.equal(p.author, null);
  assert.equal(p.replies.length, 2);
  // and an admin can't bring it back
  assert.equal((await api.post(`/api/admin/discussion/${id}/restore`, as("mod"))).status, 409);
});

test("ten posts an hour, then a wait", { skip }, async () => {
  const before = (await thread("chen")).body.limits.postsLeft;
  for (let i = 0; i < before; i++) {
    assert.equal((await post("chen", { body: `post ${i}` })).status, 201);
  }
  const over = await post("chen", { body: "one too many" });
  assert.equal(over.status, 429);
  assert.ok(over.body.nextPostAt);
  assert.equal((await thread("chen")).body.limits.postsLeft, 0);
});

test("your posts are in your data export", { skip }, async () => {
  const res = await api.get("/api/account/export", as("ben"));
  assert.equal(res.status, 200);
  assert.ok(res.body.discussionPosts.some((x) => x.body === "Same here."));
  // ben's report went when the admin restored that post
  assert.ok(Array.isArray(res.body.reportsMade));
});

// R1: a thread for each Weekly Sprint, and the list of every thread.
// Two made-up Sprints: one still open (now inside its window), one closed.
const SPR = { open: null, closed: null };
const sprintDay = (y) => `${y}-${String(1 + crypto.randomInt(12)).padStart(2, "0")}-${String(1 + crypto.randomInt(28)).padStart(2, "0")}`;
async function makeSprint(date, opensAgoH, closesInH) {
  const items = Array.from({ length: 12 }, (_, i) => ({ section: ["qa", "dilr", "varc"][i % 3], skillId: "qa-squares" }));
  const r = await query(
    `INSERT INTO sprints (sprint_date, opens_at, closes_at, items_json)
     VALUES ($1::date, NOW() - ($2 || ' hours')::interval, NOW() + ($3 || ' hours')::interval, $4) RETURNING id`,
    [date, String(opensAgoH), String(closesInH), JSON.stringify(items)]
  );
  return { id: r.rows[0].id, date };
}
const sprintThread = (who, date) => api.get(`/api/discuss/sprint/${date}`, who ? as(who) : {});

test("Sprint threads: shut while it's open unless you've handed in, open to all after", { skip }, async () => {
  // a fresh user for the posts here: the earlier tests use up chen's ten an hour
  await makeUser("eve");
  SPR.open = await makeSprint(sprintDay(2003), 2, 10);
  SPR.closed = await makeSprint(sprintDay(2004), 30, -6);
  try {
    // while it's open: asha hasn't entered, ben is mid-way, eve has handed in
    let r = await sprintThread("asha", SPR.open.date);
    assert.equal(r.status, 403);
    assert.equal(r.body.reason, "unfinished");
    await query("INSERT INTO sprint_entries (sprint_id, user_id, deadline_at) VALUES ($1, $2, NOW() + INTERVAL '10 minutes')", [SPR.open.id, users.ben.id]);
    assert.equal((await sprintThread("ben", SPR.open.date)).status, 403);
    await query("INSERT INTO sprint_entries (sprint_id, user_id, deadline_at, submitted_at) VALUES ($1, $2, NOW(), NOW())", [SPR.open.id, users.eve.id]);
    r = await sprintThread("eve", SPR.open.date);
    assert.equal(r.status, 200);
    assert.equal(r.body.kind, "sprint");
    assert.equal(r.body.items.length, 12);
    assert.equal(r.body.sprintId, SPR.open.id);

    // a post tagged with question 10, and a reply; a slot past 11 is refused
    const p = await api.post(`/api/discuss/sprint/${SPR.open.date}`, { ...as("eve"), body: { body: "Q10 was a trap.", slot: 9 } });
    assert.equal(p.status, 201);
    assert.equal((await api.post(`/api/discuss/sprint/${SPR.open.date}`, { ...as("eve"), body: { body: "x", slot: 12 } })).status, 400);
    // a reply can't cross into another thread
    const daily = await post("asha", { body: "A post on the daily." });
    const cross = await api.post(`/api/discuss/sprint/${SPR.open.date}`, { ...as("eve"), body: { body: "Wrong place", parentId: daily.body.id } });
    assert.equal(cross.status, 404);
    // guests: the count only
    assert.equal((await sprintThread(null, SPR.open.date)).status, 401);
    const count = await api.get(`/api/discuss/sprint/${SPR.open.date}/count`);
    assert.equal(count.status, 200);
    assert.equal(count.body.count, 1);
    assert.equal(count.body.open, false);

    // once it's closed, anyone signed in can read it
    assert.equal((await sprintThread("dev", SPR.closed.date)).status, 200);
    // a day with no Sprint
    assert.equal((await sprintThread("dev", "2001-01-01")).status, 404);

    // the list of threads shows both Sprints, with the lock for this person
    const hub = await api.get("/api/discuss", as("asha"));
    assert.equal(hub.status, 200);
    const o = hub.body.sprints.find((s) => s.id === SPR.open.id);
    const c = hub.body.sprints.find((s) => s.id === SPR.closed.id);
    // the made-up Sprints are years back, so they may fall off a long list
    if (o) assert.equal(o.lock, "unfinished");
    if (c) assert.equal(c.lock, null);
    assert.ok(Array.isArray(hub.body.days));
    const guestHub = await api.get("/api/discuss");
    assert.equal(guestHub.status, 200);
    assert.equal(guestHub.body.loggedIn, false);
    assert.ok(guestHub.body.days.every((d) => d.lock === "login"));
  } finally {
    await query("DELETE FROM sprints WHERE id = ANY($1::int[])", [[SPR.open?.id, SPR.closed?.id].filter(Boolean)]);
  }
});
