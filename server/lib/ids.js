// Shared id coercion for anything that reaches a Postgres integer column.
//
// Postgres rejects a non-numeric value for an integer column with a 22P02
// error. On a route whose handler has no try/catch that surfaced as an
// unhandled promise rejection, which Node 15+ turns into a process exit - so
// `{"sessionId":"abc"}` took the whole server down rather than returning a 400.
// Validating at the edge keeps a malformed id a 400: never a 500, never a crash.
//
// Range-checked against Postgres' 4-byte integer on purpose. parseInt happily
// returns 1e21 for "999999999999999999999", and Number.isInteger(1e21) is true,
// so a plain parseInt + Number.isInteger guard let an out-of-range value
// through to the driver and produced exactly the same crash.
const PG_INT_MAX = 2147483647;

// Returns a positive 32-bit integer, or null if the value can't be one.
function toIntId(value) {
  if (typeof value === "number") {
    return Number.isSafeInteger(value) && value > 0 && value <= PG_INT_MAX ? value : null;
  }
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  // Reject "12abc", "1e5", "-1", " " and friends before Number() coerces them.
  if (!/^\d+$/.test(trimmed)) return null;
  const n = Number(trimmed);
  return Number.isSafeInteger(n) && n > 0 && n <= PG_INT_MAX ? n : null;
}

module.exports = { toIntId, PG_INT_MAX };
