// Moving a guest's progress to their account when they sign in (MVP_PLAN.md
// §3.1). One transaction, and nothing is dropped:
//   reps           re-owned to the user
//   skill levels   the higher level per skill wins
//   points         ledger rows re-owned, so the balances add up
// M5 extends this with daily completions, streak events and badges.
const db = require("../db");
const { guestIdFrom } = require("../lib/owner");

async function mergeGuestIntoUser(guestId, userId) {
  let moved = { reps: 0, points: 0, skills: 0 };
  await db.transaction(async (c) => {
    const guest = await c.query("SELECT id FROM guests WHERE id = $1 FOR UPDATE", [guestId]);
    if (!guest.rowCount) return;

    const reps = await c.query("UPDATE reps SET user_id = $1, guest_id = NULL WHERE guest_id = $2", [userId, guestId]);

    const skills = await c.query(
      `INSERT INTO user_skills (user_id, skill_id, level, unlocked_level, mastered_at, updated_at)
       SELECT $1, skill_id, level, unlocked_level, mastered_at, NOW() FROM user_skills WHERE guest_id = $2
       ON CONFLICT (user_id, skill_id) WHERE user_id IS NOT NULL DO UPDATE SET
         unlocked_level = GREATEST(user_skills.unlocked_level, EXCLUDED.unlocked_level),
         level = GREATEST(user_skills.unlocked_level, EXCLUDED.unlocked_level),
         mastered_at = LEAST(user_skills.mastered_at, EXCLUDED.mastered_at),
         updated_at = NOW()`,
      [userId, guestId]
    );
    await c.query("DELETE FROM user_skills WHERE guest_id = $1", [guestId]);

    const pts = await c.query(
      "UPDATE points_ledger SET user_id = $1, guest_id = NULL WHERE guest_id = $2 RETURNING delta",
      [userId, guestId]
    );

    await c.query("UPDATE guests SET merged_into_user_id = $1 WHERE id = $2", [userId, guestId]);
    moved = {
      reps: reps.rowCount,
      skills: skills.rowCount,
      points: pts.rows.reduce((a, r) => a + r.delta, 0),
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
