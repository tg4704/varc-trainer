require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const compression = require("compression");
const path = require("path");
const fs = require("fs");
const logger = require("./logger");
const { apiLimiter, adminLimiter, guestIpLimiter } = require("./lib/rateLimiters");

// ── Sentry (error monitoring) - init before anything else ────────────────────
// @sentry/node v8: init() wires automatic instrumentation (uncaught exceptions,
// unhandled rejections), but errors routes pass to next(err) only reach Sentry
// once setupExpressErrorHandler(app) is registered below, after all routes.
let Sentry = null;
if (process.env.SENTRY_DSN) {
  try {
    Sentry = require("@sentry/node");
    Sentry.init({
      dsn: process.env.SENTRY_DSN,
      environment: process.env.NODE_ENV || "production",
      tracesSampleRate: 0.1,
    });
  } catch {
    console.warn("Sentry init failed - continuing without it");
    Sentry = null;
  }
}

const app = express();

// Which commit is live. Railway's "Redeploy" can rebuild an older deployment,
// and this header is how to tell from outside.
const APP_VERSION = (process.env.RAILWAY_GIT_COMMIT_SHA || "dev").slice(0, 7);
app.use((req, res, next) => {
  res.setHeader("X-App-Version", APP_VERSION);
  next();
});

// contentSecurityPolicy off: the single Railway service also serves the
// built React app's static HTML/JS, and a default CSP would need real
// tuning (inline styles, font/analytics origins, etc.) to not break it -
// worth doing as a deliberate follow-up once the app is stable, not bundled
// into this pass. The other helmet defaults (X-Frame-Options/clickjacking,
// X-Content-Type-Options, etc.) are safe to turn on immediately.
app.use(helmet({ contentSecurityPolicy: false }));

// Trust exactly one proxy hop. In production the chain is
// Cloudflare → Railway's edge → this process, and Railway sets a single
// X-Forwarded-For that already ends with the real client IP.
//
// Without this, Express reports the proxy's address as req.ip for EVERY
// request, which quietly defeats three security controls at once: the
// per-IP auth limiter (10/min) becomes a 10/min ceiling for the entire
// internet, the global limiter likewise, and login lockout keys every
// attacker to the same bucket as every legitimate user. `1` rather than
// `true` on purpose - `true` trusts the whole X-Forwarded-For chain, which
// a client can prepend arbitrary addresses to in order to forge its own IP
// and rotate around the rate limiter.
app.set("trust proxy", 1);

// gzip/brotli-negotiated compression on every response - API JSON payloads
// (question lists, dashboard) and the static client build both benefit;
// cuts bandwidth and Railway egress cost for close to zero CPU overhead.
app.use(compression());

// CORS allowlist - was previously wide open (bare `cors()`), which lets any
// site's JS make authenticated-looking requests to this API using a
// visitor's stored token. FRONTEND_URL already exists for the OAuth
// redirect flow (see routes/auth.js); reused here so there's one source of
// truth for "what origin is actually allowed to call us."
const allowedOrigins = [
  (process.env.FRONTEND_URL || "http://localhost:5173").replace(/\/$/, ""),
  "http://localhost:5173",
];
app.use(cors({
  origin(origin, callback) {
    // No Origin header = same-origin request (curl, server-to-server, the
    // app's own static frontend served from this same process) - allow it.
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    callback(Object.assign(new Error("Not allowed by CORS"), { status: 403 }));
  },
  credentials: true,
}));

// Body size cap - without this, an attacker (or a bug) can POST an
// arbitrarily large body; on the AI routes specifically that becomes an
// expensive prompt, not just a memory/bandwidth problem. 100kb comfortably
// covers the longest real payload (a full reading-map submission plus
// article text) with headroom.
app.use(express.json({
  limit: "100kb",
  // Stash the raw body so the Razorpay webhook can verify its HMAC signature
  // over the exact bytes (a re-serialized req.body wouldn't match).
  verify: (req, res, buf) => { req.rawBody = buf; },
}));

// Health check - for uptime monitoring (UptimeRobot / Better Stack). Does a
// real DB round-trip so a healthy HTTP response can't mask a dead database.
// Registered before the rate limiter so external monitor pings never count
// against it and never need auth.
app.get("/api/health", async (req, res) => {
  try {
    await require("./db").get("SELECT 1");
    res.json({ ok: true });
  } catch (e) {
    res.status(503).json({ ok: false, error: "Database unavailable" });
  }
});

// Global rate limit - see server/lib/rateLimiters.js for the "Balanced"
// profile and the tighter per-route limiters (auth, AI) applied downstream.
app.use("/api", apiLimiter);

// ── Request logger ────────────────────────────────────────────────────────────
// Logs every API request with method, path, status, and duration.
app.use((req, res, next) => {
  const start = Date.now();
  res.on("finish", () => {
    // Skip static asset noise - only log API routes
    if (!req.path.startsWith("/api")) return;
    const ms = Date.now() - start;
    const level = res.statusCode >= 500 ? "error" : res.statusCode >= 400 ? "warn" : "info";
    logger[level](`${req.method} ${req.path} ${res.statusCode}`, { ms, status: res.statusCode });
  });
  next();
});

