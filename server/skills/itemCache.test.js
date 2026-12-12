const test = require("node:test");
const assert = require("node:assert/strict");
const { generateItem, MAX, _items } = require("./itemCache");

const calls = [];
const gen = { id: "fake", generate: (level, rng) => (calls.push(level), { level, n: rng.int(0, 1e9) }) };

test("the same seed gives the same item, made once", () => {
  calls.length = 0;
  const a = generateItem(gen, 2, 42);
  const b = generateItem(gen, 2, 42);
  assert.equal(a, b);
  assert.equal(calls.length, 1);
  assert.notDeepEqual(generateItem(gen, 3, 42), a, "level is part of the key");
});

test("keeps at most MAX items, dropping the least recently used", () => {
  _items.clear();
  generateItem(gen, 1, 0);
  for (let s = 1; s < MAX; s++) generateItem(gen, 1, s);
  generateItem(gen, 1, 0); // touch the oldest
  generateItem(gen, 1, MAX); // one over: seed 1 goes, not seed 0
  assert.equal(_items.size, MAX);
  assert.ok(_items.has("fake:1:0"));
  assert.ok(!_items.has("fake:1:1"));
});
