const test = require("node:test");
const assert = require("node:assert/strict");
const { FORMATS, check, answerText, parseTypedNumber } = require("./formats");

test("FORMATS lists the M2 formats and the two DILR ones", () => {
  assert.deepEqual(FORMATS, ["mcq", "tita-number", "yes-no", "multi", "buckets", "pick", "tap", "sequence"]);
});

// ── parseTypedNumber ──
test("parseTypedNumber reads what people actually type", () => {
  const ok = [
    ["289", 289],
    [" 289 ", 289],
    ["10,816", 10816],
    ["1,00,000", 100000], // Indian grouping
    ["10 816", 10816],
    ["-3", -3],
    [".5", 0.5],
    ["-.5", -0.5],
    ["0.5", 0.5],
    ["17.50", 17.5],
    ["1.", 1],
    ["007", 7],
    ["0", 0],
    ["-0", -0],
  ];
  for (const [raw, want] of ok) assert.equal(parseTypedNumber(raw), want, `parseTypedNumber(${JSON.stringify(raw)})`);
});

test("parseTypedNumber refuses anything that isn't a plain number", () => {
  const bad = ["", "   ", ",", "abc", "1.2.3", "12a", "a12", "-", ".", "--3", "3-", "+5", "1e3", "0x10", "Infinity", "NaN", "½", "1/2", "12%", "₹100"];
  for (const raw of bad) assert.equal(parseTypedNumber(raw), null, `parseTypedNumber(${JSON.stringify(raw)}) should be null`);
});

test("parseTypedNumber takes finite numbers as they are and refuses other types", () => {
  assert.equal(parseTypedNumber(289), 289);
  assert.equal(parseTypedNumber(-0.25), -0.25);
  assert.equal(parseTypedNumber(0), 0);
  for (const v of [NaN, Infinity, -Infinity, null, undefined, true, false, {}, [], ["5"], () => 5]) {
    assert.equal(parseTypedNumber(v), null, `parseTypedNumber(${String(v)}) should be null`);
  }
});

// ── check: mcq ──
const mcqAnswer = { index: 2 };

test("mcq: the right index is ok, any other valid index is not", () => {
  assert.deepEqual(check("mcq", mcqAnswer, { index: 2 }), { ok: true, response: { index: 2 } });
  for (const i of [0, 1, 3, 4, 5]) assert.deepEqual(check("mcq", mcqAnswer, { index: i }), { ok: false, response: { index: i } });
  // index 0 is a real answer, not "missing"
  assert.equal(check("mcq", { index: 0 }, { index: 0 }).ok, true);
});

test("mcq: an out-of-range or non-integer index is an error, not a wrong answer", () => {
  for (const index of [-1, 6, 100, 1.5, NaN, Infinity, "2", null, undefined, true, [2]]) {
    const r = check("mcq", mcqAnswer, { index });
    assert.ok(r.error, `index ${String(index)} should be an error`);
    assert.equal(r.ok, undefined);
  }
});

test("mcq: the stored response drops anything extra the client sent", () => {
  assert.deepEqual(check("mcq", mcqAnswer, { index: 2, correct: true, extra: "x" }).response, { index: 2 });
});

// ── check: tita-number ──
test("tita-number: typed forms of the right answer are all ok", () => {
  const ans = { value: 10816 };
  for (const value of ["10816", "10,816", " 10816 ", "10 816", "10816.0", 10816]) {
    assert.equal(check("tita-number", ans, { value }).ok, true, `${JSON.stringify(value)} should be right`);
  }
  assert.equal(check("tita-number", { value: 289 }, { value: " 289 " }).ok, true);
  assert.equal(check("tita-number", { value: -3 }, { value: "-3" }).ok, true);
  assert.equal(check("tita-number", { value: 0.5 }, { value: ".5" }).ok, true);
});

