const test = require("node:test");
const assert = require("node:assert/strict");
const { parseCookies } = require("./cookies");

test("parses a normal Cookie header", () => {
  const c = parseCookies("a=1; graspr_oauth_nonce=abc_DEF-123; b=two");
  assert.equal(c.a, "1");
  assert.equal(c.graspr_oauth_nonce, "abc_DEF-123");
  assert.equal(c.b, "two");
});

test("missing, empty or non-string headers give no cookies", () => {
  for (const h of [undefined, null, "", 42, ["a=1"]]) {
    assert.deepEqual({ ...parseCookies(h) }, {});
  }
});

test("trims spaces, decodes %-escapes and strips quotes", () => {
  const c = parseCookies('  x = hello%20world ;y="quoted"');
  assert.equal(c.x, "hello world");
  assert.equal(c.y, "quoted");
});

test("keeps a value with '=' in it whole", () => {
  assert.equal(parseCookies("t=a=b==").t, "a=b==");
});

test("a malformed %-escape is kept as sent, not thrown", () => {
  assert.equal(parseCookies("bad=%E0%A4%A").bad, "%E0%A4%A");
});

test("the first cookie with a name wins", () => {
  assert.equal(parseCookies("n=first; n=second").n, "first");
});

test("skips parts with no name or no '='", () => {
  const c = parseCookies("=nameless; flag; ok=1");
  assert.deepEqual({ ...c }, { ok: "1" });
});

test("a cookie called __proto__ is only a key", () => {
  const c = parseCookies("__proto__=x; constructor=y");
  assert.equal(c.__proto__, "x");
  assert.equal(c.constructor, "y");
  assert.equal(Object.getPrototypeOf(c), null);
  assert.equal({}.x, undefined);
});
