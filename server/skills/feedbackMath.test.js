const test = require("node:test");
const assert = require("node:assert/strict");
const F = require("./feedbackMath");

const isSkill = (id) => ["qa-percent", "varc-jumble"].includes(id);

test("cleanRoute keeps the path and drops the query and hash", () => {
  assert.equal(F.cleanRoute("/drill/qa-percent?x=1#y"), "/drill/qa-percent");
  assert.equal(F.cleanRoute("/login?email=a@b.com"), "/login");
  assert.equal(F.cleanRoute("https://evil.example/x"), "/");
  assert.equal(F.cleanRoute("//evil.example"), "/");
  assert.equal(F.cleanRoute(""), "/");
  assert.equal(F.cleanRoute("/a<script>"), "/ascript");
  assert.equal(F.cleanRoute("/" + "a".repeat(300)).length, 200);
});

test("skillFromRoute finds the skill on drill and practice pages only", () => {
  assert.equal(F.skillFromRoute("/drill/qa-percent", isSkill), "qa-percent");
  assert.equal(F.skillFromRoute("/drill/qa-percent/result", isSkill), "qa-percent");
  assert.equal(F.skillFromRoute("/practice/varc-jumble", isSkill), "varc-jumble");
  assert.equal(F.skillFromRoute("/drill/not-a-skill", isSkill), null);
  assert.equal(F.skillFromRoute("/qa", isSkill), null);
});

test("general feedback needs a rating or words, and checks both", () => {
  assert.equal(F.cleanFeedback({}).error, "Pick a rating or write a few words");
  assert.equal(F.cleanFeedback({ rating: 6 }).error, "Pick a rating from 1 to 5");
  assert.equal(F.cleanFeedback({ rating: 2.5 }).error, "Pick a rating from 1 to 5");
  assert.equal(F.cleanFeedback({ body: "x".repeat(2001) }).error, "Keep it under 2,000 characters");
  const ok = F.cleanFeedback({ rating: "4", body: "  good\u0007 stuff \n ", contact: " me@x.in ", route: "/drill/qa-percent?a" }, isSkill);
  assert.deepEqual(ok.value, {
    kind: "general", route: "/drill/qa-percent", skillId: "qa-percent", rating: 4, body: "good stuff", contact: "me@x.in",
  });
  assert.equal(F.cleanFeedback({ rating: 5 }).value.contact, null);
});

test("comeback feedback is words only", () => {
  assert.equal(F.cleanFeedback({ kind: "comeback" }).error, "Write a few words first");
  assert.equal(F.cleanFeedback({ kind: "comeback", body: "x".repeat(501) }).error, "Keep it under 500 characters");
  const v = F.cleanFeedback({ kind: "comeback", body: "More DILR", rating: 5, contact: "a@b.c" }).value;
  assert.equal(v.rating, null);
  assert.equal(v.contact, null);
  assert.equal(F.cleanFeedback({ kind: "praise", body: "x" }).error, "That isn't a kind of feedback we take");
});

test("problem reports need a rep, a reason, and a note for 'other'", () => {
  assert.equal(F.cleanFlag({ reason: "wrong" }).error, "Which question is this about?");
  assert.equal(F.cleanFlag({ repId: "abc", reason: "wrong" }).error, "Which question is this about?");
  assert.equal(F.cleanFlag({ repId: 3, reason: "rude" }).error, "Pick what's wrong");
  assert.equal(F.cleanFlag({ repId: 3, reason: "toString" }).error, "Pick what's wrong");
  assert.equal(F.cleanFlag({ repId: 3, reason: "other" }).error, "Say what's wrong in a few words");
  assert.deepEqual(F.cleanFlag({ repId: "12", reason: "wrong", note: " 4 is right " }).value, { repId: 12, reason: "wrong", note: "4 is right" });
});

test("a missing Mock Doctor topic: words only, short", () => {
  const F = require("./feedbackMath");
  const ok = F.cleanFeedback({ kind: "topic", route: "/mocks/new?x=1", body: " QA: clocks and calendars ", rating: 5, contact: "me@x.com" });
  assert.deepEqual(ok.value, { kind: "topic", route: "/mocks/new", skillId: null, rating: null, body: "QA: clocks and calendars", contact: null });
  assert.match(F.cleanFeedback({ kind: "topic", body: " " }).error, /which topic/);
  assert.match(F.cleanFeedback({ kind: "topic", body: "x".repeat(301) }).error, /300/);
});
