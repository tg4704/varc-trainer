// Ways to cheat or get into someone else's account, each of which worked
// until 23 Dec 2026. Local or staging only: it needs the database to make
// throwaway accounts, and deletes them afterwards.
"use strict";

const { test, after } = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const { api, withRateLimitRetry } = require("../support/apiClient");
const { hasDb, query, closeDb } = require("../support/db");
const { mintToken } = require("../support/fixtures");

const skip = !hasDb() || !process.env.JWT_SECRET;
const users = [];
const guests = [];
const today = () => new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);

async function makeUser({ verified = 1, password = null } = {}) {
  const name = `qa_${crypto.randomBytes(5).toString("hex")}`;
  const hash = password ? await bcrypt.hash(password, 4) : null;
  const r = await query(
    "INSERT INTO users (username, email, password_hash, email_verified) VALUES ($1, $2, $3, $4) RETURNING id",
    [name, `${name}@qatest.local`, hash, verified]
  );
  const id = r.rows[0].id;
  users.push(id);
  return { id, name, email: `${name}@qatest.local`, token: mintToken(id) };
}

function makeGuest() {
  const id = crypto.randomUUID();
  guests.push(id);
  return id;
}

// Signs in by email code, putting a known code in place of an emailed one.
async function codeLogin(user, guest) {
  const key = crypto.createHash("sha256").update(`graspr-login-code:${process.env.JWT_SECRET}`).digest();
  const hash = crypto.createHmac("sha256", key).update(`${user.email}|123456`).digest("hex");
  await query(
    "INSERT INTO otp_tokens (user_id, email, token_hash, purpose, expires_at) VALUES (NULL, $1, $2, 'login', NOW() + INTERVAL '10 minutes')",
    [user.email, hash]
  );
  return withRateLimitRetry(() =>
    api.post("/api/auth/email/verify", { body: { email: user.email, code: "123456" }, headers: guest ? { "X-Guest-Id": guest } : {} })
  );
}

const balance = async (user) => (await api.get("/api/me/summary", { token: user.token })).body.points.balance;

after(async () => {
  if (hasDb()) {
    await query("DELETE FROM users WHERE id = ANY($1::int[])", [users]).catch(() => {});
    await query("DELETE FROM guests WHERE id = ANY($1::uuid[])", [guests]).catch(() => {});
    await query("DELETE FROM otp_tokens WHERE email LIKE 'qa\\_%@qatest.local'").catch(() => {});
  }
  await closeDb();
});

test("a daily question can't be answered as practice, which would show its answer", { skip }, async () => {
  const u = await makeUser();
  const q = await api.post("/api/daily/start", { token: u.token, body: { slot: 0 } });
  assert.equal(q.status, 200);
  for (const response of [{ index: 0 }, { value: "1" }, { yes: true }, { indices: [0, 0, 0] }, { buckets: [0, 0, 0] }]) {
    const r = await api.post("/api/drill/answer", { token: u.token, body: { token: q.body.token, response } });
    assert.equal(r.status, 400);
    assert.equal(r.body.answer, undefined);
  }
});

test("registering someone's email first doesn't give you their account", { skip }, async () => {
  const victim = await makeUser({ verified: 0, password: "attackerpass1" });
  const old = victim.token;
  const inn = await codeLogin(victim);
  assert.equal(inn.status, 200);
  assert.equal((await api.get("/api/auth/me", { token: inn.body.token })).status, 200);
  const attack = await withRateLimitRetry(() => api.post("/api/auth/login", { body: { identifier: victim.email, password: "attackerpass1" } }));
  assert.equal(attack.status, 401);
  assert.equal((await api.get("/api/auth/me", { token: old })).status, 401);
});

test("changing the password logs out everywhere else", { skip }, async () => {
  const u = await makeUser({ password: "oldpassword1" });
  const r = await api.patch("/api/auth/password", { token: u.token, body: { currentPassword: "oldpassword1", newPassword: "newpassword1" } });
  assert.equal(r.status, 200);
  assert.equal((await api.get("/api/auth/me", { token: u.token })).status, 401, "the old login ends");
  assert.equal((await api.get("/api/auth/me", { token: r.body.token })).status, 200, "this browser gets a new one");
});

