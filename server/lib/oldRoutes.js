// Addresses from the old app (before the M14 cleanup, MVP_PLAN.md §3.21) and
// the new page closest to each. The server answers them with a 301 so old
// bookmarks, emails and search results land somewhere useful; the client has
// the same list (OLD_ROUTES in client/src/App.jsx) for the dev server and
// in-app links. Keep the two in step.
"use strict";

// [old path, new path]. An entry ending in "/*" also covers everything under it.
const OLD_ROUTES = [
  ["/pricing", "/"],
  ["/my-plan", "/profile"],
  ["/refunds", "/terms"],
  ["/blog", "/"],
  ["/faq", "/"],
  ["/register", "/login"],
  ["/verify-email", "/login"],
  ["/forgot-password", "/login"],
  ["/reset-password", "/login"],
  ["/choose-username", "/profile"],
  ["/profile/customize", "/profile"],
  ["/setup", "/"],
  ["/results", "/progress"],
  ["/session-review", "/progress"],
  ["/dashboard", "/progress"],
  ["/my-questions/*", "/progress"],
  ["/coach/*", "/varc"],
];

function redirectFor(pathname) {
  const p = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  for (const [from, to] of OLD_ROUTES) {
    if (from.endsWith("/*")) {
      const base = from.slice(0, -2);
      if (p === base || p.startsWith(base + "/")) return to;
    } else if (p === from) {
      return to;
    }
  }
  return null;
}

module.exports = { OLD_ROUTES, redirectFor };
