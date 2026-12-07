// Who is making this request: a signed-in user, a guest, or nobody
// (MVP_PLAN.md §3.1). Sets req.owner to one of
//   { kind: "user", userId }
//   { kind: "guest", guestId }
//   null
// A Bearer token wins over X-Guest-Id. A token that doesn't verify is a 401,
// the same as authenticate(), so api.js's "your session ended" handling
// works here too. The guests row is created lazily on the first request that
// can write something.
const jwt = require("jsonwebtoken");
const db = require("../db");
const { SECRET } = require("./secret");

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const isGuestId = (v) => typeof v === "string" && UUID_RE.test(v);

function guestIdFrom(req) {
  const v = req.headers["x-guest-id"];
  return isGuestId(v) ? v.toLowerCase() : null;
}

// Creates the guest row if it's new, and refreshes last_seen_at at most once
// an hour (guests unused for 60 days get cleaned up later, §1).
async function touchGuest(guestId) {
  await db.run(
    `INSERT INTO guests (id) VALUES ($1)
     ON CONFLICT (id) DO UPDATE SET last_seen_at = NOW()
     WHERE guests.last_seen_at < NOW() - INTERVAL '1 hour'`,
    [guestId]
  );
}

async function identify(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    if (header.startsWith("Bearer ")) {
      let payload;
      try {
        payload = jwt.verify(header.slice(7), SECRET);
      } catch {
        return res.status(401).json({ error: "Invalid or expired session" });
      }
      const exists = await db.get("SELECT 1 AS ok FROM users WHERE id = $1", [payload.userId]);
      if (!exists) return res.status(401).json({ error: "Invalid or expired session" });
      req.userId = payload.userId;
      req.owner = { kind: "user", userId: payload.userId };
      return next();
    }
    const guestId = guestIdFrom(req);
    if (guestId) {
      if (req.method !== "GET") await touchGuest(guestId);
      req.owner = { kind: "guest", guestId };
    } else {
      req.owner = null;
    }
    next();
  } catch (e) {
    next(e);
  }
}

// For routes that can't work without someone to save things against.
function requireOwner(req, res, next) {
  if (!req.owner) return res.status(400).json({ error: "Missing guest id. Reload the page and try again." });
  next();
}

// SQL helpers. ownerCols gives the (user_id, guest_id) pair for an INSERT;
// ownerWhere a condition with its parameter, numbered from `n`.
function ownerCols(owner) {
  return owner.kind === "user" ? [owner.userId, null] : [null, owner.guestId];
}
function ownerWhere(owner, n = 1, alias = "") {
  const a = alias ? `${alias}.` : "";
  return owner.kind === "user"
    ? { sql: `${a}user_id = $${n}`, param: owner.userId }
    : { sql: `${a}guest_id = $${n}`, param: owner.guestId };
}

module.exports = { identify, requireOwner, touchGuest, guestIdFrom, isGuestId, ownerCols, ownerWhere };
