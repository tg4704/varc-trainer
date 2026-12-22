const express = require("express");
const router  = express.Router();
const bcrypt  = require("bcryptjs");
const crypto  = require("crypto");
const db      = require("../db");
const { signToken, authenticate } = require("../auth");
const { sendOtpEmail, sendAccountExistsNotice } = require("../email");
const { authLimiter } = require("../lib/rateLimiters");
const loginLockout = require("../lib/loginLockout");
const { validateBody } = require("../lib/validate");
const {
  registerSchema, loginSchema, verifyEmailSchema, resendOtpSchema,
  forgotPasswordSchema, resetPasswordSchema, usernamePatchSchema, namePatchSchema,
  avatarPatchSchema, profilePatchSchema, passwordPatchSchema,
  emailStartSchema, emailVerifySchema,
} = require("../lib/schemas");
const { SECRET } = require("../lib/secret");
const { uniqueUsername } = require("../lib/usernames");
const { mergeFromRequest, mergeGuestIntoUser } = require("../skills/merge");

// Passwords. bcrypt at cost 12, always through the async calls: bcryptjs's
// *Sync versions hold the whole server for about a quarter of a second per
// call, so a burst of logins would stall everyone else's requests.
const BCRYPT_COST = 12;
const MIN_PASSWORD = 8;
// Compared against when an account has no password hash, so a login for an
// address with no account costs the same time as one with a wrong password.
const DUMMY_HASH = bcrypt.hashSync(crypto.randomBytes(16).toString("hex"), BCRYPT_COST);
const BAD_LOGIN = "Incorrect email, username or password.";
const { parseCookies } = require("../lib/cookies");
const {
  STATE_TTL_MS, NONCE_COOKIE, BIND_COOKIE, EXCHANGE_CODE_TTL_SEC,
  newNonce, makeOAuthState, verifyOAuthState, nonceMatches, nonceCookieOptions,
  bindCookieOptions, newExchangeCode, hashExchangeCode, isExchangeCode, bindMatches,
} = require("../lib/oauthState");

// ── Google OAuth config ───────────────────────────────────────────────────────
const GOOGLE_CLIENT_ID     = process.env.GOOGLE_CLIENT_ID;
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const FRONTEND_URL = (process.env.FRONTEND_URL || "http://localhost:5173").replace(/\/$/, "");
const BACKEND_URL  = (process.env.BACKEND_URL  || "http://localhost:3001").replace(/\/$/, "");

// The OAuth state, its browser-binding nonce and the one-time exchange code
// live in lib/oauthState.js (pure, unit tested). See the comment there.

// ── Helpers ───────────────────────────────────────────────────────────────────

function publicUser(u) {
  return {
    id: u.id,
    username: u.username,
    email: u.email,
    name: u.name || null,
    avatarId: u.avatar_id || null,
    favoriteTopic: u.favorite_topic || null,
    bio: u.bio || null,
    role: u.role || "user",
    hideFromLeaderboards: !!u.hide_from_leaderboards,
    createdAt: u.created_at,
  };
}

// Keep in sync with AVATAR_IDS in client/src/lib/avatars.js.
// Keep in sync with client/src/lib/avatars.js.
const VALID_GRADIENT_IDS = ["teal", "periwinkle", "amber", "coral", "violet", "sky", "rose", "lime"];
const VALID_ICON_NAMES = ["book", "target", "spark", "flame", "send", "link", "flag", "pencil"];
const VALID_TOPICS = ["economics", "history", "humanities", "philosophy", "science", "social"];

// Validates the "kind:value[:bg]" encoded avatar string (or a bare legacy
// gradient id with no colon). Icons/gradients are checked against the fixed
// allowlists above; emoji just gets a generous length cap (multi-codepoint
// emoji can be several UTF-16 units) rather than a synced allowlist.
function isValidAvatarId(raw) {
  if (typeof raw !== "string" || !raw) return false;
  if (!raw.includes(":")) return VALID_GRADIENT_IDS.includes(raw);
  const [kind, value, bg] = raw.split(":");
  if (kind === "grad") return VALID_GRADIENT_IDS.includes(value);
  if (kind === "icon") return VALID_ICON_NAMES.includes(value) && (bg == null || VALID_GRADIENT_IDS.includes(bg));
  if (kind === "emoji") return value.length > 0 && value.length <= 8;
  return false;
}

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

function generateOtp() {
  return String(crypto.randomInt(100000, 1000000));
}

// The first time someone proves they own an address that was registered but
// never verified. Whoever registered it may not be them, so the password
// they set stops working, along with any login made with it. The real owner
// is signed in by the code or by Google, and can set a password of their own
// with "forgot password".
async function claimUnverified(userId, googleId = null) {
  await db.run(
    `UPDATE users SET email_verified = 1, password_hash = NULL, token_version = token_version + 1,
            google_id = COALESCE($2, google_id)
     WHERE id = $1 AND email_verified = 0`,
    [userId, googleId]
  );
  return db.get("SELECT * FROM users WHERE id = $1", [userId]);
}

