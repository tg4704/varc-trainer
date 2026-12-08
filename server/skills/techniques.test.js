// Technique cards (techniques.js): every generated skill has one, with a
// level-by-level method and worked examples its generator really makes.
const test = require("node:test");
const assert = require("node:assert/strict");
const { SKILLS, generatorFor } = require("./registry");
const { CARDS, techniqueFor, findItem } = require("./techniques");

const BAD_COPY = /—|–|\bcrucial\b|\bdelve\b|\bsimply\b|\bleverage\b|!/i;
const words = (s) => s.split(/\s+/).filter(Boolean).length;
const generated = SKILLS.filter((s) => s.kind === "levelled" && generatorFor(s.id));

test("every skill with a generator has a card, and every card has a skill", () => {
  for (const s of generated) assert.ok(CARDS[s.id], `${s.id} has no technique card`);
  for (const id of Object.keys(CARDS)) assert.ok(generatorFor(id), `card for ${id}, which has no generator`);
});

for (const skill of generated) {
  const gen = generatorFor(skill.id);
  const card = CARDS[skill.id];

  test(`${skill.id}: five levels of plain copy`, () => {
    assert.equal(card.levels.length, 5);
    assert.ok(card.intro && !BAD_COPY.test(card.intro), `intro: ${card.intro}`);
    for (const [i, l] of card.levels.entries()) {
      for (const field of ["title", "how"]) {
        assert.ok(typeof l[field] === "string" && l[field].trim(), `L${i + 1} ${field}`);
        assert.ok(!BAD_COPY.test(l[field]), `L${i + 1} ${field}: ${l[field]}`);
      }
      assert.ok(words(l.how) <= 60, `L${i + 1} how is ${words(l.how)} words`);
      assert.ok(l.ex.length >= 1 && l.ex.length <= 2, `L${i + 1} has ${l.ex.length} examples`);
    }
  });

  test(`${skill.id}: every worked example is an item the generator makes`, () => {
    card.levels.forEach((l, i) => {
      for (const key of l.ex) assert.ok(findItem(gen, i + 1, key), `L${i + 1} ${key} not found`);
    });
  });

  test(`${skill.id}: the card as served`, () => {
    const t = techniqueFor(skill, gen);
    assert.equal(t.levels.length, 5);
    t.levels.forEach((l, i) => {
      assert.equal(l.level, i + 1);
      assert.equal(l.par, gen.pars[i]);
      assert.equal(l.examples.length, card.levels[i].ex.length);
      for (const e of l.examples) {
        assert.ok(e.text && e.answer, `L${i + 1} example text and answer`);
        assert.ok(Array.isArray(e.working) && e.working.length, `L${i + 1} example working`);
        assert.equal(typeof e.sum, "boolean");
      }
    });
    assert.equal(techniqueFor(skill, gen), t, "built once, then cached");
  });
}

test("no card for a skill without one", () => {
  const bank = SKILLS.find((s) => s.kind === "bank");
  assert.equal(techniqueFor(bank, null), null);
});