// ── API routes ────────────────────────────────────────────────────────────────
app.use("/api/auth", require("./routes/auth"));
app.use("/api/account", require("./routes/account"));
app.use("/api/admin", adminLimiter, require("./routes/admin"));
app.use("/api/bulletins", require("./routes/bulletins"));
// The old app's routes (sessions, questions, attempts, evaluate, dashboard,
// my-questions, coach) were deleted in M14 (MVP_PLAN.md §3.21); their tables
// stay. Billing is unmounted, not deleted: routes/billing.js and its lib files
// are kept for when payments come back after the MVP.
// Skill-gym revamp (MVP_PLAN.md §3.20). Guests use these too, so each guest
// IP also gets a ceiling of its own (rateLimiters.js, guestIpLimiter).
app.use("/api/skills", guestIpLimiter, require("./routes/skills"));
app.use("/api/drill", guestIpLimiter, require("./routes/drill"));
app.use("/api/daily", guestIpLimiter, require("./routes/daily"));
app.use("/api/me", guestIpLimiter, require("./routes/me"));
app.use("/api/progress", guestIpLimiter, require("./routes/progress"));
app.use("/api/leaderboard", guestIpLimiter, require("./routes/leaderboard"));
// Discussions are off for now (R1, 15 Dec): too much to moderate this early. The code stays in
// routes/discuss.js and the posts stay in the database, so it can come back.
// app.use("/api/discuss", guestIpLimiter, require("./routes/discuss"));
app.use("/api/sprint", guestIpLimiter, require("./routes/sprint"));
app.use("/api/mixed", guestIpLimiter, require("./routes/mixed"));
app.use("/api/mocks", guestIpLimiter, require("./routes/mocks"));
app.use("/api/feedback", guestIpLimiter, require("./routes/feedback").feedback);
app.use("/api/items", guestIpLimiter, require("./routes/feedback").items);

// /sitemap.xml, built from the skill list (server/lib/sitemap.js). Before the
// static build so a stale file there can never shadow it.
const { sitemapXml } = require("./lib/sitemap");
app.get("/sitemap.xml", (req, res) => {
  res.type("application/xml");
  res.setHeader("Cache-Control", "public, max-age=3600");
  res.send(sitemapXml(process.env.FRONTEND_URL || "https://www.graspr.in"));
});

// ── Serve React build in production ──────────────────────────────────────────
// When Railway runs `npm run build` for the client, the output lands at client/dist/.
// Express then serves it statically and catches SPA deep links with the wildcard.
const distPath = path.join(__dirname, "../client/dist");
if (fs.existsSync(distPath)) {
  // The old app's addresses get a permanent redirect to the closest new page.
  const { redirectFor } = require("./lib/oldRoutes");
  app.get("*", (req, res, next) => {
    const to = redirectFor(req.path);
    return to ? res.redirect(301, to) : next();
  });

  // Hashed assets are immutable - cache them hard. index.html must NOT be
  // cached so a new deploy is picked up immediately (prevents stale bundles
  // that reference chunk hashes the server no longer has).
  app.use(
    express.static(distPath, {
      setHeaders: (res, filePath) => {
        if (filePath.endsWith("index.html")) {
          res.setHeader("Cache-Control", "no-cache");
        } else if (filePath.includes(`${path.sep}assets${path.sep}`)) {
          res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
        }
      },
    })
  );

  // SPA catch-all: any non-API GET returns index.html so React Router handles it.
  // IMPORTANT: never fall through to index.html for static-asset requests
  // (e.g. a stale client requesting a deleted /assets/*.js chunk). Returning
  // HTML for a missing .js makes the browser execute HTML as JS → cryptic
  // "n is not a function" crashes. Return 404 so React.lazy throws a proper
  // ChunkLoadError instead.
  app.get("*", (req, res) => {
    // Unknown API paths and static-asset requests must NOT fall through to
    // index.html - returning HTML for a missing /api/* or /assets/*.js makes
    // clients parse HTML as JSON/JS (cryptic crashes). Return a real 404.
    if (req.path.startsWith("/api/") || req.path.startsWith("/assets/") || path.extname(req.path)) {
      return res.status(404).json({ error: "Not found" });
    }
    res.setHeader("Cache-Control", "no-cache");
    res.sendFile(path.join(distPath, "index.html"));
  });
}

// Forwards errors passed to next(err) to Sentry - must be registered after
// all routes/middleware and before the final error handler below, or errors
// thrown inside routes never reach Sentry (only truly uncaught exceptions
// would, via the automatic instrumentation from Sentry.init() above).
if (Sentry) {
  Sentry.setupExpressErrorHandler(app);
}

// ── Global async error handler ────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err);
  // Respect a real status the error already carries (e.g. express.json()'s
  // body-size-limit rejection is a genuine 413, not a server fault) instead
  // of flattening everything to 500 - a 413 response also carries a much
  // more actionable message for the client than a generic server error.
  // Postgres refusing a value for its column type (22P02 "not a number",
  // 22003 "number out of range") means the request carried a bad id that a
  // route didn't catch: the caller's mistake, so a 400, never a 500.
  const badValue = err.code === "22P02" || err.code === "22003";
  if (badValue) err.message = "That isn't a valid number.";
  const status = badValue ? 400 : err.status || err.statusCode || 500;
  const isProd = process.env.NODE_ENV === "production";
  let message;
  if (status === 413) {
    message = "Request body too large.";
  } else if (status < 500 && err.message) {
    // 4xx from our own code - the message is intentional and safe to show.
    message = err.message;
  } else {
    // 5xx = unexpected. Never leak internals (DB errors, file paths) to the
    // client in production; full detail still goes to console + Sentry above.
    message = isProd ? "Internal server error" : (err.message || "Internal server error");
  }
  res.status(status).json({ error: message });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  logger.info(`VARC Trainer server started`, { port: PORT, env: process.env.NODE_ENV || "development" });
  // Sweep expired admin trash (Drills/Coach soft-deletes) now + daily.
  require("./lib/trash").startTrashSweeper();
  // Delete guests (and their data) unseen for 60 days, now + daily.
  require("./lib/guestSweep").startGuestSweeper();
});