// One more try at a code, counted before the code is compared, so a burst of
// guesses sent together can't get more than the limit between them. Returns
// how many tries have now been used, or null when there are none left.
async function takeTry(tokenId, limit) {
  const r = await db.get(
    "UPDATE otp_tokens SET attempts = attempts + 1 WHERE id = $1 AND used = 0 AND attempts < $2 RETURNING attempts",
    [tokenId, limit]
  );
  return r ? r.attempts : null;
}

function hashOtp(otp) {
  return crypto.createHash("sha256").update(otp).digest("hex");
}

// Create a new OTP record; invalidates any previous unused OTPs for same user+purpose.
async function createOtp(userId, purpose) {
  const otp       = generateOtp();
  const hash      = hashOtp(otp);
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();
  await db.run(
    "UPDATE otp_tokens SET used = 1 WHERE user_id = $1 AND purpose = $2 AND used = 0",
    [userId, purpose]
  );
  await db.run(
    "INSERT INTO otp_tokens (user_id, token_hash, purpose, expires_at) VALUES ($1, $2, $3, $4)",
    [userId, hash, purpose, expiresAt]
  );
  return otp;
}

// Shown both when a real account has no outstanding code AND when the email
// isn't registered at all — the two cases must be indistinguishable from the
// outside so the OTP routes can't be used to enumerate accounts.
const NO_ACTIVE_CODE = "No active code found. Please request a new one.";

// Verify an OTP. Returns { ok, error }.
async function verifyOtp(userId, otp, purpose) {
  const hash  = hashOtp(otp);
  const token = await db.get(
    "SELECT * FROM otp_tokens WHERE user_id = $1 AND purpose = $2 AND used = 0 ORDER BY id DESC LIMIT 1",
    [userId, purpose]
  );

  if (!token) return { ok: false, error: NO_ACTIVE_CODE };
  if (new Date(token.expires_at) < new Date()) {
    await db.run("UPDATE otp_tokens SET used = 1 WHERE id = $1", [token.id]);
    return { ok: false, error: "Code has expired. Please request a new one." };
  }
  const tries = await takeTry(token.id, 5);
  if (tries === null) {
    return { ok: false, error: "Too many incorrect attempts. Please request a new code." };
  }
  if (token.token_hash !== hash) {
    const left = 5 - tries;
    return { ok: false, error: `Incorrect code. ${left} attempt${left !== 1 ? "s" : ""} remaining.` };
  }

  // Valid - mark used
  const claimed = await db.run("UPDATE otp_tokens SET used = 1 WHERE id = $1 AND used = 0", [token.id]);
  return claimed.rowCount ? { ok: true } : { ok: false, error: NO_ACTIVE_CODE };
}

// One code a minute per user and purpose, and 5 an hour, so an inbox can't be
// flooded and a code can't be guessed at by asking for new ones all day.
async function canResend(userId, purpose) {
  const recent = await db.all(
    `SELECT created_at FROM otp_tokens
     WHERE user_id = $1 AND purpose = $2 AND created_at > NOW() - INTERVAL '1 hour' ORDER BY id DESC`,
    [userId, purpose]
  );
  if (!recent.length) return { allowed: true };
  const age = (Date.now() - new Date(recent[0].created_at).getTime()) / 1000;
  return { allowed: age >= 60 && recent.length < 5 };
}

// ── POST /api/auth/register ───────────────────────────────────────────────────
// try/catch + next is load-bearing, not decoration: Express 4 does not catch a
// rejected async handler, and Node turns the unhandled rejection into a process
// exit - so a transient DB error here would take the whole server down instead
// of failing one signup.
router.post("/register", authLimiter, validateBody(registerSchema), async (req, res, next) => {
  try {
  const { username, email, password, name } = req.body || {};
  if (!username || !email || !password)
    return res.status(400).json({ error: "Username, email, and password are required" });
  if (username.length < 3)
    return res.status(400).json({ error: "Username must be at least 3 characters" });
  if (!EMAIL_RE.test(email))
    return res.status(400).json({ error: "Please enter a valid email address" });
  if (password.length < MIN_PASSWORD)
    return res.status(400).json({ error: "Use at least 8 characters for your password." });

  // Username collisions stay an immediate, specific error - usernames are
  // already intentionally public/checkable live via GET /username-available
  // (used while picking a name, and again on Profile), so there's no new
  // leak in confirming one is taken here.
  if (!/^[a-z0-9_]+$/i.test(username))
    return res.status(400).json({ error: "Use 3 to 30 letters, numbers or underscores for your username." });
  const usernameTaken = await db.get("SELECT id FROM users WHERE LOWER(username) = LOWER($1)", [username]);
  if (usernameTaken) {
    return res.status(409).json({ error: "That username is already taken" });
  }

  // Email collisions are handled generically on purpose: confirming/denying
  // that a specific email is registered lets an attacker run a scraped
  // email list through this endpoint and build a list of real Graspr users
  // (classic account-enumeration attack). Instead of telling the requester,
  // notify the actual account owner and respond exactly like a fresh signup
  // succeeded - the requester can't tell the difference either way.
  const emailTaken = await db.get("SELECT id FROM users WHERE email = $1", [email]);
  if (emailTaken) {
    sendAccountExistsNotice(email).catch((e) =>
      console.error("[auth] account-exists notice failed:", e.message)
    );
    return res.json({ requiresVerification: true, email });
  }

  const hash   = await bcrypt.hash(password, BCRYPT_COST);
  const result = await db.run(
    "INSERT INTO users (username, email, password_hash, name, email_verified, terms_accepted_at) VALUES ($1, $2, $3, $4, 0, NOW()) RETURNING id",
    [username, email, hash, (name || "").trim() || null]
  );
  const user   = await db.get("SELECT * FROM users WHERE id = $1", [result.lastId]);

  // Send verification OTP
  try {
    const otp = await createOtp(user.id, "email_verification");
    await sendOtpEmail(email, otp, "email_verification");
  } catch (e) {
    console.error("[auth] Failed to send verification email:", e.message);
    // Don't fail registration - user can request resend
  }

  res.json({ requiresVerification: true, email });
  } catch (e) { next(e); }
});

