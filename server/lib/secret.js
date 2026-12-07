// The JWT signing secret, in a module of its own so code that only needs the
// secret (rep tokens, their unit tests) doesn't have to load auth.js, which
// opens the database pool.
module.exports = { SECRET: process.env.JWT_SECRET || "dev-secret-change-me" };
