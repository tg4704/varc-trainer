// Reads a Cookie request header by hand. The app sets only one cookie of its
// own (the Google sign-in nonce, routes/auth.js), so this saves pulling in
// cookie-parser. Setting cookies goes through Express's built-in res.cookie().

// Returns { name: value } for every cookie in the header. The first cookie
// with a given name wins, as in the `cookie` package. Values are
// percent-decoded when that's valid and left as sent when it isn't. The
// result has no prototype, so a cookie named "__proto__" is just a key.
function parseCookies(header) {
  const out = Object.create(null);
  if (typeof header !== "string" || !header) return out;
  for (const part of header.split(";")) {
    const eq = part.indexOf("=");
    if (eq < 0) continue;
    const name = part.slice(0, eq).trim();
    if (!name || name in out) continue;
    let value = part.slice(eq + 1).trim();
    if (value.length >= 2 && value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1);
    try {
      value = decodeURIComponent(value);
    } catch {
      // malformed %-escape: keep the raw text
    }
    out[name] = value;
  }
  return out;
}

module.exports = { parseCookies };