// ── POST /api/auth/login ──────────────────────────────────────────────────────
router.post("/login", authLimiter, validateBody(loginSchema), async (req, res, next) => {
  try {
    const { identifier, password } = req.body || {};
    if (!identifier || !password)
      return res.status(400).json({ error: "Username/email and password are required" });

    // Locked out: the same message as a wrong password below, so this never
    // reveals that a lockout (or the account) exists.
    if (loginLockout.isLocked(identifier, req.ip)) {
      return res.status(401).json({ error: BAD_LOGIN });
    }

    const user = await db.get(
      "SELECT * FROM users WHERE username = $1 OR email = $2",
      [identifier, identifier]
    );
    // No such account, an account with no password (Google or email-code
    // only), and a wrong password all get the same answer and take about the
    // same time: a bcrypt compare runs every time, against a dummy hash when
    // there's no real one. Otherwise the message, or how fast it came back,
    // would tell anyone whether an address has an account here.
    const ok = await bcrypt.compare(password, user?.password_hash || DUMMY_HASH);
    if (!user || !user.password_hash || !ok) {
      loginLockout.recordFailure(identifier, req.ip);
      return res.status(401).json({ error: BAD_LOGIN });
    }
    loginLockout.clearFailures(identifier, req.ip);

    if (!user.email_verified) {
      // Silently resend a fresh OTP so the user doesn't have to click "resend"
      try {
        const rate = await canResend(user.id, "email_verification");
        if (rate.allowed) {
          const otp = await createOtp(user.id, "email_verification");
          sendOtpEmail(user.email, otp, "email_verification").catch(() => {});
        }
      } catch {}
      return res.status(403).json({
        requiresVerification: true,
        email: user.email,
        error: "Please verify your email address before logging in.",
      });
    }

    const merged = await mergeFromRequest(req, user.id);
    res.json({ token: signToken(user), user: publicUser(user), merged });
  } catch (e) { next(e); }
});

// ── POST /api/auth/verify-email ───────────────────────────────────────────────
// authLimiter: this route mints a session token, so it belongs in the same
// 10/min/IP bucket as login/register. Without it, any weakness here (an OTP
// brute-force, or the bypass described below) is exploitable at the much
// looser global 100/min rate.
router.post("/verify-email", authLimiter, validateBody(verifyEmailSchema), async (req, res, next) => {
  try {
    const { email, otp } = req.body || {};
    if (!email || !otp) return res.status(400).json({ error: "Email and code are required" });

    const user = await db.get("SELECT * FROM users WHERE email = $1", [email]);
    // An unknown email returns the SAME message an existing account with no
    // outstanding code gets, so this route can't be used to test whether an
    // address is registered — matching the anti-enumeration stance /register
    // and /forgot-password already take. Keep in sync with verifyOtp().
    if (!user) return res.status(400).json({ error: NO_ACTIVE_CODE });

    // SECURITY: the OTP is verified BEFORE any token is issued, for verified
    // and unverified accounts alike. A previous version short-circuited here
    // ("already verified — just log them in") and returned a signed session
    // token without ever checking the code, which let anyone log into any
    // verified account knowing only its email address.
    const result = await verifyOtp(user.id, String(otp).trim(), "email_verification");
    if (!result.ok) return res.status(400).json({ error: result.error });

    // Idempotent: a no-op when the account was already verified.
    await db.run("UPDATE users SET email_verified = 1 WHERE id = $1", [user.id]);
    const merged = await mergeFromRequest(req, user.id);
    res.json({ token: signToken(user), user: publicUser(user), merged });
  } catch (e) { next(e); }
});

