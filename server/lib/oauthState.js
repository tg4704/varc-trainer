// Pieces of the Google sign-in round trip that don't need the database, kept
// here so they can be unit tested (routes/auth.js loads db.js, which can't be
// required in a unit test).
//
// 1. The OAuth `state`: base64url(JSON { t: time, g: guest id, p: path to
//    return to, n: nonce }) + "." + HMAC. Signed so nothing in it can be
//    altered on the way through Google. Carrying the guest id is how a
//    guest's progress follows them into the account (MVP_PLAN.md §3.16);
//    carrying the path is how they land back where they were.
// 2. The nonce: a random value that goes both into the state and into a
//    short-lived httpOnly cookie on the browser that started the sign-in.
//    The callback only accepts a state whose nonce matches the cookie, so a
//    state minted in one browser can't be replayed in another (login CSRF:
//    an attacker finishing their own Google sign-in in the victim's browser).
// 3. The one-time exchange code: the callback puts this in the redirect URL
//    instead of the sign-in token, so the token never sits in browser
//    history. Only its SHA-256 is stored; it's single use and lives 60s.
//    It is bound to the browser too, by a second cookie scoped to the
//    exchange route: without that, an attacker could take a fresh code from
//    their own sign-in and send a victim to /oauth-callback?code=..., the
//    same login CSRF the nonce stops one step earlier.
const crypto = require("crypto");
const { SECRET, isLocalEnv } = require("./secret");

const STATE_TTL_MS = 10 * 60 * 1000;
const NONCE_COOKIE = "graspr_oauth_nonce";
const BIND_COOKIE = "graspr_oauth_bind";
const EXCHANGE_CODE_TTL_SEC = 60;

// Same check as isGuestId in lib/owner.js (which can't be required here
// because it loads the database).
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const stateKey = crypto.createHash("sha256").update(`graspr-oauth-state:${SECRET}`).digest();
const signState = (body) => crypto.createHmac("sha256", stateKey).update(body).digest("base64url");

// Same-site paths only, so nobody can use the round trip to send a user to
// another site. Browsers read "/\\evil.com" as "//evil.com", and they drop
// tabs and newlines from a URL, so "/<tab>/evil.com" becomes "//evil.com" too:
// backslashes and control characters are refused, not just a leading "//".
// The client has the same rule (client/src/screens/data.js).
function safePath(p) {
  return typeof p === "string" && p.length <= 300 && p.startsWith("/") && !p.startsWith("//") && !/[\\\u0000-\u001f\u007f]/.test(p)
    ? p
    : null;
}

const newNonce = () => crypto.randomBytes(18).toString("base64url");

function makeOAuthState({ guestId, then, nonce } = {}, now = Date.now()) {
  const body = Buffer.from(JSON.stringify({
    t: now,
    g: typeof guestId === "string" && UUID_RE.test(guestId) ? guestId.toLowerCase() : null,
    p: safePath(then),
    n: typeof nonce === "string" && nonce ? nonce : null,
  })).toString("base64url");
  return `${body}.${signState(body)}`;
}

// Returns the payload, or null if it's forged, malformed or over 10 minutes old.
function verifyOAuthState(state, now = Date.now()) {
  if (typeof state !== "string" || state.length > 1000) return null;
  const dot = state.lastIndexOf(".");
  if (dot < 1) return null;
  const body = state.slice(0, dot);
  const given = Buffer.from(state.slice(dot + 1));
  const want = Buffer.from(signState(body));
  if (given.length !== want.length || !crypto.timingSafeEqual(given, want)) return null;
  let p;
  try { p = JSON.parse(Buffer.from(body, "base64url").toString("utf8")); } catch { return null; }
  if (!p || typeof p.t !== "number" || now - p.t > STATE_TTL_MS || p.t - now > 60 * 1000) return null;
  return p;
}

// Constant-time string equality; false unless both are non-empty strings.
function sameString(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || !a || a.length > 200) return false;
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

// True only when both are present and equal. A state from before nonces
// existed (n: null) or a missing cookie never matches.
const nonceMatches = (stateNonce, cookieNonce) => sameString(stateNonce, cookieNonce);

// httpOnly, SameSite=Lax (still sent on the top-level redirect back from
// Google and on the app's own fetches), scoped to one route so it rides
// along nowhere else. Secure everywhere except local dev and tests, which
// run over plain http.
function cookieOptions(path, nodeEnv = process.env.NODE_ENV) {
  return { httpOnly: true, sameSite: "lax", secure: !isLocalEnv(nodeEnv), path };
}
// The nonce cookie goes to /api/auth/google and /api/auth/google/callback.
const nonceCookieOptions = (nodeEnv) => cookieOptions("/api/auth/google", nodeEnv);
// The bind cookie goes only to POST /api/auth/oauth/exchange.
const bindCookieOptions = (nodeEnv) => cookieOptions("/api/auth/oauth/exchange", nodeEnv);

const sha256 = (v) => crypto.createHash("sha256").update(v).digest("hex");

// 32 random bytes, base64url: 43 characters.
const EXCHANGE_CODE_RE = /^[A-Za-z0-9_-]{43}$/;
const hashExchangeCode = sha256;
const isExchangeCode = (v) => typeof v === "string" && EXCHANGE_CODE_RE.test(v);

// A fresh code for the redirect URL plus a fresh value for the bind cookie,
// and the hashes of both to store.
function newExchangeCode() {
  const code = crypto.randomBytes(32).toString("base64url");
  const bind = crypto.randomBytes(18).toString("base64url");
  return { code, hash: sha256(code), bind, bindHash: sha256(bind) };
}

// Does the bind cookie this request carries belong to the stored row?
const bindMatches = (storedHash, cookieValue) =>
  typeof cookieValue === "string" && !!cookieValue && cookieValue.length <= 200 && sameString(storedHash, sha256(cookieValue));

module.exports = {
  STATE_TTL_MS,
  NONCE_COOKIE,
  BIND_COOKIE,
  EXCHANGE_CODE_TTL_SEC,
  safePath,
  newNonce,
  makeOAuthState,
  verifyOAuthState,
  nonceMatches,
  nonceCookieOptions,
  bindCookieOptions,
  newExchangeCode,
  hashExchangeCode,
  isExchangeCode,
  bindMatches,
};
