"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const D = require("./discussMath");

test("cleanBody trims, drops control characters and squeezes blank lines", () => {
  assert.deepEqual(D.cleanBody("  hi\r\n\r\n\r\n\r\nthere \n"), { body: "hi\n\nthere" });
  assert.deepEqual(D.cleanBody("a\u0000b‮c​d"), { body: "abcd" });
  assert.ok(D.cleanBody("   ").error);
  assert.ok(D.cleanBody(42).error);
  assert.ok(D.cleanBody("x".repeat(1001)).error);
  assert.deepEqual(D.cleanBody("x".repeat(1000)), { body: "x".repeat(1000) });
});

test("nextPostAt: free until 10 in an hour, then an hour after the oldest that counts", () => {
  const now = Date.parse("2026-12-13T10:00:00Z");
  const times = (n) => Array.from({ length: n }, (_, i) => new Date(now - (50 - i) * 60000).toISOString());
  assert.equal(D.nextPostAt(times(9), now), null);
  // 10 posts, the oldest 50 minutes ago: free again in 10 minutes
  assert.equal(D.nextPostAt(times(10), now).toISOString(), "2026-12-13T10:10:00.000Z");
});

const row = (o) => ({ parent_id: null, slot: null, hidden_at: null, deleted_at: null, created_at: "t", ...o });

test("buildThread nests replies and hides what it should", () => {
  const rows = [
    row({ id: 1, user_id: 7, username: "asha", body: "first" }),
    row({ id: 2, user_id: 8, username: "ben", body: "nasty", hidden_at: "t" }),
    row({ id: 3, user_id: 9, username: "chen", body: "", deleted_at: "t" }),
    row({ id: 4, user_id: 7, username: "asha", body: "gone", deleted_at: "t" }),
    row({ id: 5, parent_id: 1, user_id: 8, username: "ben", body: "reply" }),
    row({ id: 6, parent_id: 3, user_id: 7, username: "asha", body: "to a deleted post" }),
    row({ id: 7, parent_id: 1, user_id: 9, username: "chen", body: "x", deleted_at: "t" }),
  ];
  const t = D.buildThread(rows, 8, new Set([1]));
  // the deleted post with no replies (4) is dropped; the one with a reply (3) stays
  assert.deepEqual(t.map((p) => p.id), [1, 2, 3]);
  assert.equal(t[0].reported, true);
  assert.deepEqual(t[0].replies.map((r) => r.id), [5]);
  assert.equal(t[0].replies[0].mine, true);
  // ben wrote the hidden post, so he still sees its text
  assert.equal(t[1].state, "hidden");
  assert.equal(t[1].body, "nasty");
  assert.equal(t[2].state, "deleted");
  assert.equal(t[2].author, null);
  assert.equal(t[2].body, null);
  // to anyone else the hidden post has no text
  const other = D.buildThread(rows, 7);
  assert.equal(other[1].body, null);
  assert.equal(other[1].mine, false);
  assert.equal(D.countVisible(other), 3);
});
