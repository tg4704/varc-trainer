// Generated items, remembered for a while (M6). An item is rebuilt from its
// seed whenever someone answers it, and a level 5 DILR puzzle takes up to a
// tenth of a second to make, so the last few hundred are kept. Generators
// are deterministic, so a cached item is the same item the seed would make.
const { makeRng } = require("../lib/rng");

const MAX = 500;
const items = new Map();

function generateItem(gen, level, seed) {
  const key = `${gen.id}:${level}:${seed}`;
  const hit = items.get(key);
  if (hit) {
    // a Map keeps insertion order: move it to the back, the newest end
    items.delete(key);
    items.set(key, hit);
    return hit;
  }
  const item = gen.generate(level, makeRng(seed));
  items.set(key, item);
  if (items.size > MAX) items.delete(items.keys().next().value);
  return item;
}

module.exports = { generateItem, MAX, _items: items };
