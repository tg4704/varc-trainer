const { test } = require("node:test");
const assert = require("node:assert/strict");
const { repTime } = require("./repTime");

test("a normal claim is used as it is, even when the question was fetched early", () => {
  assert.equal(repTime(4200, 30000), 4200);
});
test("nobody answers in no time: the server's clock stands", () => {
  assert.equal(repTime(0, 3500), 3500);
  assert.equal(repTime(299, 3500), 3500);
  assert.equal(repTime(undefined, 3500), 3500);
});
test("it can't take longer than the question has existed", () => {
  assert.equal(repTime(90000, 5000), 6000);
});
test("where the question shows at once, the two clocks have to agree", () => {
  assert.equal(repTime(20000, 24000, { maxGapMs: 10000 }), 20000);
  assert.equal(repTime(1000, 60000, { maxGapMs: 10000 }), 60000);
});
