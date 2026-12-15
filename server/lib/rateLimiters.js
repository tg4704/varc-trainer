// Rate limiters - "Balanced" profile (see Operations/Launch & Production
// Readiness.md in the Graspr Obsidian vault for the security checklist this
// implements). In-memory store, fine for the current single Railway
// instance; move to a Redis (Upstash) store if/when the app scales to
// multiple instances, since counts wouldn't be shared across them otherwise.
//
// The AI limiter is tier-aware (2026-07): its per-minute ceiling comes from
// tiers.js's `aiRateLimitPerMin`, read off req.userTier. This is deliberately
// separate from the daily/monthly caps in entitlements.js - caps meter real
// usage and are the monetization lever; this is pure burst/abuse protection
// and every tier's value sits far above human pace.
//
// ORDERING REQUIREMENT: req.userTier is set by attachTier/requireEntitlement/
// requireGuidedCoaching. A tier-resolving middleware MUST run before aiLimiter
// on every route, or the limiter silently sees `undefined` and falls back to
// the free-tier ceiling for everyone. attachTier is the cheap one (single PK
// lookup) and is what belongs in front of the limiter; requireEntitlement
// (which runs cap-counting queries) stays *after*, so a flood gets rejected
// before it can trigger the expensive counting.
const { rateLimit, ipKeyGenerator } = require("express-rate-limit");
const jwt = require("jsonwebtoken");
const { getTier, DEFAULT_TIER, TIERS } = require("../config/tiers");
const { SECRET } = require("./secret");

const GUEST_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const guestIdFrom = (req) => {
  const v = req.headers["x-guest-id"];
  return typeof v === "string" && GUEST_RE.test(v) ? v.toLowerCase() : null;
};

// Keys by the authenticated user when available (all AI routes require
// auth), falling back to a properly-normalized IP for the rare unauthenticated
// hit (e.g. a request with a bad/missing token that 401s before this runs on
// some route orderings) - ipKeyGenerator handles IPv6 subnets correctly,
// which a raw req.ip string does not.
function userOrIpKey(req) {
  return req.userId ? `user:${req.userId}` : ipKeyGenerator(req.ip);
}

// Same idea for the GLOBAL limiter, which is mounted at app level and therefore
// runs long before any authenticate() has set req.userId. It verifies the token
// itself (signature included - jwt.decode would let anyone put another user's id
// in the payload and burn through THEIR budget) so an authenticated request is
// counted against its own account rather than its IP address.
//
// Why it matters: keyed purely by IP, a shared NAT - a college lab, a hostel, an
// office - gave every student behind it ONE shared 100/min budget, so a handful
// of people drilling at the same time could 429 each other out of a working app.
// Unauthenticated traffic still falls back to per-IP, which is the right key for
// it. HS256 verification is microseconds; authenticate() re-verifies later.
//
// Tradeoff accepted: someone holding N accounts now gets N × 100/min instead of
// one shared IP budget. Registration is already the narrow point there (10/min
// per IP on the auth routes, plus email verification), and the routes that
// actually cost money have their own per-user AI limiter and daily caps, so the
// realistic abuse ceiling barely moves - whereas the shared-NAT breakage this
// removes was hitting real students.
function verifiedUserOrIpKey(req) {
  const header = req.headers.authorization || "";
  if (header.startsWith("Bearer ")) {
    try {
      const payload = jwt.verify(header.slice(7), SECRET);
      if (payload?.userId) return `user:${payload.userId}`;
    } catch {
      // Invalid/expired token - fall through to IP. authenticate() will 401 it.
    }
  }
  // Guests (MVP_PLAN.md §3.1) get the same treatment for the same reason: a
  // hostel full of students trying the app without logging in shouldn't share
  // one 100/min budget. The guest id is client-made, so rotating it could
  // dodge this key; guestIpLimiter below caps what one IP can do across all
  // its guest ids.
  const guest = guestIdFrom(req);
  if (guest) return `${ipKeyGenerator(req.ip)}|g:${guest}`;
  return ipKeyGenerator(req.ip);
}

