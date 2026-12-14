// Guest data that never turns into an account is deleted after 60 days with
// no visit (MVP_PLAN.md §2, and the Privacy Policy says so). Deleting the
// guest row removes everything it owns: every table with a guest_id has
// ON DELETE CASCADE. A guest who signed in already had their data moved to
// the account (skills/merge.js); that row is only an id and dates kept for
// the admin funnel, so it stays.
"use strict";

const GUEST_TTL_DAYS = 60;

// `runner` is anything with run(sql, params) returning { rowCount }. Tests pass
// their own connection; loading ../db would start the server's migrations.
async function purgeStaleGuests(days = GUEST_TTL_DAYS, runner = require("../db")) {
  const r = await runner.run(
    `DELETE FROM guests
      WHERE merged_into_user_id IS NULL AND merged_at IS NULL
        AND last_seen_at < NOW() - make_interval(days => $1::int)`,
    [days]
  );
  return r.rowCount || 0;
}

// Once at start, then daily. Failures are logged, never fatal.
function startGuestSweeper() {
  const sweep = async () => {
    try {
      const n = await purgeStaleGuests();
      if (n) console.log(`[guests] deleted ${n} guest(s) unseen for ${GUEST_TTL_DAYS} days`);
    } catch (e) {
      console.error("[guests] sweep failed:", e.message);
    }
  };
  sweep();
  const timer = setInterval(sweep, 24 * 60 * 60 * 1000);
  if (timer.unref) timer.unref();
  return timer;
}

module.exports = { GUEST_TTL_DAYS, purgeStaleGuests, startGuestSweeper };
