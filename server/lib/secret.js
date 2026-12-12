// The JWT signing secret, in a module of its own so code that only needs the
// secret (rep tokens, their unit tests) doesn't have to load auth.js, which
// opens the database pool.
//
// Everything signed in this app (sign-in tokens, rep tokens, email-code
// hashes, the Google OAuth state) is keyed off this one value, so running
// with the public fallback below would make all of it forgeable. The
// fallback is therefore only allowed when NODE_ENV is positively known to be
// a local one. An unset or misspelled NODE_ENV counts as production: the
// billing code once failed open by checking `=== "production"` instead (see
// CLAUDE.md, "Payment Security Pass").

const DEV_FALLBACK = "dev-secret-change-me";
const LOCAL_ENVS = ["development", "test"];

function isLocalEnv(nodeEnv) {
  return LOCAL_ENVS.includes(nodeEnv);
}

// Returns the secret to sign with, or throws when the server must not start.
function resolveSecret(env = process.env) {
  const given = typeof env.JWT_SECRET === "string" ? env.JWT_SECRET.trim() : "";
  const local = isLocalEnv(env.NODE_ENV);
  if (given && (local || given !== DEV_FALLBACK)) return given;
  if (!local) {
    throw new Error(
      given
        ? "JWT_SECRET is set to the public development value. Refusing to start: anyone could forge sign-in tokens. Set a long random JWT_SECRET."
        : `JWT_SECRET is not set and NODE_ENV is ${JSON.stringify(env.NODE_ENV ?? null)}. ` +
          "Refusing to start: without it, sign-in tokens, rep tokens and email codes could be forged. " +
          'Set JWT_SECRET, or set NODE_ENV to "development" for local work.'
    );
  }
  if (env.NODE_ENV === "development") {
    console.warn("[secret] JWT_SECRET is not set; using the built-in development value. Never run like this in production.");
  }
  return DEV_FALLBACK;
}

module.exports = {
  SECRET: resolveSecret(process.env),
  resolveSecret,
  isLocalEnv,
  DEV_FALLBACK,
};