test("tita-number: a wrong number is not ok", () => {
  assert.equal(check("tita-number", { value: 289 }, { value: "288" }).ok, false);
  assert.equal(check("tita-number", { value: 289 }, { value: "-289" }).ok, false);
  assert.equal(check("tita-number", { value: -3 }, { value: "3" }).ok, false);
  assert.equal(check("tita-number", { value: 10816 }, { value: "10.816" }).ok, false);
});

test("tita-number: something that isn't a number is an error", () => {
  for (const value of ["1.2.3", "", "abc", "   ", null, undefined, NaN, {}, true]) {
    const r = check("tita-number", { value: 1 }, { value });
    assert.ok(r.error, `${JSON.stringify(value)} should be an error`);
  }
  assert.ok(check("tita-number", { value: 1 }, {}).error);
});

test("tita-number: tolerance is inclusive, and beyond it is wrong", () => {
  const ans = { value: 14.29, tol: 0.05 };
  assert.equal(check("tita-number", ans, { value: "14.29" }).ok, true);
  assert.equal(check("tita-number", ans, { value: "14.3" }).ok, true);
  assert.equal(check("tita-number", ans, { value: "14.25" }).ok, true);
  assert.equal(check("tita-number", ans, { value: "14.24" }).ok, true, "exactly at the tolerance edge");
  assert.equal(check("tita-number", ans, { value: "14.34" }).ok, true, "exactly at the tolerance edge");
  assert.equal(check("tita-number", ans, { value: "14.23" }).ok, false);
  assert.equal(check("tita-number", ans, { value: "14.35" }).ok, false);
  // no tol means exact
  assert.equal(check("tita-number", { value: 14.29 }, { value: "14.3" }).ok, false);
  assert.equal(check("tita-number", { value: 10, tol: 0.5 }, { value: "10.5" }).ok, true);
  assert.equal(check("tita-number", { value: 10, tol: 0.5 }, { value: "10.51" }).ok, false);
});

test("tita-number: float noise never marks a right answer wrong", () => {
  assert.equal(check("tita-number", { value: 0.3 }, { value: 0.1 + 0.2 }).ok, true);
  assert.equal(check("tita-number", { value: 0.1 + 0.2 }, { value: "0.3" }).ok, true);
  assert.equal(check("tita-number", { value: 0.3 }, { value: "0.30000000000000004" }).ok, true);
  assert.equal(check("tita-number", { value: 1.1 * 3 }, { value: "3.3" }).ok, true);
  // but the slack is tiny: a real difference still counts
  assert.equal(check("tita-number", { value: 0.3 }, { value: "0.3001" }).ok, false);
});

test("tita-number: stores what was typed, as a string, capped at 40 chars", () => {
  assert.deepEqual(check("tita-number", { value: 10816 }, { value: "10,816" }).response, { value: "10,816" });
  assert.deepEqual(check("tita-number", { value: 289 }, { value: 289 }).response, { value: "289" });
  const long = "1" + "0".repeat(60);
  const r = check("tita-number", { value: 1 }, { value: long });
  assert.equal(r.response.value.length, 40);
  assert.equal(r.ok, false);
});

// ── check: yes-no ──
test("yes-no: booleans are checked against the answer", () => {
  assert.deepEqual(check("yes-no", { yes: true }, { yes: true }), { ok: true, response: { yes: true } });
  assert.deepEqual(check("yes-no", { yes: true }, { yes: false }), { ok: false, response: { yes: false } });
  assert.deepEqual(check("yes-no", { yes: false }, { yes: false }), { ok: true, response: { yes: false } });
  assert.deepEqual(check("yes-no", { yes: false }, { yes: true }), { ok: false, response: { yes: true } });
});

test("yes-no: strings, numbers and missing values are errors, not answers", () => {
  for (const yes of ["true", "false", "yes", "no", "Prime", 1, 0, null, undefined, [true]]) {
    const r = check("yes-no", { yes: true }, { yes });
    assert.ok(r.error, `${JSON.stringify(yes)} should be an error`);
  }
});

