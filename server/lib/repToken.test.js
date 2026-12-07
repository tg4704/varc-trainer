const test = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const { issue, verify, MAX_AGE_MS } = require("./repToken");
const { SECRET } = require("./secret");

const PAYLOAD = { s: "qa-squares", l: 3, r: 123456789, i: null, c: "practice" };
const NOW = 1_800_000_000_000; // a fixed clock, so nothing here depends on when the suite runs

// Sign an arbitrary body with the same key repToken uses. Lets the tests reach
// the payload checks behind the signature check (bad JSON, missing fields),
// which a forger without the key never can. The first test below proves this
// matches the real derivation, so a change to it fails loudly instead of
// silently making the forged-token tests pass for the wrong reason.
const KEY = crypto.createHash("sha256").update(`graspr-rep-token:${SECRET}`).digest();
const b64 = (s) => Buffer.from(s).toString("base64url");
const signBody = (body) => crypto.createHmac("sha256", KEY).update(body).digest().toString("base64url");
const forge = (obj) => {
  const body = b64(typeof obj === "string" ? obj : JSON.stringify(obj));
  return `${body}.${signBody(body)}`;
};
const split = (token) => {
  const dot = token.indexOf(".");
  return [token.slice(0, dot), token.slice(dot + 1)];
};
// change one character in the middle of a base64url string (never the last,
// whose low bits can be padding that decodes to the same bytes)
const flipMiddle = (s) => {
  const i = s.length >> 1;
  return s.slice(0, i) + (s[i] === "A" ? "B" : "A") + s.slice(i + 1);
};

test("forge() matches the real signing key (sanity check for the tests below)", () => {
  const { token } = issue(PAYLOAD, NOW);
  const [body, sig] = split(token);
  assert.equal(signBody(body), sig);
});

test("round trip: verify returns the payload plus t and n", () => {
  const { token, nonce, issuedAt } = issue(PAYLOAD, NOW);
  assert.equal(issuedAt, NOW);
  assert.equal(typeof token, "string");
  assert.match(token, /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/);
  const p = verify(token, NOW + 1000);
  assert.deepEqual(p, { ...PAYLOAD, t: NOW, n: nonce });
});

test("round trip with the real clock (default now)", () => {
  const { token, nonce } = issue(PAYLOAD);
  const p = verify(token);
  assert.ok(p);
  assert.equal(p.n, nonce);
  assert.equal(p.s, PAYLOAD.s);
});

test("the body is base64url JSON with the documented fields", () => {
  const { token, nonce } = issue(PAYLOAD, NOW);
  const [body] = split(token);
  const decoded = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
  assert.deepEqual(Object.keys(decoded).sort(), ["c", "i", "l", "n", "r", "s", "t"]);
  assert.equal(decoded.n, nonce);
  assert.equal(decoded.t, NOW);
});

test("keeps every payload type intact (nulls, numbers, strings, an item id)", () => {
  const written = { s: "va-para-summary", l: null, r: null, i: 4242, c: "sprint" };
  const { token, nonce } = issue(written, NOW);
  assert.deepEqual(verify(token, NOW), { ...written, t: NOW, n: nonce });
  // a full 32-bit seed survives JSON untouched
  const big = verify(issue({ ...PAYLOAD, r: 2 ** 32 - 2 }, NOW).token, NOW);
  assert.equal(big.r, 2 ** 32 - 2);
});

test("issue doesn't mutate the payload, and a caller can't choose t or n", () => {
  const input = { ...PAYLOAD, t: 1, n: "mine" };
  const copy = { ...input };
  const { token, nonce } = issue(input, NOW);
  assert.deepEqual(input, copy);
  const p = verify(token, NOW);
  assert.equal(p.t, NOW);
  assert.equal(p.n, nonce);
  assert.notEqual(p.n, "mine");
});

test("every token gets a different nonce, even issued in the same millisecond", () => {
  const nonces = new Set();
  const tokens = new Set();
  for (let i = 0; i < 2000; i++) {
    const { token, nonce } = issue(PAYLOAD, NOW);
    assert.match(nonce, /^[A-Za-z0-9_-]{16}$/); // 12 random bytes
    nonces.add(nonce);
    tokens.add(token);
  }
  assert.equal(nonces.size, 2000);
  assert.equal(tokens.size, 2000);
});

test("a realistic token stays well under the 600-char cap", () => {
  const { token } = issue({ s: "qa-some-long-skill-name", l: 5, r: 2 ** 32 - 2, i: null, c: "practice" }, NOW);
  assert.ok(token.length < 300, `token is ${token.length} chars`);
});

test("rejects a tampered body (re-encoded with a different level)", () => {
  const { token } = issue(PAYLOAD, NOW);
  const [body, sig] = split(token);
  const decoded = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
  const changed = b64(JSON.stringify({ ...decoded, l: 1 }));
  assert.equal(verify(`${changed}.${sig}`, NOW), null);
  // a different seed (to fish for an easier item) is refused too
  const reseeded = b64(JSON.stringify({ ...decoded, r: 1 }));
  assert.equal(verify(`${reseeded}.${sig}`, NOW), null);
  // and a refreshed timestamp (to dodge expiry)
  const refreshed = b64(JSON.stringify({ ...decoded, t: NOW + 5 * MAX_AGE_MS }));
  assert.equal(verify(`${refreshed}.${sig}`, NOW + 5 * MAX_AGE_MS), null);
});

