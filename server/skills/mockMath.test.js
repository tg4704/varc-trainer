"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const M = require("./mockMath");
const map = require("./mockMap");
const { getSkill } = require("./registry");

test("every topic and reason points to real skills", () => {
  for (const t of map.TOPICS) {
    assert.ok(t.skills.length, t.key);
    for (const s of t.skills) assert.ok(getSkill(s), `${t.key}: ${s}`);
    assert.ok(t.key.startsWith(`${t.section}-`), t.key);
  }
  for (const r of map.REASONS) for (const list of Object.values(r.adds || {})) for (const s of list) assert.ok(getSkill(s), `${r.key}: ${s}`);
});

test("the mock: series, name, date and optional scores", () => {
  const ok = M.cleanMock({ series: "aimcat", name: "  AIMCAT\u0000 2612 ", takenOn: "2026-12-13", scores: { overall: { score: "71.5", percentile: 88.42 }, qa: { score: "" }, dilr: {} } }, "2026-12-14");
  assert.deepEqual(ok.mock, { series: "aimcat", name: "AIMCAT 2612", takenOn: "2026-12-13", scores: { overall: { score: 71.5, percentile: 88.42 } } });
  assert.match(M.cleanMock({ series: "nope", name: "x", takenOn: "2026-12-13" }, "2026-12-14").error, /series/);
  assert.match(M.cleanMock({ series: "cl", name: " ", takenOn: "2026-12-13" }, "2026-12-14").error, /name/);
  assert.match(M.cleanMock({ series: "cl", name: "x", takenOn: "2026-12-15" }, "2026-12-14").error, /future/);
  assert.match(M.cleanMock({ series: "cl", name: "x", takenOn: "13/12/2026" }, "2026-12-14").error, /date/);
  assert.match(M.cleanMock({ series: "cl", name: "x", takenOn: "2026-12-13", scores: { varc: { percentile: 101 } } }, "2026-12-14").error, /percentile/);
});

