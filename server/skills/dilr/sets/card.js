// The skill page's write-up for Set selection (M7). The two lists of signs
// come from schema.js, the same text the answers quote, so they can't drift.
const { SIGNALS } = require("./schema");
const { SETS } = require("./sets");
const { SKILL, PEEK } = require("./items");

const sentence = (t) => `${t[0].toUpperCase()}${t.slice(1)}.`;
const signs = (ease) => Object.values(SIGNALS).filter((s) => s.ease === ease).map((s) => sentence(s.text));

function setSelectCard(skillId) {
  if (skillId !== SKILL) return null;
  return {
    kind: "guide",
    intro:
      "In a real DILR section there isn't time for every set. Spend the first few minutes reading all of them, then start with the two that will give you marks fastest. This skill trains that first read.",
    sections: [
      { h: "Signs a set is quick to start", items: signs(true) },
      { h: "Signs a set will eat your time", items: signs(false) },
      {
        h: "How to do it",
        ordered: true,
        items: [
          "Give each set about a minute. Read the setup, glance at the data, and read the question stems without solving them.",
          "Weigh the signs on each side. A set with a clue that fixes a position and options to check against usually beats a shorter set that splits into cases.",
          "Start with the two quickest, and come back to a third only if there's time left.",
          "If a set you picked is still going nowhere after five minutes, leave it and move to the next one.",
        ],
      },
    ],
    note: `There are ${SETS.length} sets, written for Graspr in the style of CAT DILR. A rate question shows one set for ${PEEK} seconds and asks how you'd take it. A pick question shows four and asks for the two you'd start with.`,
  };
}

const hasSetSelectCard = (skillId) => skillId === SKILL;

module.exports = { setSelectCard, hasSetSelectCard };
