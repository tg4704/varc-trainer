// The generator contract (MVP_PLAN.md §3.5, §4.1), checked for every
// generator the registry knows about: 5 positive pars with L1 matching the
// registry, only typed or yes/no formats at rapid levels, well-formed
// prompts and answers, short keys, explanations in the right shape, and the
// same item from the same seed (the server rebuilds items from their seed to
// check answers). M6 adds the multi and buckets formats and figures
// (figures.js). A slow generator (the DILR puzzles) can ask for fewer seeds
// here with `contractSeeds`; its own test file goes deeper.
const test = require("node:test");
const assert = require("node:assert/strict");
const { SKILLS, generatorFor, isRapid } = require("../registry");
const { check, FORMATS } = require("../formats");
const { makeRng } = require("../../lib/rng");
const { figureProblem } = require("../figures");

const SEEDS = 200;
const BAD_COPY = /\b(crucial|key|leverage|delve|simply)\b|note that|!|undefined|NaN|Infinity|\bnull\b|\[object|—|–/i;
const asShown = (v) => String(Math.round(v * 100) / 100);

const withGenerators = SKILLS.filter((s) => s.kind === "levelled" && generatorFor(s.id));

test("the registry has generators to check", () => {
  assert.ok(withGenerators.length >= 2);
});

for (const skill of withGenerators) {
  const gen = generatorFor(skill.id);

  test(`${skill.id}: id and pars`, () => {
    assert.equal(gen.id, skill.id);
    assert.equal(typeof gen.generate, "function");
    assert.ok(Array.isArray(gen.pars) && gen.pars.length === 5, "five pars");
    for (const p of gen.pars) assert.ok(Number.isFinite(p) && p > 0, `par ${p}`);
    assert.equal(gen.pars[0], skill.par, "the registry's par is the L1 par");
  });

  const seeds = gen.contractSeeds || SEEDS;
  test(`${skill.id}: ${seeds} items per level keep the contract`, () => {
    for (let level = 1; level <= 5; level++) {
      const rapid = isRapid(skill, level);
      for (let seed = 1; seed <= seeds; seed++) {
        const label = `${skill.id} L${level} seed ${seed}`;
        const item = gen.generate(level, makeRng(seed));
        assert.deepEqual(gen.generate(level, makeRng(seed)), item, `${label}: same seed, same item`);

        assert.ok(FORMATS.includes(item.format), `${label}: format ${item.format}`);
        if (rapid) assert.ok(["tita-number", "yes-no"].includes(item.format), `${label}: rapid fire is typed or yes/no`);

        assert.ok(typeof item.key === "string" && item.key.length >= 1 && item.key.length <= 40, `${label}: key "${item.key}"`);

        assert.ok(Array.isArray(item.explanation) && item.explanation.length > 0, `${label}: explanation`);
        let marked = 0;
        for (const part of item.explanation) {
          const isHl = part && typeof part === "object" && Object.keys(part).length === 1 && typeof part.hl === "string";
          assert.ok(typeof part === "string" || isHl, `${label}: explanation part ${JSON.stringify(part)}`);
          const text = isHl ? part.hl : part;
          if (isHl) marked++;
          assert.ok(text.length > 0, `${label}: empty explanation part`);
          assert.doesNotMatch(text, BAD_COPY, `${label}: "${text}"`);
        }
        assert.equal(marked, 1, `${label}: one highlighted line`);

        const { format, prompt, answer } = item;
        assert.ok(prompt && typeof prompt.text === "string" && prompt.text.length > 0, `${label}: prompt text`);
        if (prompt.figure !== undefined) {
          const why = figureProblem(prompt.figure);
          assert.equal(why, null, `${label}: figure ${why}`);
        }
        if (prompt.optionFigs !== undefined) {
          assert.ok(format === "mcq" && prompt.optionFigs.length === prompt.options.length, `${label}: one picture per option`);
          for (const f of prompt.optionFigs) assert.equal(figureProblem(f), null, `${label}: option picture ${figureProblem(f)}`);
        }
        // nothing in the prompt gives the answer away by name
        assert.doesNotMatch(JSON.stringify(prompt), /"(answer|correct|isCorrect)"/, `${label}: answer in the prompt`);
        if (format === "tita-number") {
          assert.ok(Number.isFinite(answer.value), `${label}: value`);
          if (!Number.isInteger(answer.value)) assert.ok(answer.tol > 0, `${label}: a decimal answer needs a tolerance`);
          if (answer.tol !== undefined) assert.ok(answer.tol >= 0 && answer.tol < 1, `${label}: tol`);
          if (prompt.suffix !== undefined) assert.equal(typeof prompt.suffix, "string", `${label}: suffix`);
          if (prompt.sentence !== undefined) assert.equal(typeof prompt.sentence, "boolean", `${label}: sentence`);
          const right = asShown(answer.value);
          assert.ok(right.length <= 12, `${label}: ${right} doesn't fit the 12-character box`);
          assert.equal(check(format, answer, { value: right }).ok, true, `${label}: ${right} should count as right`);
          assert.equal(check(format, answer, { value: String(answer.value + 1) }).ok, false, `${label}: off by one should be wrong`);
        } else if (format === "yes-no") {
          assert.equal(typeof answer.yes, "boolean", `${label}: answer.yes`);
          assert.ok(typeof prompt.yes === "string" && typeof prompt.no === "string" && prompt.yes !== prompt.no, `${label}: labels`);
          assert.equal(check(format, answer, { yes: answer.yes }).ok, true);
          assert.equal(check(format, answer, { yes: !answer.yes }).ok, false);
        } else if (format === "multi") {
          const qs = prompt.questions;
          assert.ok(Array.isArray(qs) && qs.length >= 1 && qs.length <= 3, `${label}: 1 to 3 questions`);
          assert.equal(answer.indices.length, qs.length, `${label}: an answer per question`);
          qs.forEach((q, k) => {
            assert.ok(typeof q.text === "string" && q.text.length > 0, `${label}: question ${k + 1} text`);
            assert.ok(Array.isArray(q.options) && q.options.length >= 2 && q.options.length <= 4, `${label}: question ${k + 1} options`);
            assert.equal(new Set(q.options).size, q.options.length, `${label}: question ${k + 1} options repeat`);
            assert.ok(Number.isInteger(answer.indices[k]) && answer.indices[k] < q.options.length, `${label}: question ${k + 1} index`);
          });
          assert.equal(check(format, answer, { indices: answer.indices }).ok, true);
          const off = answer.indices.map((i, k) => (k === 0 ? (i + 1) % qs[0].options.length : i));
          assert.equal(check(format, answer, { indices: off }).ok, false, `${label}: one wrong part makes it wrong`);
        } else if (format === "buckets") {
          assert.ok(Array.isArray(prompt.statements) && prompt.statements.length >= 2 && prompt.statements.length <= 5, `${label}: statements`);
          assert.ok(Array.isArray(prompt.buckets) && prompt.buckets.length >= 2 && prompt.buckets.length <= 4, `${label}: buckets`);
          assert.equal(answer.buckets.length, prompt.statements.length, `${label}: a bucket per statement`);
          for (const b of answer.buckets) assert.ok(Number.isInteger(b) && b >= 0 && b < prompt.buckets.length, `${label}: bucket ${b}`);
          assert.equal(check(format, answer, { buckets: answer.buckets }).ok, true);
          const off = answer.buckets.map((b, k) => (k === 0 ? (b + 1) % prompt.buckets.length : b));
          assert.equal(check(format, answer, { buckets: off }).ok, false);
        } else {
          const { options } = prompt;
          assert.ok(Array.isArray(options) && options.length >= 2 && options.length <= 4, `${label}: 2 to 4 options`);
          for (const o of options) assert.ok(typeof o === "string" && o.length > 0, `${label}: option ${o}`);
          assert.equal(new Set(options).size, options.length, `${label}: options repeat`);
          assert.ok(Number.isInteger(answer.index) && answer.index >= 0 && answer.index < options.length, `${label}: index`);
          assert.equal(check(format, answer, { index: answer.index }).ok, true);
          assert.equal(check(format, answer, { index: (answer.index + 1) % options.length }).ok, false);
        }
      }
    }
  });
}