// ── check: shape errors ──
test("an unknown format is an error", () => {
  assert.deepEqual(check("essay", { value: 1 }, { value: "1" }), { error: "Unknown format" });
  assert.ok(check(undefined, { index: 0 }, { index: 0 }).error);
});

test("a missing or non-object response is an error for every format", () => {
  for (const format of FORMATS) {
    for (const response of [undefined, null, "", "289", 289, true, 0]) {
      const r = check(format, { index: 0, value: 289, yes: true }, response);
      assert.ok(r.error, `${format} with ${JSON.stringify(response)} should be an error`);
    }
    assert.ok(check(format, { index: 0, value: 289, yes: true }, {}).error, `${format} with {} should be an error`);
  }
});

// ── multi and buckets (M6) ──

test("multi: right only when every question is right, with a mark per part", () => {
  const answer = { indices: [2, 0] };
  assert.deepEqual(check("multi", answer, { indices: [2, 0] }), { ok: true, response: { indices: [2, 0] }, parts: [true, true] });
  assert.deepEqual(check("multi", answer, { indices: [2, 1] }).parts, [true, false]);
  assert.equal(check("multi", answer, { indices: [2, 1] }).ok, false);
});

test("multi: a missing or extra answer is an error", () => {
  const answer = { indices: [2, 0] };
  for (const indices of [[2], [2, 0, 1], [2, "0"], [2, -1], [2, 1.5], "20"]) {
    assert.ok(check("multi", answer, { indices }).error, JSON.stringify(indices));
  }
});

test("buckets: right only when every statement is in its box", () => {
  const answer = { buckets: [0, 2, 1, 1] };
  assert.equal(check("buckets", answer, { buckets: [0, 2, 1, 1] }).ok, true);
  const r = check("buckets", answer, { buckets: [0, 2, 1, 0] });
  assert.equal(r.ok, false);
  assert.deepEqual(r.parts, [true, true, true, false]);
  for (const buckets of [[0, 2, 1], [0, 2, 1, 4], [0, 2, 1, null]]) assert.ok(check("buckets", answer, { buckets }).error);
});

test("answerText: multi and buckets list each part", () => {
  const p = { questions: [{ text: "a", options: ["x", "y"] }, { text: "b", options: ["p", "q"] }] };
  assert.equal(answerText("multi", p, { indices: [1, 0] }), "1. y  2. p");
  const b = { statements: ["s", "t"], buckets: ["Must be true", "Could be true", "Cannot be true"] };
  assert.equal(answerText("buckets", b, { buckets: [2, 0] }), "1. Cannot be true  2. Must be true");
});

// ── answerText ──
test("answerText: mcq gives the option text", () => {
  const prompt = { text: "Which?", options: ["3/8", "3/7", "5/12", "1/3"] };
  assert.equal(answerText("mcq", prompt, { index: 0 }), "3/8");
  assert.equal(answerText("mcq", prompt, { index: 3 }), "1/3");
});

test("answerText: tita-number gives the number, with the suffix if there is one", () => {
  assert.equal(answerText("tita-number", { text: "104²" }, { value: 10816 }), "10816");
  assert.equal(answerText("tita-number", { text: "√289" }, { value: 17 }), "17");
  assert.equal(answerText("tita-number", { text: "1/8 as %", suffix: "%" }, { value: 12.5 }), "12.5%");
  assert.equal(answerText("tita-number", { text: "1/7 as %", suffix: "%" }, { value: 100 / 7 }), "14.29%");
  assert.equal(answerText("tita-number", { text: "x" }, { value: -3 }), "-3");
  assert.equal(answerText("tita-number", { text: "x" }, { value: 0 }), "0");
  assert.equal(answerText("tita-number", { text: "x" }, { value: 0.1 + 0.2 }), "0.3");
});

