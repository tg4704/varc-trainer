// Guest data unseen for 60 days is deleted (server/lib/guestSweep.js; the
// Privacy Policy promises it). One guest is backdated to 61 days, one stays
// fresh, and a third signed in long ago and must be kept for the funnel.
"use strict";

const { test, after } = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const { api } = require("../support/apiClient");
const { hasDb } = require("../support/fixtures");
const { query, closeDb } = require("../support/db");

const skip = !hasDb();
const [stale, fresh, merged] = [crypto.randomUUID(), crypto.randomUUID(), crypto.randomUUID()];
const asGuest = (id) => ({ headers: { "X-Guest-Id": id } });
const { purgeStaleGuests } = require("../../server/lib/guestSweep");
const runner = { run: (sql, params) => query(sql, params) };

after(async () => {
  if (!skip) await query("DELETE FROM guests WHERE id = ANY($1::uuid[])", [[stale, fresh, merged]]).catch(() => {});
  await closeDb();
});

async function answerOne(id) {
  const q = await api.post("/api/drill/qa-percent-chains/next", { ...asGuest(id), body: {} });
  assert.equal(q.status, 200);
  const a = await api.post("/api/drill/answer", { ...asGuest(id), body: { token: q.body.token, response: { value: 1 }, timeMs: 4000 } });
  assert.equal(a.status, 200);
}

test("a guest unseen for 60 days is deleted with their answers; others stay", { skip }, async () => {
  for (const id of [stale, fresh, merged]) await answerOne(id);
  await query("UPDATE guests SET last_seen_at = NOW() - INTERVAL '61 days' WHERE id = ANY($1::uuid[])", [[stale, merged]]);
  await query("UPDATE guests SET merged_at = NOW() - INTERVAL '61 days' WHERE id = $1", [merged]);

  const n = await purgeStaleGuests(60, runner);
  assert.ok(n >= 1);

  const left = (await query("SELECT id FROM guests WHERE id = ANY($1::uuid[])", [[stale, fresh, merged]])).rows.map((r) => r.id);
  assert.ok(!left.includes(stale), "the stale guest should be gone");
  assert.ok(left.includes(fresh), "a guest seen today stays");
  assert.ok(left.includes(merged), "a guest who signed in stays, for the funnel");
  const reps = await query("SELECT COUNT(*)::int AS n FROM reps WHERE guest_id = $1", [stale]);
  assert.equal(reps.rows[0].n, 0, "their answers go with them");
});
