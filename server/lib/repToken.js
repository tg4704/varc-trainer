// Signed rep tokens (MVP_PLAN.md §3.5). When the server hands out a question
// it doesn't store anything. It signs what it needs to check the answer later
// (the skill, the level and seed of a generated item, or the id of a written
// one) and the time it was issued. On submit it verifies the signature,
// rebuilds the item and checks the answer. The nonce is stored with the rep
// under a unique index, so each token can be answered once.
//
// Format: base64url(JSON payload) + "." + base64url(HMAC-SHA256).
const crypto = require("crypto");
const { SECRET } = require("./secret");

// A key of its own, derived from JWT_SECRET, so a rep token can never be
// mistaken for any other signed value in the app.
const KEY = crypto.createHash("sha256").update(`graspr-rep-token:${SECRET}`).digest();

// A token older than this is refused. Long enough for a slow question and a
// tea break, short enough that a pile of tokens can't be hoarded for later.
const MAX_AGE_MS = 2 * 60 * 60 * 1000;

const b64 = (buf) => Buffer.from(buf).toString("base64url");
const sign = (body) => crypto.createHmac("sha256", KEY).update(body).digest();

// payload: { s: skillId, l: level|null, r: seed|null, i: itemId|null, c: context }
function issue(payload, now = Date.now()) {
  const full = { ...payload, t: now, n: b64(crypto.randomBytes(12)) };
  const body = b64(JSON.stringify(full));
  return { token: `${body}.${b64(sign(body))}`, nonce: full.n, issuedAt: now };
}

// Returns the payload, or null if the token is malformed, forged or too old.
function verify(token, now = Date.now()) {
  if (typeof token !== "string" || token.length > 600) return null;
  const dot = token.indexOf(".");
  if (dot < 1) return null;
  const body = token.slice(0, dot);
  let given;
  try {
    given = Buffer.from(token.slice(dot + 1), "base64url");
  } catch {
    return null;
  }
  const want = sign(body);
  if (given.length !== want.length || !crypto.timingSafeEqual(given, want)) return null;
  let p;
  try {
    p = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
  } catch {
    return null;
  }
  if (!p || typeof p.s !== "string" || typeof p.t !== "number" || typeof p.n !== "string") return null;
  if (now - p.t > MAX_AGE_MS || p.t - now > 60 * 1000) return null;
  return p;
}

module.exports = { issue, verify, MAX_AGE_MS };
