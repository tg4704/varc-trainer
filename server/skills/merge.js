// Moving a guest's progress to their account when they sign in (MVP_PLAN.md
// §3.1). One transaction, and nothing is dropped:
//   reps           re-owned to the user
//   skill levels   the higher level per skill wins
//   points         ledger rows re-owned, so the balances add up
//   daily answers  union by date and item (the account's own answer wins)
//   streak days    union of completions, Keep sharp checks and freeze/repair days; the streak
//                  is worked out from these, so it's simply recomputed
//   badges         union, keeping the earliest date
const db = require("../db");
const { guestIdFrom } = require("../lib/owner");

async function mergeGuestIntoUser(guestId, userId) {
  let moved = { reps: 0, points: 0, skills: 0, days: 0 };
  await db.transaction(async (c) => {
    const guest = await c.query("SELECT id FROM guests WHERE id = $1 FOR UPDATE", [guestId]);
    if (!guest.rowCount) return;

    const reps = await c.query("UPDATE reps SET user_id = $1, guest_id = NULL WHERE guest_id = $2", [userId, guestId]);

    const skills = await c.query(
      `INSERT INTO user_skills (user_id, skill_id, level, unlocked_level, mastered_at, fresh_at, sharp_at, updated_at)
       SELECT $1, skill_id, level, unlocked_level, mastered_at, fresh_at, sharp_at, NOW() FROM user_skills WHERE guest_id = $2
       ON CONFLICT (user_id, skill_id) WHERE user_id IS NOT NULL DO UPDATE SET
         unlocked_level = GREATEST(user_skills.unlocked_level, EXCLUDED.unlocked_level),
         level = GREATEST(user_skills.unlocked_level, EXCLUDED.unlocked_level),
         mastered_at = LEAST(user_skills.mastered_at, EXCLUDED.mastered_at),
         fresh_at = GREATEST(user_skills.fresh_at, EXCLUDED.fresh_at),
         sharp_at = LEAST(user_skills.sharp_at, EXCLUDED.sharp_at),
         updated_at = NOW()`,
      [userId, guestId]
    );
    await c.query("DELETE FROM user_skills WHERE guest_id = $1", [guestId]);

    const pts = await c.query(
      "UPDATE points_ledger SET user_id = $1, guest_id = NULL WHERE guest_id = $2 RETURNING delta",
      [userId, guestId]
    );

    // Daily answers, completions and streak days: the account keeps its own
    // row where both have one for the same day, and takes the guest's
    // where it has none.
    await c.query(
      `INSERT INTO daily_answers (user_id, date, slot, rep_id, is_correct, time_ms, created_at)
       SELECT $1, date, slot, rep_id, is_correct, time_ms, created_at FROM daily_answers WHERE guest_id = $2
       ON CONFLICT (user_id, date, slot) WHERE user_id IS NOT NULL DO NOTHING`,
      [userId, guestId]
    );
    await c.query("DELETE FROM daily_answers WHERE guest_id = $1", [guestId]);
    const days = await c.query(
      `INSERT INTO daily_completions (user_id, date, correct_count, completed_at)
       SELECT $1, date, correct_count, completed_at FROM daily_completions WHERE guest_id = $2
       ON CONFLICT (user_id, date) WHERE user_id IS NOT NULL DO NOTHING`,
      [userId, guestId]
    );
    await c.query("DELETE FROM daily_completions WHERE guest_id = $1", [guestId]);
    // a day half done as a guest and half as the user is a whole day now
    await c.query(
      `INSERT INTO daily_completions (user_id, date, correct_count)
       SELECT $1, date, COUNT(*) FILTER (WHERE is_correct) FROM daily_answers
       WHERE user_id = $1 GROUP BY date HAVING COUNT(DISTINCT slot) >= 3
       ON CONFLICT (user_id, date) WHERE user_id IS NOT NULL DO NOTHING`,
      [userId]
    );
    await c.query(
      `INSERT INTO streak_events (user_id, date, kind, created_at)
       SELECT $1, date, kind, created_at FROM streak_events WHERE guest_id = $2
       ON CONFLICT (user_id, date) WHERE user_id IS NOT NULL DO NOTHING`,
      [userId, guestId]
    );
    await c.query("DELETE FROM streak_events WHERE guest_id = $1", [guestId]);
    // Keep sharp checks count as streak days too
    await c.query(
      `INSERT INTO sharp_checks (user_id, skill_id, date, was, created_at)
       SELECT $1, skill_id, date, was, created_at FROM sharp_checks WHERE guest_id = $2
       ON CONFLICT (user_id, skill_id, date) WHERE user_id IS NOT NULL DO NOTHING`,
      [userId, guestId]
    );
    await c.query("DELETE FROM sharp_checks WHERE guest_id = $1", [guestId]);
    await c.query(
      `INSERT INTO user_badges (user_id, badge_id, earned_at)
       SELECT $1, badge_id, earned_at FROM user_badges WHERE guest_id = $2
       ON CONFLICT (user_id, badge_id) WHERE user_id IS NOT NULL
       DO UPDATE SET earned_at = LEAST(user_badges.earned_at, EXCLUDED.earned_at)`,
      [userId, guestId]
    );
    await c.query("DELETE FROM user_badges WHERE guest_id = $1", [guestId]);

    // feedback and problem reports sent as a guest are the account's now
    await c.query("UPDATE feedback SET user_id = $1, guest_id = NULL WHERE guest_id = $2", [userId, guestId]);
    await c.query("UPDATE item_flags SET user_id = $1, guest_id = NULL WHERE guest_id = $2", [userId, guestId]);

    await c.query("UPDATE guests SET merged_into_user_id = $1, merged_at = COALESCE(merged_at, NOW()) WHERE id = $2", [userId, guestId]);
    moved = {
      reps: reps.rowCount,
      skills: skills.rowCount,
      points: pts.rows.reduce((a, r) => a + r.delta, 0),
      days: days.rowCount,
    };
  });
  return moved;
}

// Called by every sign-in route with the request that signed in. The browser
// sends its guest id on every request, so whichever way someone logs in,
// what they did as a guest comes with them. A failure here is logged and
// swallowed: losing the merge is bad, but failing the login over it is worse.
async function mergeFromRequest(req, userId) {
  const guestId = guestIdFrom(req);
  if (!guestId) return null;
  try {
    return await mergeGuestIntoUser(guestId, userId);
  } catch (e) {
    console.error("[merge] guest merge failed:", e.message);
    return { failed: true };
  }
}

module.exports = { mergeGuestIntoUser, mergeFromRequest };