test("answerText: yes-no gives the prompt's own label", () => {
  const prompt = { text: "91", yes: "Prime", no: "Not prime" };
  assert.equal(answerText("yes-no", prompt, { yes: true }), "Prime");
  assert.equal(answerText("yes-no", prompt, { yes: false }), "Not prime");
});

test("answerText: unknown format gives an empty string", () => {
  assert.equal(answerText("essay", { text: "x" }, { value: 1 }), "");
});

test("a rounded answer shows as the whole number asked for", () => {
  const { answerText } = require("./formats");
  assert.equal(answerText("tita-number", { suffix: "%" }, { value: 6.666666, tol: 0.5 }), "7%");
  assert.equal(answerText("tita-number", { suffix: "%" }, { value: 14.29, tol: 0.01 }), "14.29%");
});

// ── pick (M7) ──

test("pick: right when the two picked are the two in the answer, in any order", () => {
  const answer = { indices: [0, 2] };
  assert.deepEqual(check("pick", answer, { indices: [2, 0] }), { ok: true, response: { indices: [0, 2] }, parts: [true, true] });
  const half = check("pick", answer, { indices: [3, 0] });
  assert.equal(half.ok, false);
  assert.deepEqual(half.parts, [true, false]);
});

test("pick: the wrong number, a repeat or a bad index is an error", () => {
  const answer = { indices: [1, 3] };
  for (const indices of [[1], [1, 3, 0], [1, 1], [1, -1], [1, 9], [1, "3"], null, "1,3"]) {
    assert.ok(check("pick", answer, { indices }).error, JSON.stringify(indices));
  }
});

test("pick: the answer reads as the two options", () => {
  assert.equal(answerText("pick", { options: ["A set", "B set", "C set", "D set"] }, { indices: [1, 3] }), "B set and D set");
});

// ── tap and sequence (M8) ──

test("tap: right when exactly the forgettable sentences are tapped, either way on a borderline one", () => {
  const answer = { indices: [1, 3], either: [4], n: 6 };
  assert.equal(check("tap", answer, { indices: [3, 1] }).ok, true);
  assert.equal(check("tap", answer, { indices: [1, 3, 4] }).ok, true);
  const missed = check("tap", answer, { indices: [1] });
  assert.equal(missed.ok, false);
  assert.deepEqual(missed.parts, [true, true, true, false, true, true]);
  const extra = check("tap", answer, { indices: [0, 1, 3] });
  assert.equal(extra.ok, false);
  assert.equal(extra.parts[0], false);
  assert.equal(check("tap", { indices: [], either: [], n: 3 }, { indices: [] }).ok, true);
});

test("tap: a bad index or a repeat is an error", () => {
  const answer = { indices: [1], either: [], n: 4 };
  for (const indices of [[4], [-1], [1, 1], ["1"], null]) assert.ok(check("tap", answer, { indices }).error, JSON.stringify(indices));
});

test("sequence: the typed order, with spaces or commas allowed", () => {
  const answer = { order: "2413" };
  assert.equal(check("sequence", answer, { value: "2413" }).ok, true);
  assert.deepEqual(check("sequence", answer, { value: "2, 4, 1, 3" }), { ok: true, response: { value: "2413" } });
  assert.equal(check("sequence", answer, { value: "2431" }).ok, false);
});

test("sequence: anything but the numbers 1 to n once each is an error", () => {
  const answer = { order: "2413" };
  for (const value of ["241", "24133", "2443", "2415", "abcd", "", null, 2413.5]) assert.ok(check("sequence", answer, { value }).error, String(value));
  assert.match(check("sequence", answer, { value: "12" }).error, /like 4321/);
});

test("tap and sequence read as text", () => {
  assert.equal(answerText("tap", {}, { indices: [0, 2], either: [], n: 4 }), "Sentences 1, 3");
  assert.equal(answerText("tap", {}, { indices: [], either: [], n: 4 }), "None of them");
  assert.equal(answerText("sequence", {}, { order: "3142" }), "3142");
});