test("rejects a body with one character changed", () => {
  const { token } = issue(PAYLOAD, NOW);
  const [body, sig] = split(token);
  assert.equal(verify(`${flipMiddle(body)}.${sig}`, NOW), null);
});

test("rejects a tampered signature", () => {
  const { token } = issue(PAYLOAD, NOW);
  const [body, sig] = split(token);
  assert.equal(verify(`${body}.${flipMiddle(sig)}`, NOW), null);
  assert.equal(verify(`${body}.${sig.slice(0, -4)}`, NOW), null); // truncated
  assert.equal(verify(`${body}.${sig}AAAA`, NOW), null); // extended
  assert.equal(verify(`${body}.${sig}.${sig}`, NOW), null); // a second dot
  assert.equal(verify(`${body}.`, NOW), null); // no signature at all
});

test("rejects a valid signature taken from another token", () => {
  const a = issue(PAYLOAD, NOW).token;
  const b = issue({ ...PAYLOAD, l: 1 }, NOW).token;
  const [bodyA, sigA] = split(a);
  const [bodyB, sigB] = split(b);
  assert.equal(verify(`${bodyA}.${sigB}`, NOW), null);
  assert.equal(verify(`${bodyB}.${sigA}`, NOW), null);
  // the originals still verify
  assert.ok(verify(a, NOW));
  assert.ok(verify(b, NOW));
});

test("rejects a token signed with a different key", () => {
  const body = b64(JSON.stringify({ ...PAYLOAD, t: NOW, n: "abcdefghijklmnop" }));
  const otherKey = crypto.createHash("sha256").update("graspr-rep-token:some-other-secret").digest();
  const sig = crypto.createHmac("sha256", otherKey).update(body).digest().toString("base64url");
  assert.equal(verify(`${body}.${sig}`, NOW), null);
});

test("rejects garbage strings, non-strings and empty input without throwing", () => {
  const junk = [
    "",
    ".",
    "..",
    "abc",
    "abc.",
    ".abc",
    "abc.def",
    "not a token at all",
    "eyJzIjoieCJ9.eyJzIjoieCJ9",
    "%%%.###",
    "x".repeat(601),
    `${"x".repeat(300)}.${"y".repeat(301)}`,
    undefined,
    null,
    0,
    123,
    NaN,
    true,
    {},
    [],
    ["a.b"],
    { token: issue(PAYLOAD, NOW).token },
    Buffer.from(issue(PAYLOAD, NOW).token),
  ];
  for (const t of junk) assert.equal(verify(t, NOW), null, `expected null for ${String(t).slice(0, 40)}`);
});

test("rejects an over-long token even if it is properly signed", () => {
  const token = forge({ ...PAYLOAD, c: "x".repeat(600), t: NOW, n: "abcdefghijklmnop" });
  assert.ok(token.length > 600);
  assert.equal(verify(token, NOW), null);
});

test("rejects properly signed bodies that aren't a valid payload", () => {
  const ok = { ...PAYLOAD, t: NOW, n: "abcdefghijklmnop" };
  assert.ok(verify(forge(ok), NOW), "control: the well-formed forged payload verifies");
  const bad = [
    "not json",
    "{",
    "null",
    "42",
    '"a string"',
    "[]",
    { ...ok, s: undefined },
    { ...ok, s: 7 },
    { ...ok, t: undefined },
    { ...ok, t: String(NOW) },
    { ...ok, n: undefined },
    { ...ok, n: 12345 },
  ];
  for (const b of bad) assert.equal(verify(forge(b), NOW), null, `expected null for ${JSON.stringify(b)}`);
});

test("expires after two hours, and not a millisecond before", () => {
  assert.equal(MAX_AGE_MS, 2 * 60 * 60 * 1000);
  const { token } = issue(PAYLOAD, NOW);
  assert.ok(verify(token, NOW + MAX_AGE_MS - 1));
  assert.ok(verify(token, NOW + MAX_AGE_MS), "exactly two hours old is still accepted");
  assert.equal(verify(token, NOW + MAX_AGE_MS + 1), null);
  assert.equal(verify(token, NOW + 24 * 60 * 60 * 1000), null);
  // an old token from the real clock
  const old = issue(PAYLOAD, Date.now() - MAX_AGE_MS - 60 * 1000).token;
  assert.equal(verify(old), null);
});

test("refuses a token dated more than a minute in the future", () => {
  const { token } = issue(PAYLOAD, NOW);
  // a minute of clock skew is allowed
  assert.ok(verify(token, NOW - 60 * 1000));
  assert.equal(verify(token, NOW - 60 * 1000 - 1), null);
  assert.equal(verify(token, NOW - MAX_AGE_MS), null);
});
