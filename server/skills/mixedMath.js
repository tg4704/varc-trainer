// The rules for mixed sets, with no database.
//
//   - Ten questions from the skills you've mastered, in no particular order
//     of skill, so you have to see what each one is before you start.
//   - One clock for all ten. Each question brings its par (15 seconds at the
//     least, since you're reading and typing too), and the step sets how much
//     of that total you get.
//   - Eight right in time clears the step and opens the next one.
"use strict";

const SIZE = 10;
const NEED = 8;
const MIN_SKILLS = 3; // mastered skills needed before sets open
const MIN_SEC = 15;
// the share of the total par you get at each step
const PACE = [1.2, 1, 0.85, 0.7, 0.6];
const STEPS = PACE.length;
const STEP_POINTS = 15; // the first time a step is cleared
// at most this many from a section when others can fill in: these are long
const MOST = { dilr: 3, varc: 4, qa: 10 };

const clockSec = (pars, step) =>
  Math.ceil((pars.reduce((a, p) => a + Math.max(MIN_SEC, p), 0) * PACE[step - 1]) / 15) * 15;

// Which skill each question comes from. `pool` is shuffled already. Every
// skill is used once before any is used twice, and the section caps give way
// only when there's nothing else to use.
function choose(pool, size = SIZE) {
  const out = [];
  const used = new Map();
  const inSection = (s) => out.filter((x) => x.section === s).length;
  while (out.length < size && pool.length) {
    const least = (list) => list.reduce((a, s) => ((used.get(s.id) || 0) < (used.get(a.id) || 0) ? s : a));
    const free = pool.filter((s) => inSection(s.section) < MOST[s.section]);
    const s = least(free.length ? free : pool);
    used.set(s.id, (used.get(s.id) || 0) + 1);
    out.push(s);
  }
  return out;
}

module.exports = { SIZE, NEED, MIN_SKILLS, PACE, STEPS, STEP_POINTS, clockSec, choose };