// ── POST /api/auth/resend-otp ─────────────────────────────────────────────────
// authLimiter: this route sends real email on demand, so it's both an
// enumeration surface and a way to spam a victim's inbox from one IP.
router.post("/resend-otp", authLimiter, validateBody(resendOtpSchema), async (req, res, next) => {
  try {
    const { email, purpose } = req.body || {};
    if (!email || !purpose) return res.status(400).json({ error: "Email and purpose are required" });
    if (!["email_verification", "password_reset"].includes(purpose))
      return res.status(400).json({ error: "Invalid purpose" });

    const user = await db.get("SELECT * FROM users WHERE email = $1", [email]);
    if (!user) {
      // Byte-identical to the success response below. Returning a *different*
      // shape here (previously an extra `message` field) was itself the tell
      // that the address is unregistered.
      return res.json({ ok: true });
    }

    const rate = await canResend(user.id, purpose);
    // too soon: nothing is sent, and the answer is the one an address with no
    // account gets, so this can't be used to find out who has one
    if (!rate.allowed) return res.json({ ok: true });

    try {
      const otp = await createOtp(user.id, purpose);
      await sendOtpEmail(email, otp, purpose);
      res.json({ ok: true });
    } catch (e) {
      console.error("[auth] resend-otp error:", e.message);
      res.status(500).json({ error: "Failed to send email. Please try again." });
    }
  } catch (e) { next(e); }
});

// ── POST /api/auth/forgot-password ───────────────────────────────────────────
router.post("/forgot-password", authLimiter, validateBody(forgotPasswordSchema), async (req, res, next) => {
  try {
    const { email } = req.body || {};
    if (!email) return res.status(400).json({ error: "Email is required" });

    const user = await db.get("SELECT * FROM users WHERE email = $1", [email]);
    // Always return the same response to prevent email enumeration
    if (!user) return res.json({ ok: true });

    const rate = await canResend(user.id, "password_reset");
    // too soon: nothing is sent, and the answer is the one an address with no
    // account gets, so this can't be used to find out who has one
    if (!rate.allowed) return res.json({ ok: true });

    try {
      const otp = await createOtp(user.id, "password_reset");
      await sendOtpEmail(email, otp, "password_reset");
    } catch (e) {
      console.error("[auth] forgot-password email error:", e.message);
      // Still return ok so as not to reveal email existence
    }

    res.json({ ok: true });
  } catch (e) { next(e); }
});

// ── POST /api/auth/reset-password ────────────────────────────────────────────
// Rate-limited too - this takes an OTP code, and without a limit here the
// same rate-limit gap that protects login would otherwise let someone brute
// force the 6-digit reset code.
router.post("/reset-password", authLimiter, validateBody(resetPasswordSchema), async (req, res, next) => {
  try {
    const { email, otp, newPassword } = req.body || {};
    if (!email || !otp || !newPassword)
      return res.status(400).json({ error: "Email, code, and new password are required" });
    if (newPassword.length < MIN_PASSWORD)
      return res.status(400).json({ error: "Use at least 8 characters for your password." });

    let user = await db.get("SELECT * FROM users WHERE email = $1", [email]);
    // Same generic response as "no outstanding code" — see NO_ACTIVE_CODE.
    // A 404 here previously made this route an email-enumeration oracle,
    // undoing the hardening applied to /register and /forgot-password.
    if (!user) return res.status(400).json({ error: NO_ACTIVE_CODE });

    const result = await verifyOtp(user.id, String(otp).trim(), "password_reset");
    if (!result.ok) return res.status(400).json({ error: result.error });

    // Completing a password-reset OTP round-trip proves control of the mailbox
    // just as strongly as the email_verification flow does, so mark the account
    // verified here too. Without this, resetting your password returned a
    // working session token while leaving email_verified = 0 — an unverified
    // account could use the whole app, contradicting the "login is blocked
    // until verified" invariant the onboarding checklist relies on.
    // Every other login on the account ends here (token_version).
    await db.run(
      "UPDATE users SET password_hash = $1, email_verified = 1, token_version = token_version + 1 WHERE id = $2",
      [await bcrypt.hash(newPassword, BCRYPT_COST), user.id]
    );
    user = await db.get("SELECT * FROM users WHERE id = $1", [user.id]);
    const merged = await mergeFromRequest(req, user.id);
    res.json({ token: signToken(user), user: publicUser(user), merged });
  } catch (e) { next(e); }
});

