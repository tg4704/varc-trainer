// Every written DILR set: its answer key matches what the checker works out
// from the clues, its figures are well formed, and its copy follows the
// house rules (no dashes standing in for punctuation).
"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { BY_SKILL, writtenItems } = require("./index");
const { figureProblem } = require("../../figures");
const { check, answerText } = require("../../formats");

const all = Object.entries(BY_SKILL).flatMap(([skill, m]) => m.sets.map((s) => ({ skill, s })));

test("written sets: answer keys match the checker", () => {
  for (const { skill, s } of all) {
    const v = s.verify();
    const label = `${skill}/${s.key}`;
    if (v.unique && v.solutions !== null) assert.equal(v.solutions, 1, `${label}: ${v.solutions} solutions`);
    const want = s.format === "mcq" ? [s.answer.index] : s.format === "buckets" ? s.answer.buckets : s.answer.indices;
    if (s.format === "buckets") {
      assert.ok(v.cases >= 2, `${label}: a certainty set needs at least two cases open, has ${v.cases}`);
      assert.ok(new Set(want).size >= 2, `${label}: every statement lands in the same box`);
    }
    v.indices.forEach((got, k) => {
      if (got !== null) assert.equal(got, want[k], `${label}: question ${k + 1} checker says ${got}, key says ${want[k]}`);
    });
  }
});

test("written sets: shapes, figures, levels and keys", () => {
  const seen = new Set();
  for (const { skill, s } of all) {
    const label = `${skill}/${s.key}`;
    assert.ok(!seen.has(label), `${label}: duplicate key`);
    seen.add(label);
    assert.ok([1, 2, 3, 4, 5].includes(s.level), `${label}: level`);
    const p = s.prompt;
    if (p.figure) assert.equal(figureProblem(p.figure), null, `${label}: ${figureProblem(p.figure)}`);
    const figs = s.format === "mcq" ? [p.optionFigs] : (p.questions || []).map((q) => q.optionFigs);
    for (const list of figs) for (const f of list || []) assert.equal(figureProblem(f), null, `${label}: option ${figureProblem(f)}`);
    if (s.format === "multi") {
      p.questions.forEach((q, k) => {
        assert.ok(q.options.length >= 2 && q.options.length <= 6, `${label}: q${k + 1} options`);
        assert.equal(new Set(q.options).size, q.options.length, `${label}: q${k + 1} repeated option`);
        if (q.optionFigs) assert.equal(q.optionFigs.length, q.options.length, `${label}: q${k + 1} pictures`);
      });
    }
    if (s.format === "buckets") {
      assert.ok(p.statements.length >= 3 && p.statements.length <= 6, `${label}: statements`);
      assert.equal(new Set(p.statements).size, p.statements.length, `${label}: repeated statement`);
    }
    const response = s.format === "mcq" ? { index: s.answer.index } : s.format === "buckets" ? { buckets: s.answer.buckets } : { indices: s.answer.indices };
    const right = check(s.format, s.answer, response);
    assert.equal(right.ok, true, `${label}: the key doesn't check as right`);
    assert.ok(answerText(s.format, p, s.answer), `${label}: answer text`);
    assert.ok(Array.isArray(s.explanation) && s.explanation.length, `${label}: working`);
  }
});

test("written sets: no em or en dashes in anything a student reads", () => {
  for (const { skill, s } of all) {
    const text = JSON.stringify([s.prompt, s.explanation]);
    assert.ok(!/[–—]/.test(text), `${skill}/${s.key}: has a dash`);
  }
});

test("written sets: rows for the items table", () => {
  const rows = writtenItems();
  assert.equal(rows.length, all.length);
  for (const r of rows) {
    assert.match(r.seed_key, /^dilrw:dilr-[a-z]+:[a-z0-9-]+$/);
    assert.match(r.difficulty, /^L[1-5]$/);
  }
});
