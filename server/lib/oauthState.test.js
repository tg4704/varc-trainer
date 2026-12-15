const test = require("node:test");
const assert = require("node:assert/strict");
const {
  STATE_TTL_MS, makeOAuthState, verifyOAuthState, nonceMatches, newNonce,
  nonceCookieOptions, bindCookieOptions, newExchangeCode, hashExchangeCode, isExchangeCode, bindMatches,
} = require("./oauthState");

const GUEST = "0f8fad5b-d9cb-469f-a165-70867728950e";
const NOW = 1_800_000_000_000;

test("a state round-trips its guest id, return path and nonce", () => {
  const nonce = newNonce();
  const st = verifyOAuthState(makeOAuthState({ guestId: GUEST.toUpperCase(), then: "/drill/qa-squares", nonce }, NOW), NOW);
  assert.equal(st.g, GUEST);
  assert.equal(st.p, "/drill/qa-squares");
  assert.equal(st.n, nonce);
});

test("bad guest ids and off-site return paths are dropped", () => {
  for (const then of ["//evil.example", "https://evil.example", "/\\evil", "x"]) {
    const st = verifyOAuthState(makeOAuthState({ guestId: "not-a-uuid", then }, NOW), NOW);
    assert.equal(st.g, null);
    assert.equal(st.p, null);
  }
});

test("a tampered, truncated or stale state is refused", () => {
  const state = makeOAuthState({ nonce: "n1" }, NOW);
  const [body, sig] = state.split(".");
  const other = Buffer.from(JSON.stringify({ t: NOW, g: null, p: null, n: "attacker" })).toString("base64url");
  assert.equal(verifyOAuthState(`${other}.${sig}`, NOW), null);
  assert.equal(verifyOAuthState(body, NOW), null);
  assert.equal(verifyOAuthState(`${body}.`, NOW), null);
  assert.equal(verifyOAuthState(state, NOW + STATE_TTL_MS + 1), null);
  assert.ok(verifyOAuthState(state, NOW + STATE_TTL_MS - 1));
  assert.equal(verifyOAuthState(null, NOW), null);
});

test("the nonce must match the browser's cookie exactly", () => {
  const nonce = newNonce();
  const st = verifyOAuthState(makeOAuthState({ nonce }, NOW), NOW);
  assert.equal(nonceMatches(st.n, nonce), true);
  assert.equal(nonceMatches(st.n, newNonce()), false); // state minted in another browser
  assert.equal(nonceMatches(st.n, undefined), false); // no cookie (expired, or another browser)
  assert.equal(nonceMatches(st.n, ""), false);
  assert.equal(nonceMatches(st.n, nonce.slice(1)), false);
  // a state made without a nonce never matches, even an empty cookie
  const old = verifyOAuthState(makeOAuthState({}, NOW), NOW);
  assert.equal(old.n, null);
  assert.equal(nonceMatches(old.n, ""), false);
  assert.equal(nonceMatches(old.n, "null"), false);
});

test("nonces are random and URL/cookie safe", () => {
  const a = newNonce();
  assert.match(a, /^[A-Za-z0-9_-]{24}$/);
  assert.notEqual(a, newNonce());
});

test("cookies are httpOnly, SameSite=Lax, route-scoped, and Secure unless local", () => {
  for (const make of [nonceCookieOptions, bindCookieOptions]) {
    // (undefined would fall back to process.env.NODE_ENV, which is "test" here)
    for (const env of ["production", "", "prod", "staging"]) {
      const o = make(env);
      assert.equal(o.httpOnly, true);
      assert.equal(o.sameSite, "lax");
      assert.equal(o.secure, true, `Secure when NODE_ENV=${JSON.stringify(env)}`);
    }
    assert.equal(make("development").secure, false);
    assert.equal(make("test").secure, false);
  }
  assert.equal(nonceCookieOptions("production").path, "/api/auth/google");
  assert.equal(bindCookieOptions("production").path, "/api/auth/oauth/exchange");
});

test("exchange codes: 43 base64url chars, stored only as a hash, bound to a cookie", () => {
  const { code, hash, bind, bindHash } = newExchangeCode();
  assert.equal(isExchangeCode(code), true);
  assert.equal(hash, hashExchangeCode(code));
  assert.notEqual(hash, code);
  assert.equal(bindMatches(bindHash, bind), true);
  assert.equal(bindMatches(bindHash, newExchangeCode().bind), false);
  assert.equal(bindMatches(bindHash, undefined), false);
  assert.equal(bindMatches(bindHash, ""), false);
  assert.equal(bindMatches(bindHash, bindHash), false); // the hash itself is not the cookie
  for (const bad of [undefined, "", code.slice(1), `${code}x`, code.replace(/^./, "!"), 123, { code }]) {
    assert.equal(isExchangeCode(bad), false);
  }
  assert.notEqual(newExchangeCode().code, code);
});

test("safePath keeps same-site paths and refuses ways out to another site", () => {
  const { safePath } = require("./oauthState");
  for (const ok of ["/", "/qa", "/daily/today?x=1#top", "/mocks/3/edit"]) assert.equal(safePath(ok), ok);
  for (const bad of [
    "//evil.com", "/\\evil.com", "/\\/evil.com", "/\t/evil.com", "/\n/evil.com", "/\r/evil.com", "/\u0000x",
    "https://evil.com", "evil.com", "", null, 42, "/" + "a".repeat(300),
  ]) assert.equal(safePath(bad), null, JSON.stringify(bad));
});