// ── GET /api/auth/google ──────────────────────────────────────────────────────
router.get("/google", (req, res) => {
  if (!GOOGLE_CLIENT_ID) {
    return res.status(503).json({ error: "Google OAuth is not configured on this server." });
  }
  // Tie this sign-in to this browser: the nonce goes into the signed state
  // and into a cookie only this browser holds; the callback needs both.
  const nonce  = newNonce();
  res.cookie(NONCE_COOKIE, nonce, { ...nonceCookieOptions(), maxAge: STATE_TTL_MS });
  const state  = makeOAuthState({ guestId: req.query.guest, then: req.query.then, nonce });
  const params = new URLSearchParams({
    client_id:     GOOGLE_CLIENT_ID,
    redirect_uri:  `${BACKEND_URL}/api/auth/google/callback`,
    response_type: "code",
    scope:         "openid email profile",
    access_type:   "offline",
    prompt:        "select_account",
    state,
  });
  res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params}`);
});

// ── GET /api/auth/google/callback ─────────────────────────────────────────────
router.get("/google/callback", async (req, res) => {
  const { code, state, error } = req.query;

  // The nonce cookie is good for one callback whatever happens next.
  const cookieNonce = parseCookies(req.headers.cookie)[NONCE_COOKIE];
  res.clearCookie(NONCE_COOKIE, nonceCookieOptions());

  if (error === "access_denied") {
    return res.redirect(`${FRONTEND_URL}/login?error=google_cancelled`);
  }
  const st = verifyOAuthState(state);
  if (!st) {
    return res.redirect(`${FRONTEND_URL}/login?error=google_state_invalid`);
  }
  // A state minted in another browser (or a cookie that has expired) fails
  // here, so nobody can finish their own Google sign-in in someone else's
  // browser and leave them logged in as the attacker.
  if (!nonceMatches(st.n, cookieNonce)) {
    console.warn("[google oauth] state nonce did not match the browser's cookie", { hasCookie: !!cookieNonce });
    return res.redirect(`${FRONTEND_URL}/login?error=google_state_invalid`);
  }
  if (!code) {
    return res.redirect(`${FRONTEND_URL}/login?error=google_no_code`);
  }

  try {
    // 1. Exchange auth code for tokens
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method:  "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body:    new URLSearchParams({
        code,
        client_id:     GOOGLE_CLIENT_ID,
        client_secret: GOOGLE_CLIENT_SECRET,
        redirect_uri:  `${BACKEND_URL}/api/auth/google/callback`,
        grant_type:    "authorization_code",
      }),
    });
    const tokens = await tokenRes.json();
    if (!tokenRes.ok) {
      console.error("[google oauth] token exchange failed:", tokens);
      return res.redirect(`${FRONTEND_URL}/login?error=google_token_failed`);
    }

    // 2. Get Google user profile
    const profileRes = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    });
    const gUser = await profileRes.json();
    const { id: googleId, email, name } = gUser;

    if (!googleId || !email || typeof email !== "string") {
      return res.redirect(`${FRONTEND_URL}/login?error=google_no_email`);
    }
    // Google accounts can carry an email Google never checked (a work
    // address typed in at sign-up). Linking by an unchecked email would let
    // someone take over the Graspr account that owns it, so it's refused.
    // (oauth2/v2/userinfo calls the flag verified_email.)
    if (gUser.verified_email !== true && gUser.email_verified !== true) {
      return res.redirect(`${FRONTEND_URL}/login?error=google_unverified`);
    }
    // Emails match ignoring case, the same as the email-code route, so
    // Riya@Gmail.com from Google finds the account riya@gmail.com made.
    const emailLower = email.trim().toLowerCase();

    // 3. Find or create user
    let user = await db.get("SELECT * FROM users WHERE google_id = $1", [googleId]);
    let isNewUser = false;

    if (!user) {
      // Check if email is already registered → link accounts
      user = await db.get("SELECT * FROM users WHERE LOWER(email) = $1 ORDER BY id LIMIT 1", [emailLower]);
      if (user && !user.email_verified) {
        user = await claimUnverified(user.id, googleId);
      } else if (user) {
        await db.run("UPDATE users SET google_id = $1 WHERE id = $2", [googleId, user.id]);
      } else {
        // New user. The username comes from their Google name and can be
        // changed in Profile; the consent line under the sign-in buttons is
        // their agreement to the Terms (§3.16), so it's stamped now.
        const username = await uniqueUsername(name || emailLower.split("@")[0], { digits: false });
        const ins = await db.run(
          `INSERT INTO users (username, email, password_hash, google_id, name, email_verified, role, terms_accepted_at)
           VALUES ($1, $2, NULL, $3, $4, 1, 'user', NOW()) RETURNING id`,
          [username, emailLower, googleId, name || null]
        );
        user = await db.get("SELECT * FROM users WHERE id = $1", [ins.lastId]);
        isNewUser = true;
      }
    }

    // Refresh user row (may have just been updated)
    user = await db.get("SELECT * FROM users WHERE id = $1", [user.id]);

    // 4. Bring the guest's progress along (it rode through Google in the state)
    if (st.g) {
      await mergeGuestIntoUser(st.g, user.id).catch((e) => console.error("[google oauth] guest merge failed:", e.message));
    }

    // 5. Hand the browser a one-time code, not the token: anything in this
    // URL ends up in browser history. The client swaps the code for the
    // token with POST /api/auth/oauth/exchange (single use, 60 seconds, and
    // only from this browser, which gets the bind cookie). The guest merge
    // above has already happened, so the exchange doesn't merge again.
    const { code: oneTimeCode, hash, bind, bindHash } = newExchangeCode();
    await db.run("DELETE FROM oauth_codes WHERE expires_at < NOW()").catch(() => {});
    await db.run(
      `INSERT INTO oauth_codes (code_hash, user_id, browser_hash, is_new, expires_at)
       VALUES ($1, $2, $3, $4, NOW() + make_interval(secs => $5))`,
      [hash, user.id, bindHash, isNewUser, EXCHANGE_CODE_TTL_SEC]
    );
    res.cookie(BIND_COOKIE, bind, { ...bindCookieOptions(), maxAge: EXCHANGE_CODE_TTL_SEC * 1000 });
    const newUserFlag = isNewUser ? "&newUser=1" : "";
    const thenParam   = st.p ? `&then=${encodeURIComponent(st.p)}` : "";
    res.redirect(`${FRONTEND_URL}/oauth-callback?code=${oneTimeCode}${newUserFlag}${thenParam}`);
  } catch (err) {
    console.error("[google oauth] callback error:", err);
    res.redirect(`${FRONTEND_URL}/login?error=google_failed`);
  }
});

// ── POST /api/auth/oauth/exchange { code } ───────────────────────────────────
// Swaps the one-time code from the Google callback for a sign-in token.
// Works once: the row is deleted as it's read, so a second call (or a race
// of two) gets nothing. An expired code, or one presented without the bind
// cookie of the browser that finished the sign-in, is burned and refused.
router.post("/oauth/exchange", authLimiter, async (req, res, next) => {
  try {
    res.set("Cache-Control", "no-store");
    const bindCookie = parseCookies(req.headers.cookie)[BIND_COOKIE];
    res.clearCookie(BIND_COOKIE, bindCookieOptions());
    const code = req.body?.code;
    const refuse = () => res.status(400).json({ error: "That sign-in link has expired. Try signing in again." });
    if (!isExchangeCode(code)) return refuse();
    const row = await db.get(
      `DELETE FROM oauth_codes WHERE code_hash = $1
       RETURNING user_id, browser_hash, is_new, (expires_at > NOW()) AS live`,
      [hashExchangeCode(code)]
    );
    if (!row || !row.live) return refuse();
    if (!bindMatches(row.browser_hash, bindCookie)) {
      console.warn("[google oauth] exchange code used without its browser's cookie", { hasCookie: !!bindCookie });
      return refuse();
    }
    const user = await db.get("SELECT * FROM users WHERE id = $1", [row.user_id]);
    if (!user) return refuse();
    db.run("UPDATE users SET last_seen_at = NOW() WHERE id = $1", [user.id]).catch(() => {});
    res.json({ token: signToken(user), user: publicUser(user), isNew: !!row.is_new });
  } catch (e) { next(e); }
});

// ── GET /api/auth/me ──────────────────────────────────────────────────────────
router.get("/me", authenticate, async (req, res, next) => {
  try {
    const user = await db.get("SELECT * FROM users WHERE id = $1", [req.userId]);
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json({ user: publicUser(user) });
    // Fire-and-forget after responding: this route runs on every app boot and
    // token revalidation, so it's the cheapest honest signal of "last active"
    // for the admin users table. Throttled to once an hour per user so a tab
    // that remounts repeatedly doesn't turn into a write per request.
    db.run(
      `UPDATE users SET last_seen_at = NOW()
       WHERE id = $1 AND (last_seen_at IS NULL OR last_seen_at < NOW() - INTERVAL '1 hour')`,
      [req.userId]
    ).catch(() => {});
  } catch (e) { next(e); }
});

// ── GET /api/auth/username-available ────────────────────────────────────────────
router.get("/username-available", async (req, res, next) => {
  try {
    const u = (req.query.u || "").trim();
    if (!u || u.length < 3 || u.length > 30 || !/^[a-z0-9_]+$/i.test(u)) {
      return res.json({ available: false });
    }
    const existing = await db.get("SELECT 1 FROM users WHERE LOWER(username) = LOWER($1)", [u]);
    res.json({ available: !existing });
  } catch (e) { next(e); }
});

// ── PATCH /api/auth/username ──────────────────────────────────────────────────
router.patch("/username", authenticate, validateBody(usernamePatchSchema), async (req, res, next) => {
  try {
    const { username } = req.body || {};
    if (!username || username.length < 3 || username.length > 30 || !/^[a-z0-9_]+$/i.test(username)) {
      return res.status(400).json({ error: "Use 3 to 30 letters, numbers or underscores for your username." });
    }
    const existing = await db.get(
      "SELECT 1 FROM users WHERE LOWER(username) = LOWER($1) AND id != $2",
      [username, req.userId]
    );
    if (existing) return res.status(409).json({ error: "That username is already taken" });
    await db.run("UPDATE users SET username = $1 WHERE id = $2", [username, req.userId]);
    const user = await db.get("SELECT * FROM users WHERE id = $1", [req.userId]);
    res.json({ user: publicUser(user) });
  } catch (e) { next(e); }
});

// ── POST /api/auth/accept-terms ───────────────────────────────────────────────
// Records 18+/Terms/Privacy consent for the logged-in user. Email signups capture
// this at registration; Google OAuth users have no such step, so the post-sign-in
// ChooseUsername screen calls this before letting a new user into the app. Only
// stamps the first acceptance so a re-visit can't overwrite the original date.
router.post("/accept-terms", authenticate, async (req, res, next) => {
  try {
    await db.run(
      "UPDATE users SET terms_accepted_at = NOW() WHERE id = $1 AND terms_accepted_at IS NULL",
      [req.userId]
    );
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// ── PATCH /api/auth/name ────────────────────────────────────────────────────
// Optional display name (powers "Good evening, {name}" greetings). Unlike
// username, not unique - trimmed, max 60 chars, empty string clears it to NULL.
router.patch("/name", authenticate, validateBody(namePatchSchema), async (req, res, next) => {
  try {
    const raw = (req.body?.name ?? "").trim();
    if (raw.length > 60) {
      return res.status(400).json({ error: "Name must be 60 characters or fewer" });
    }
    await db.run("UPDATE users SET name = $1 WHERE id = $2", [raw || null, req.userId]);
    const user = await db.get("SELECT * FROM users WHERE id = $1", [req.userId]);
    res.json({ user: publicUser(user) });
  } catch (e) { next(e); }
});

// ── PATCH /api/auth/avatar ────────────────────────────────────────────────────
router.patch("/avatar", authenticate, validateBody(avatarPatchSchema), async (req, res, next) => {
  try {
    const { avatarId } = req.body || {};
    if (!isValidAvatarId(avatarId)) {
      return res.status(400).json({ error: "Invalid avatar" });
    }
    await db.run("UPDATE users SET avatar_id = $1 WHERE id = $2", [avatarId, req.userId]);
    const user = await db.get("SELECT * FROM users WHERE id = $1", [req.userId]);
    res.json({ user: publicUser(user) });
  } catch (e) { next(e); }
});

// ── PATCH /api/auth/profile - Student Profile card (favorite topic + bio) ──
// Validated with .optional() (not .default()) on both fields deliberately -
// confirmed via a direct zod test that an omitted key stays absent (not
// filled in as undefined-then-dropped) in the parsed output, preserving the
// hasOwnProperty check below that this route's independent-field-save logic
// depends on (see the bio-reset bug this fixed earlier).
router.patch("/profile", authenticate, validateBody(profilePatchSchema), async (req, res, next) => {
  try {
    const body = req.body || {};
    const hasTopic = Object.prototype.hasOwnProperty.call(body, "favoriteTopic");
    const hasBio = Object.prototype.hasOwnProperty.call(body, "bio");

    if (hasTopic && body.favoriteTopic != null && !VALID_TOPICS.includes(body.favoriteTopic)) {
      return res.status(400).json({ error: "Invalid favoriteTopic" });
    }
    let trimmedBio;
    if (hasBio) {
      trimmedBio = (body.bio ?? "").toString().trim();
      if (trimmedBio.length > 240) {
        return res.status(400).json({ error: "Bio must be 240 characters or fewer" });
      }
    }

    // Only the field(s) actually sent are touched - each Student Profile row
    // (favorite topic, bio) saves independently, and a PATCH that omits one
    // must not wipe the other back to null.
    const current = await db.get("SELECT favorite_topic, bio FROM users WHERE id = $1", [req.userId]);
    const nextTopic = hasTopic ? (body.favoriteTopic || null) : current.favorite_topic;
    const nextBio = hasBio ? (trimmedBio || null) : current.bio;

    await db.run(
      "UPDATE users SET favorite_topic = $1, bio = $2 WHERE id = $3",
      [nextTopic, nextBio, req.userId]
    );
    const user = await db.get("SELECT * FROM users WHERE id = $1", [req.userId]);
    res.json({ user: publicUser(user) });
  } catch (e) { next(e); }
});

// ── PATCH /api/auth/password ──────────────────────────────────────────────────
router.patch("/password", authenticate, validateBody(passwordPatchSchema), async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body || {};
    if (!currentPassword || !newPassword)
      return res.status(400).json({ error: "Current and new password are required" });
    if (newPassword.length < MIN_PASSWORD)
      return res.status(400).json({ error: "Use at least 8 characters for your password." });

    const user = await db.get("SELECT * FROM users WHERE id = $1", [req.userId]);
    if (!user.password_hash) {
      return res.status(400).json({
        error: "This account uses Google sign-in and has no password. Use 'Forgot password' to set one.",
      });
    }
    if (!(await bcrypt.compare(currentPassword, user.password_hash)))
      return res.status(401).json({ error: "Current password is incorrect" });

    // ends every other login; this browser gets a fresh token in the reply
    await db.run(
      "UPDATE users SET password_hash = $1, token_version = token_version + 1 WHERE id = $2",
      [await bcrypt.hash(newPassword, BCRYPT_COST), req.userId]
    );
    const fresh = await db.get("SELECT id, token_version FROM users WHERE id = $1", [req.userId]);
    res.json({ ok: true, token: signToken(fresh) });
  } catch (e) { next(e); }
});

// ── Email-code sign-in (MVP_PLAN.md §3.16) ───────────────────────────────────
// One flow for logging in and signing up: type an email, get a 6-digit code,
// type it in. A new address gets an account when the code is right. Codes
// live in otp_tokens under purpose 'login', keyed by email (there may be no
// user yet), stored as an HMAC so a database leak doesn't hand out codes.
const LOGIN_CODE_TTL_MS = 10 * 60 * 1000;
const LOGIN_CODE_TRIES = 5;
const LOGIN_CODES_PER_HOUR = 5; // per address, so one inbox can't be flooded
const codeKey = crypto.createHash("sha256").update(`graspr-login-code:${SECRET}`).digest();
const hashLoginCode = (email, code) => crypto.createHmac("sha256", codeKey).update(`${email}|${code}`).digest("hex");

// POST /api/auth/email/start { email }
// Says the same thing whether or not the address has an account.
router.post("/email/start", authLimiter, validateBody(emailStartSchema), async (req, res, next) => {
  try {
    const { email } = req.body;
    const recent = await db.all(
      `SELECT created_at FROM otp_tokens
       WHERE email = $1 AND purpose = 'login' AND created_at > NOW() - INTERVAL '1 hour'
       ORDER BY id DESC`,
      [email]
    );
    if (recent.length) {
      const age = (Date.now() - new Date(recent[0].created_at).getTime()) / 1000;
      if (age < 60) {
        const wait = Math.ceil(60 - age);
        return res.status(429).json({ error: `Wait ${wait} seconds before asking for another code.`, wait });
      }
    }
    if (recent.length >= LOGIN_CODES_PER_HOUR) {
      return res.status(429).json({ error: "That's a lot of codes for one address. Try again in an hour, or use Google." });
    }

    const code = String(crypto.randomInt(0, 1000000)).padStart(6, "0");
    await db.run("UPDATE otp_tokens SET used = 1 WHERE email = $1 AND purpose = 'login' AND used = 0", [email]);
    await db.run(
      "INSERT INTO otp_tokens (user_id, email, token_hash, purpose, expires_at) VALUES (NULL, $1, $2, 'login', $3)",
      [email, hashLoginCode(email, code), new Date(Date.now() + LOGIN_CODE_TTL_MS).toISOString()]
    );
    try {
      await sendOtpEmail(email, code, "login");
    } catch (e) {
      console.error("[auth] login code email failed:", e.message);
      return res.status(502).json({ error: "We couldn't send the email. Try again, or use Google." });
    }
    res.json({ ok: true, expiresInSec: LOGIN_CODE_TTL_MS / 1000 });
  } catch (e) { next(e); }
});

// POST /api/auth/email/verify { email, code }
// Right code: log in, creating the account if the address is new, and bring
// the guest's progress along (X-Guest-Id).
router.post("/email/verify", authLimiter, validateBody(emailVerifySchema), async (req, res, next) => {
  try {
    const { email, code } = req.body;
    const row = await db.get(
      "SELECT * FROM otp_tokens WHERE email = $1 AND purpose = 'login' AND used = 0 ORDER BY id DESC LIMIT 1",
      [email]
    );
    const wrong = (error) => res.status(400).json({ error });
    if (!row) return wrong("That code has expired. Ask for a new one.");
    if (new Date(row.expires_at) < new Date()) {
      await db.run("UPDATE otp_tokens SET used = 1 WHERE id = $1", [row.id]);
      return wrong("That code has expired. Ask for a new one.");
    }
    const tries = await takeTry(row.id, LOGIN_CODE_TRIES);
    if (tries === null) return wrong("Too many wrong tries. Ask for a new code.");
    const given = Buffer.from(hashLoginCode(email, code));
    const want = Buffer.from(row.token_hash);
    if (given.length !== want.length || !crypto.timingSafeEqual(given, want)) {
      const left = LOGIN_CODE_TRIES - tries;
      return wrong(left > 0 ? `That code isn't right. ${left} ${left === 1 ? "try" : "tries"} left.` : "Too many wrong tries. Ask for a new code.");
    }
    // Claim the code; if two requests race with the same code, only one wins.
    const claimed = await db.run("UPDATE otp_tokens SET used = 1 WHERE id = $1 AND used = 0", [row.id]);
    if (!claimed.rowCount) return wrong("That code has already been used. Ask for a new one.");

    let user = await db.get("SELECT * FROM users WHERE LOWER(email) = $1 ORDER BY id LIMIT 1", [email]);
    let isNew = false;
    if (!user) {
      const username = await uniqueUsername(email.split("@")[0]);
      const ins = await db.run(
        `INSERT INTO users (username, email, password_hash, email_verified, role, terms_accepted_at)
         VALUES ($1, $2, NULL, 1, 'user', NOW()) RETURNING id`,
        [username, email]
      );
      user = await db.get("SELECT * FROM users WHERE id = $1", [ins.lastId]);
      isNew = true;
    } else if (!user.email_verified) {
      // they've just shown they own the inbox
      user = await claimUnverified(user.id);
    }
    db.run("UPDATE users SET last_seen_at = NOW() WHERE id = $1", [user.id]).catch(() => {});

    const merged = await mergeFromRequest(req, user.id);
    res.json({ token: signToken(user), user: publicUser(user), isNew, merged });
  } catch (e) { next(e); }
});

module.exports = router;
module.exports.makeOAuthState = makeOAuthState;
module.exports.verifyOAuthState = verifyOAuthState;
