// Unit tests run with `npm run test:unit` (node:test, no server or DB needed).
const test = require("node:test");
const assert = require("node:assert/strict");
const { toIntId, PG_INT_MAX } = require("./ids");

test("toIntId accepts positive integers as numbers and digit strings", () => {
  assert.equal(toIntId(1), 1);
  assert.equal(toIntId("42"), 42);
  assert.equal(toIntId(" 7 "), 7);
  assert.equal(toIntId(PG_INT_MAX), PG_INT_MAX);
});

test("toIntId rejects anything that isn't a positive 32-bit integer", () => {
  for (const bad of [0, -1, 1.5, NaN, Infinity, PG_INT_MAX + 1, "abc", "12abc", "1e5", "-1", " ", "", null, undefined, {}, []]) {
    assert.equal(toIntId(bad), null, `expected null for ${JSON.stringify(bad)}`);
  }
});

test("toIntId rejects digit strings that overflow Postgres int4", () => {
  // parseInt would turn this into 1e21, which passes Number.isInteger.
  assert.equal(toIntId("999999999999999999999"), null);
  assert.equal(toIntId(String(PG_INT_MAX + 1)), null);
});