test("rows: blanks dropped, unreached defaults to slow, bad rows refused", () => {
  const r = M.cleanItems([
    { section: "qa", topic: "qa-number", outcome: "wrong", reason: "slip", timeSec: "95" },
    { section: "qa", topic: "", outcome: "wrong" },
    { section: "dilr", topic: "dilr-di", outcome: "unreached" },
  ]);
  assert.deepEqual(r.items, [
    { section: "qa", topic: "qa-number", outcome: "wrong", reason: "slip", timeSec: 95, qty: 1 },
    { section: "dilr", topic: "dilr-di", outcome: "unreached", reason: "slow", timeSec: null, qty: 1 },
  ]);
  assert.match(M.cleanItems([{ section: "qa", topic: "dilr-di", outcome: "wrong", reason: "slip" }]).error, /Row 1: that topic isn't in QA/);
  assert.match(M.cleanItems([{ topic: "qa-number", outcome: "wrong" }]).error, /reason/);
  assert.match(M.cleanItems([{ topic: "qa-number", outcome: "maybe", reason: "slip" }]).error, /wrong, skipped/);
  assert.match(M.cleanItems([{ topic: "qa-number", outcome: "wrong", reason: "slip", timeSec: 9000 }]).error, /hour/);
});

test("the report: counts by outcome, section and reason, top topics, time", () => {
  const r = M.report(M.SAMPLE.items);
  // the sample logs two DILR sets and an RC passage as one row each
  assert.equal(r.lost, 18);
  assert.deepEqual(r.byOutcome, { wrong: 12, skipped: 1, unreached: 5 });
  assert.deepEqual(r.grid.map((g) => g.lost), [7, 7, 4]);
  assert.equal(r.grid[0].byReason.slip, 2);
  assert.equal(r.reasons[0].key, "slow");
  assert.deepEqual(r.topTopics.map((t) => [t.key, t.n]), [["dilr-games", 4], ["qa-number", 3], ["dilr-grouping", 2]]);
  assert.equal(r.topTopics[2].reasons[0].key, "slow");
  assert.deepEqual(r.time, { sec: 2160, of: 13 });
  assert.equal(M.report([]).lost, 0);
  assert.equal(M.report([]).time, null);
});

test("recommendations: topic skills first, reasons add their own", () => {
  const items = [
    { section: "varc", topic: "varc-rc-inference", outcome: "wrong", reason: "trap", timeSec: null },
    { section: "varc", topic: "varc-rc-inference", outcome: "wrong", reason: "trap", timeSec: null },
    { section: "qa", topic: "qa-work", outcome: "wrong", reason: "slip", timeSec: null },
  ];
  const rec = M.recommend(items);
  // varc-trap is third for the topic, but "fell for a trap" adds it too,
  // so with two trap falls it comes first
  assert.equal(rec[0].skillId, "varc-trap");
  assert.equal(rec[1].skillId, "varc-inference");
  assert.deepEqual(rec[0].reasons, [{ key: "trap", label: "Fell for a trap", n: 2 }]);
  assert.deepEqual(rec[0].topics, [{ key: "varc-rc-inference", label: "RC: inference", n: 2 }]);
  assert.ok(rec.some((r) => r.skillId === "qa-trick-wrk"));
  assert.ok(rec.length <= 5);
});

test("trend: oldest first, and what moved between the last two", () => {
  const mk = (id, takenOn, reasons) => ({ id, name: `M${id}`, takenOn, scores: {}, items: reasons.map((reason) => ({ section: "qa", topic: "qa-number", outcome: "wrong", reason })) });
  const t = M.trend([mk(2, "2026-12-06", ["slip", "slip", "trap"]), mk(1, "2026-11-29", ["slip", "slip", "slip", "slip", "slip", "method"])]);
  assert.deepEqual(t.rows.map((r) => r.id), [1, 2]);
  assert.deepEqual(t.rows[0].topReason, { key: "slip", label: "Calculation slip", n: 5 });
  assert.deepEqual(t.changes.map((c) => `${c.key}:${c.from}>${c.to}`), ["slip:5>2", "method:1>0", "trap:0>1"]);
  assert.deepEqual(M.trend([mk(1, "2026-11-29", ["slip"])]).changes, []);
});

test("recommendations take at most 2 from one section while others have some", () => {
  const rec = M.recommend(M.SAMPLE.items).map((r) => r.skillId.split("-")[0]);
  assert.equal(rec.length, 5);
  for (const sec of ["qa", "dilr", "varc"]) assert.ok(rec.includes(sec), sec);
  const onlyQa = M.recommend([{ section: "qa", topic: "qa-number", outcome: "wrong", reason: "method", timeSec: null }]);
  assert.deepEqual(onlyQa.map((r) => r.skillId), ["qa-primes", "qa-factorise", "qa-divisibility", "qa-cyclicity", "qa-trick-cyc"]);
});

test("a DILR set or an RC passage is one row with a count; anything else counts as one", () => {
  const r = M.cleanItems([
    { topic: "dilr-grouping", outcome: "wrong", reason: "slow", qty: 3, timeSec: 600 },
    { topic: "varc-rc-inference", outcome: "wrong", reason: "trap", qty: "2" },
    { topic: "qa-number", outcome: "wrong", reason: "slip", qty: 4 },
    { topic: "varc-jumble", outcome: "wrong", reason: "guess", qty: 5 },
  ]);
  assert.deepEqual(r.items.map((i) => i.qty), [3, 2, 1, 1]);
  assert.match(M.cleanItems([{ topic: "dilr-di", outcome: "wrong", reason: "slip", qty: 7 }]).error, /Row 1: say how many/);
  assert.match(M.cleanItems([{ topic: "dilr-di", outcome: "wrong", reason: "slip", qty: 1.5 }]).error, /how many/);

  const rep = M.report(r.items);
  assert.equal(rep.lost, 7);
  assert.equal(rep.grid.find((g) => g.section === "dilr").lost, 3);
  assert.equal(rep.grid.find((g) => g.section === "dilr").byReason.slow, 3);
  assert.equal(rep.reasons[0].key, "slow");
  assert.equal(rep.topTopics[0].key, "dilr-grouping");
  assert.equal(rep.topTopics[0].n, 3);
  assert.deepEqual(rep.time, { sec: 600, of: 3 });
  assert.equal(rep.recommend[0].skillId, "dilr-grid");

  const t = M.trend([{ id: 1, name: "A", takenOn: "2026-12-01", items: r.items }]);
  assert.equal(t.rows[0].lost, 7);
  assert.equal(t.rows[0].bySection.varc, 3);
});
