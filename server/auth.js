const jwt = require("jsonwebtoken");
const db = require("./db");

const { SECRET } = require("./lib/secret");

// 7 days (was 30d) - shortened as part of the pre-payments security pass:
// once Razorpay billing is live (Roadmap Phase 6), a leaked/stolen token
// staying valid for a month is a meaningfully worse exposure window than on
// a free study app. Revisit toward a short-lived-token + refresh-token model
// if 7 days ever proves annoying for regular users.
//
// `v` is the account's token_version. Raising it (a new password, or an
// account claimed by the person who owns its inbox) ends every login made
// before that. Pass the user row; a bare id signs version 0.
function signToken(user) {
  const { id, token_version: v = 0 } = typeof user === "object" ? user : { id: user };
  return jwt.sign({ userId: id, v }, SECRET, { expiresIn: "7d" });
}

// The user id a token belongs to, or null if it's forged, expired, from
// before the account's logins were ended, or for a deleted account. Tokens
// from before `v` existed count as version 0. Throws only on a DB error.
async function userIdFromToken(token) {
  let payload;
  try {
    payload = jwt.verify(token, SECRET);
  } catch {
    return null;
  }
  const row = await db.get("SELECT token_version FROM users WHERE id = $1", [payload.userId]);
  if (!row || row.token_version !== (payload.v || 0)) return null;
  return payload.userId;
}

// Express middleware: requires a valid Bearer token, sets req.userId.
//
// The user-existence check is deliberate: a JWT is stateless, so before this
// existed, a token held at the moment an account was deleted kept working
// until its natural 7-day expiry (reads returned empty data, writes failed on
// a foreign-key violation). That's the "deleted user's token still works"
// case. Costs one indexed primary-key lookup per authenticated request, which
// is negligible at current scale.
//
// The same lookup reads token_version, so changing a password logs out every
// other device.
async function authenticate(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) {
    return res.status(401).json({ error: "Authentication required" });
  }

  try {
    // Same generic message whatever was wrong with it: a deleted account
    // shouldn't be distinguishable from an invalid signature.
    const userId = await userIdFromToken(token);
    if (!userId) return res.status(401).json({ error: "Invalid or expired session" });
    req.userId = userId;
  } catch (e) {
    // A DB hiccup must not be silently treated as "valid token", so surface it.
    return next(e);
  }
  next();
}

// Express middleware: must come AFTER authenticate(). Requires role='admin'.
// Sets req.user with the full user row.
async function requireAdmin(req, res, next) {
  try {
    const user = await db.get(
      "SELECT id, username, email, role FROM users WHERE id = $1",
      [req.userId]
    );
    if (!user) return res.status(401).json({ error: "Invalid session" });
    if (user.role !== "admin") {
      return res.status(403).json({ error: "Admin access required" });
    }
    req.user = user;
    next();
  } catch (e) {
    next(e);
  }
}

module.exports = { signToken, userIdFromToken, authenticate, requireAdmin, SECRET };
