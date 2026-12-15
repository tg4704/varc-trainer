const test = require("node:test");
const assert = require("node:assert/strict");
const s = require("./sharpness");

const NOW = Date.parse("2026-12-16T12:00:00Z");
const DAY = 24 * 60 * 60 * 1000;
const ago = (days) => new Date(NOW - days * DAY);
const rep = (correct, timeMs, minsAgo = 1) => ({ correct, timeMs, at: new Date(NOW - minsAgo * 60000) });

test("freshness: not at the top means no rust clock", () => {
  assert.equal(s.freshness(false, ago(1), NOW), null);
});

test("freshness: fresh under 5 days, due on days 5 and 6, rusty from 7", () => {
  const at = (d) => s.freshness(true, ago(d), NOW);
  assert.deepEqual(at(0), { state: "fresh", days: 0, rustyIn: 7 });
  assert.equal(at(4.9).state, "fresh");
  assert.deepEqual(at(5), { state: "due", days: 5, rustyIn: 2 });
  assert.equal(at(6.9).state, "due");
  assert.deepEqual(at(7), { state: "rusty", days: 7, rustyIn: 0 });
  assert.equal(at(40).state, "rusty");
});

test("freshness: a top skill with no date counts as rusty", () => {
  assert.deepEqual(s.freshness(true, null, NOW), { state: "rusty", days: null, rustyIn: 0 });
});

test("passesCheck: 5 recent answers, 4 right, median inside par", () => {
  const good = [rep(true, 3000), rep(true, 3500), rep(false, 4000), rep(true, 2000), rep(true, 3900)];
  assert.equal(s.passesCheck(good, 4, NOW), true);
  // only 4 answers so far
  assert.equal(s.passesCheck(good.slice(0, 4), 4, NOW), false);
  // 3 right isn't enough
  assert.equal(s.passesCheck([rep(false, 1), rep(false, 1), rep(true, 1), rep(true, 1), rep(true, 1)], 4, NOW), false);
  // median over par
  assert.equal(s.passesCheck([rep(true, 5000), rep(true, 5000), rep(true, 5000), rep(true, 1000), rep(true, 1000)], 4, NOW), false);
  // one of the five is older than a day, so it isn't one sitting
  assert.equal(s.passesCheck([...good.slice(0, 4), rep(true, 1000, 25 * 60)], 4, NOW), false);
  // only the newest five count
  assert.equal(s.passesCheck([...good, rep(false, 9e6), rep(false, 9e6)], 4, NOW), true);
});

test("isSharp: 10 answers, 9 right, median at or under 70% of par", () => {
  const fast = Array.from({ length: 10 }, (_, i) => rep(i !== 3, 2800));
  assert.equal(s.isSharp(fast, 4), true); // 2.8s is 70% of 4s
  assert.equal(s.isSharp(fast.slice(0, 9), 4), false);
  assert.equal(s.isSharp(fast.map((r) => ({ ...r, timeMs: 2900 })), 4), false);
  assert.equal(s.isSharp(fast.map((r, i) => ({ ...r, correct: i > 1 })), 4), false); // 8 of 10
});

test("keepSharpList: rusty first (longest rusty first), then due, fresh left out, at most 3", () => {
  const e = (id, days) => ({ id, fresh: s.freshness(true, days == null ? null : ago(days), NOW) });
  const list = s.keepSharpList([e("a", 2), e("b", 5), e("c", 9), e("d", 6), e("e", 30), e("f", null)], 3);
  assert.deepEqual(list.map((x) => x.id), ["f", "e", "c"]);
  assert.deepEqual(s.keepSharpList([e("b", 5), e("d", 6), e("a", 1)]).map((x) => x.id), ["d", "b"]);
});
