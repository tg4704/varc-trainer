// The items written in code (Tricks, DILR sets, VARC) and the bank skills
// they make playable. Kept apart from bank.js so code that only needs the
// list (the sitemap) doesn't load the database layer.
"use strict";

const { items: trickItems } = require("./tricks");
const { setItems } = require("./dilr/sets/items");
const { varcItems } = require("./varc/items");
const { writtenItems } = require("./dilr/written");

const codeItems = () => [...trickItems(), ...setItems(), ...varcItems(), ...writtenItems()];
// Spot the trap is built from the Drills questions table, not from code.
const SEEDED_SKILLS = new Set([...codeItems().map((i) => i.skill_id), "varc-trap"]);

module.exports = { codeItems, SEEDED_SKILLS };
