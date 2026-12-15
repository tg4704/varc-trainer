// Written DILR sets (16 Dec, docs/DILR_CLUE_STUDY.md §6). Levelled skills
// whose questions are written by hand, not made by code: each set has a
// level from 1 to 5 and is stored in the items table like a bank item
// (seed key "dilrw:<skill>:<key>", difficulty "L1" to "L5"), so an admin can
// read it and switch it off on the Items page. A drill at level n serves the
// student's unseen sets at that level first (bank.pickItem); the code
// generator is only a fallback for a level with no written sets.
//
// Every set carries a `verify()` that works its answer out by brute force
// from the clues, written as code. written.test.js runs them all, so a set
// whose answer key is wrong can't ship.
"use strict";

const BY_SKILL = {
  "dilr-grid": require("./grid"),
  "dilr-minmax": require("./minmax"),
  "dilr-arrange": require("./arrange"),
  "dilr-cases": require("./cases"),
  "dilr-certainty": require("./certainty"),
};

const WRITTEN = new Set(Object.keys(BY_SKILL));
const PREFIX = "dilrw:";

function writtenSets(skillId) {
  return BY_SKILL[skillId]?.sets || [];
}

function writtenPars(skillId) {
  return BY_SKILL[skillId]?.pars || null;
}

// Rows for the items table.
function writtenItems() {
  const out = [];
  for (const [skillId, mod] of Object.entries(BY_SKILL)) {
    for (const s of mod.sets) {
      out.push({
        skill_id: skillId,
        difficulty: `L${s.level}`,
        format: s.format,
        payload: s.prompt,
        answer: s.answer,
        explanation: s.explanation,
        source: "authored",
        pyq_ref: null,
        seed_key: `${PREFIX}${skillId}:${s.key}`,
      });
    }
  }
  return out;
}

module.exports = { WRITTEN, PREFIX, writtenSets, writtenPars, writtenItems, BY_SKILL };