// Global - every /api request. Loose enough that no real usage pattern
// should ever hit it; just stops a runaway script or scraper.
const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 100,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: verifiedUserOrIpKey,
  // The Razorpay webhook is exempt. It's authenticated by HMAC over the raw
  // body (so the limiter buys nothing), it arrives from a small pool of
  // Razorpay IPs, and Razorpay retries a failed delivery a limited number of
  // times. A 429 here means a user who genuinely paid never gets their plan -
  // the worst possible failure mode for this app, traded against no real
  // security gain.
  skip: (req) => req.path === "/billing/webhook" || req.path.startsWith("/admin/"),
  message: { error: "Too many requests. Please slow down and try again shortly." },
});

// Admin pages have their own, bigger budget. Stepping through question cards
// fetches one question per step, so a fast admin hit the 100/min global limit
// and then the whole app 429'd for a minute (R1, 15 Dec). Kept separate so
// admin browsing never uses up the app's budget. Every /admin route still
// needs requireAdmin, so this only loosens things for admins; anyone else
// gets a 403 before any real work.
const adminLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 600,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: verifiedUserOrIpKey,
  message: { error: "Too many requests. Please slow down and try again shortly." },
});

// Auth routes - login/register/forgot-password. Tighter, keyed by IP since
// there's no authenticated user yet at this point in the request.
const authLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => ipKeyGenerator(req.ip),
  message: { error: "Too many attempts. Please wait a minute and try again." },
});

// Highest ceiling any tier defines - what admins get, so an operator running
// a bulk/QA script against their own account never rate-limits themselves.
const MAX_TIER_RATE = Math.max(
  ...Object.values(TIERS).map((t) => t.aiRateLimitPerMin || 0)
);

// Per-minute AI ceiling for this request. Unknown/missing tier → free-tier
// value: the safe direction to fail, since an unresolved tier means we can't
// prove the user is entitled to more.
function aiLimitForRequest(req) {
  if (req.userRole === "admin") return MAX_TIER_RATE;
  const tier = getTier(req.userTier || DEFAULT_TIER);
  return tier.aiRateLimitPerMin || getTier(DEFAULT_TIER).aiRateLimitPerMin;
}

// AI routes - the ones that actually call the model (evaluate, coach
// reading-map/attempts/exchange, my-questions draft generation,
// batch-evaluate). Keyed per-user, not per-IP, so one heavy user can't use
// up the whole office's/campus NAT's shared budget.
const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: aiLimitForRequest,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: userOrIpKey,
  message: { error: "You're sending AI requests too quickly. Please wait a moment and try again." },
});

// Billing mutations - order/subscription creation and the signature-verify
// callbacks. Tight on purpose:
//   • order creation hits Razorpay's API and writes a `payments` row, so an
//     unthrottled loop is both a cost and a junk-data problem;
//   • the /verify endpoints compare an attacker-supplied HMAC, and while
//     brute-forcing SHA-256 is not realistic, there is no legitimate reason to
//     offer an unlimited oracle for it.
// 10/min per authenticated user is far above any real checkout (a human buys
// once, occasionally retries) and far below anything scripted.
//
// ORDERING REQUIREMENT (same as aiLimiter): mount this AFTER authenticate, or
// userOrIpKey sees no req.userId and silently degrades to an IP key - which put
// everyone behind one NAT into a single shared 10/min checkout budget, so one
// user could lock the rest out of paying.
const billingLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: userOrIpKey,
  message: { error: "Too many billing requests. Please wait a minute and try again." },
});

// Guest traffic on the drill and skills routes, per IP, across every guest id
// that IP uses. Signed-in requests skip it (they're keyed by account in the
// global limiter). 600/min is several rapid-fire rounds at once for a whole
// classroom, and still stops a script minting guest ids to flood the guests
// table.
const guestIpLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 600,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => ipKeyGenerator(req.ip),
  skip: (req) => (req.headers.authorization || "").startsWith("Bearer "),
  message: { error: "Too many requests from this network. Please wait a minute and try again." },
});

// Feedback and problem reports (MVP_PLAN.md §3.15): 20 in 10 minutes per
// person is far more than anyone writes by hand, and keeps a script from
// filling the admin inbox.
const feedbackLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: userOrIpKey,
  message: { error: "That's a lot of feedback at once. Wait a few minutes and send the rest." },
});

module.exports = {
  adminLimiter, apiLimiter, authLimiter, aiLimiter, billingLimiter, guestIpLimiter, feedbackLimiter, aiLimitForRequest };