test("logging in from a new guest again and again doesn't pay twice", { skip }, async () => {
  const u = await makeUser();
  const seen = [];
  for (let i = 0; i < 2; i++) {
    const g = makeGuest();
    await query("INSERT INTO guests (id) VALUES ($1)", [g]);
    await query("INSERT INTO daily_completions (guest_id, date, correct_count) VALUES ($1, $2, 3)", [g, today()]);
    await query("INSERT INTO points_ledger (guest_id, delta, reason, ref) VALUES ($1, 15, 'daily', $2), ($1, 5, 'level_up', 'qa-squares:L2')", [g, today()]);
    await query("INSERT INTO points_ledger (guest_id, delta, reason, ref) SELECT $1, 1, 'rep', 'rep:x' || n FROM generate_series(1, 30) n", [g]);
    assert.equal((await codeLogin(u, g)).status, 200);
    seen.push(await balance(u));
  }
  // 15 + 5 + 30, then only 10 more practice points before the cap of 40
  assert.deepEqual(seen, [50, 60]);
});

test("an answer that claims to have taken no time gets the server's time", { skip }, async () => {
  const u = await makeUser();
  const q = await api.post("/api/drill/qa-squares/next", { token: u.token, body: {} });
  await new Promise((r) => setTimeout(r, 1200));
  const a = await api.post("/api/drill/answer", { token: u.token, body: { token: q.body.token, response: { value: "1" }, timeMs: 0 } });
  assert.equal(a.status, 200);
  assert.ok(a.body.timeMs >= 1200, `saved as ${a.body.timeMs} ms`);
});

test("reset clears the streak and the badges too", { skip }, async () => {
  const u = await makeUser();
  await query("INSERT INTO daily_completions (user_id, date, correct_count) VALUES ($1, $2, 3)", [u.id, today()]);
  await query("INSERT INTO user_badges (user_id, badge_id) VALUES ($1, 'first-daily')", [u.id]);
  assert.equal((await api.get("/api/me/summary", { token: u.token })).body.streak.current, 1);
  assert.equal((await api.delete("/api/account/reset", { token: u.token })).status, 200);
  const s = (await api.get("/api/me/summary", { token: u.token })).body;
  assert.equal(s.streak.current, 0);
  assert.equal(s.badges.length, 0);
});

test("an account that was given a plan can be deleted, and the record stays without a name", { skip }, async () => {
  const u = await makeUser();
  const p = await query(
    "INSERT INTO payments (user_id, tier, months, period, amount_inr, provider, status) VALUES ($1, 'inference', 1, 'manual', 0, 'manual', 'captured') RETURNING id",
    [u.id]
  );
  assert.equal((await api.delete("/api/account", { token: u.token })).status, 200);
  const row = await query("SELECT user_id FROM payments WHERE id = $1", [p.rows[0].id]);
  assert.equal(row.rows[0].user_id, null);
  await query("DELETE FROM payments WHERE id = $1", [p.rows[0].id]);
});

test("Keep sharp days count on the streak board", { skip }, async () => {
  const u = await makeUser();
  for (const n of [0, 1, 2])
    await query("INSERT INTO sharp_checks (user_id, skill_id, date, was) VALUES ($1, 'qa-squares', $2::date - $3::int, 'due')", [u.id, today(), n]);
  // the board is kept for a minute; switching "hide me" on and off rebuilds it
  await api.patch("/api/me/settings", { token: u.token, body: { hideFromLeaderboards: true } });
  await api.patch("/api/me/settings", { token: u.token, body: { hideFromLeaderboards: false } });
  const b = await api.get("/api/leaderboard?tab=streak", { token: u.token });
  assert.equal(b.body.me.value, 3);
});
