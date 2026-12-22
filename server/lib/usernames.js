// Auto-assigned usernames (MVP_PLAN.md §3.16). Nobody picks a username at
// sign-up any more; one is made from the email or Google name and can be
// changed in Profile. Usernames are 3-30 characters of [a-z0-9_].
const crypto = require("crypto");
const db = require("../db");

function baseFrom(text) {
  const b = String(text || "").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 12);
  return b.length >= 3 ? b : "student";
}

const taken = async (u) => !!(await db.get("SELECT 1 FROM users WHERE LOWER(username) = LOWER($1)", [u]));

// "riya" -> "riya482". digits=false tries the bare base first (Google names,
// as before), then adds digits only if it's taken.
async function uniqueUsername(text, { digits = true } = {}) {
  const base = baseFrom(text);
  if (!digits && !(await taken(base))) return base;
  for (let i = 0; i < 12; i++) {
    const len = i < 8 ? 3 : 5;
    const u = `${base}${crypto.randomInt(10 ** (len - 1), 10 ** len)}`;
    if (!(await taken(u))) return u;
  }
  return `${base}${Date.now().toString(36)}`;
}

module.exports = { uniqueUsername, baseFrom };
