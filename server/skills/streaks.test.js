// Streak maths (MVP_PLAN.md §3.7, §3.8). Pure functions only, no DB.
const test = require("node:test");
const assert = require("node:assert/strict");
const { compute, gapSince, coversGap, repairable, week, addDays, weekday, istToday } = require("./streakMath");

const T = "2026-12-12"; // a Saturday
const days = ({ done = [], frozen = [], repaired = [], boughtOn = [] } = {}) => ({
  done: new Set(done),
  frozen: new Set(frozen),
  repaired: new Set(repaired),
  boughtOn,
});
const back = (n) => addDays(T, -n);

test("date helpers", () => {
  assert.equal(addDays("2026-12-31", 1), "2027-01-01");
  assert.equal(addDays("2024-03-01", -1), "2024-02-29");
  assert.equal(weekday("2026-12-07"), 0); // Monday
  assert.equal(weekday(T), 5); // Saturday
  assert.equal(istToday(new Date("2026-12-12T18:40:00Z")), "2026-12-13"); // past IST midnight
  assert.equal(istToday(new Date("2026-12-12T18:20:00Z")), "2026-12-12");
});

test("no days, no streak", () => {
  assert.deepEqual(compute(days(), T), { current: 0, longest: 0, todayDone: false, runStart: null });
});

test("today not done yet doesn't break a streak", () => {
  const s = compute(days({ done: [back(1), back(2), back(3)] }), T);
  assert.equal(s.current, 3);
  assert.equal(s.todayDone, false);
  assert.equal(s.runStart, back(3));
});

test("today done counts", () => {
  const s = compute(days({ done: [T, back(1)] }), T);
  assert.equal(s.current, 2);
  assert.equal(s.todayDone, true);
});

test("a missed yesterday breaks it", () => {
  const s = compute(days({ done: [back(2), back(3)] }), T);
  assert.equal(s.current, 0);
  assert.equal(s.longest, 2);
});

test("frozen and repaired days bridge without counting", () => {
  const s = compute(days({ done: [T, back(2), back(4)], frozen: [back(1)], repaired: [back(3)] }), T);
  assert.equal(s.current, 3);
  assert.equal(s.runStart, back(4));
});

test("longest comes from history", () => {
  const s = compute(days({ done: [T, back(10), back(11), back(12), back(13)] }), T);
  assert.equal(s.current, 1);
  assert.equal(s.longest, 4);
});

test("gapSince lists the missed days up to yesterday", () => {
  assert.deepEqual(gapSince(days({ done: [back(3)] }), T), [back(2), back(1)]);
  assert.deepEqual(gapSince(days({ done: [back(1)] }), T), []);
  assert.deepEqual(gapSince(days(), T), []);
});

test("a freeze covers a missed day only if bought before it", () => {
  const before = days({ done: [back(2)], boughtOn: [back(5)] });
  assert.equal(coversGap([back(1)], before), true);
  const after = days({ done: [back(2)], boughtOn: [T] });
  assert.equal(coversGap([back(1)], after), false);
});

test("freezes must cover the whole gap", () => {
  const one = days({ done: [back(3)], boughtOn: [back(5)] });
  assert.equal(coversGap([back(2), back(1)], one), false);
  const two = days({ done: [back(3)], boughtOn: [back(5), back(5)] });
  assert.equal(coversGap([back(2), back(1)], two), true);
});

test("used freezes aren't counted again", () => {
  const d = days({ done: [back(5)], frozen: [back(4)], boughtOn: [back(9)] });
  assert.equal(coversGap([back(3)], d), false);
});

test("repair: only yesterday, only if the day before counted", () => {
  const r = repairable(days({ done: [back(2), back(3)] }), T);
  assert.deepEqual(r, { date: back(1), cost: 100, streak: 2 });
  assert.equal(repairable(days({ done: [back(1)] }), T), null); // nothing missed
  assert.equal(repairable(days({ done: [back(3)] }), T), null); // two days missed
  assert.equal(repairable(days(), T), null);
});

test("week runs Monday to Sunday with each day's state", () => {
  const w = week(days({ done: [back(5), T], frozen: [back(4)] }), T);
  assert.equal(w.length, 7);
  assert.equal(w[0].date, "2026-12-07");
  assert.deepEqual(
    w.map((d) => d.state),
    ["done", "frozen", "missed", "missed", "missed", "done", "future"]
  );
  const w2 = week(days(), T);
  assert.equal(w2[5].state, "today");
});
