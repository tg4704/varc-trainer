// A small seeded random number generator (mulberry32). Generated items are
// rebuilt from their seed when the answer comes in (MVP_PLAN.md §3.5), so the
// same seed must always give the same item: never use Math.random in a
// generator, always the rng passed in.
const crypto = require("crypto");

function makeRng(seed) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const rng = {
    next,
    // whole number in [lo, hi], both ends included
    int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    chance: (p) => next() < p,
    // Fisher-Yates on a copy
    shuffle: (arr) => {
      const out = arr.slice();
      for (let i = out.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [out[i], out[j]] = [out[j], out[i]];
      }
      return out;
    },
  };
  return rng;
}

// A fresh 32-bit seed for a new item.
const newSeed = () => crypto.randomInt(0, 2 ** 32 - 1);

module.exports = { makeRng, newSeed };
