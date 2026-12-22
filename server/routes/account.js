const express = require("express");
const router = express.Router();
const db = require("../db");
const { authenticate } = require("../auth");

// GET /api/account/export - DPDP data-portability right. Returns every row
// tied to the logged-in user as one JSON document (profile, sessions,
// attempts, coach sessions/attempts, SR cards). Excludes password_hash.
router.get("/export", authenticate, async (req, res, next) => {
  try {
    const userId = req.userId;

    const [user, sessions, attempts, coachSessions, coachAttempts, srCards, reps, skills, points, dailyAnswers, dailyDays, streakDays, earnedBadges, posts, reports, sprintEntries, mockLogs, mockItems, feedbackRows, flagRows, sharpChecks, mixedSets] = await Promise.all([
      db.get(
        `SELECT id, username, email, name, avatar_id, favorite_topic, bio,
                tier, daily_goal, hide_from_leaderboards, cat_year, weak_section, created_at
         FROM users WHERE id = $1`,
        [userId]
      ),
      db.all("SELECT * FROM sessions WHERE user_id = $1 ORDER BY id", [userId]),
      db.all(
        `SELECT a.* FROM attempts a
         JOIN sessions s ON s.id = a.session_id
         WHERE s.user_id = $1 ORDER BY a.id`,
        [userId]
      ),
      db.all("SELECT * FROM coach_sessions WHERE user_id = $1 ORDER BY id", [userId]),
      db.all(
        `SELECT ca.* FROM coach_attempts ca
         JOIN coach_sessions cs ON cs.id = ca.coach_session_id
         WHERE cs.user_id = $1 ORDER BY ca.id`,
        [userId]
      ),
      db.all("SELECT * FROM sr_cards WHERE user_id = $1 ORDER BY id", [userId]),
      // the skill gym (revamp)
      db.all(
        `SELECT id, skill_id, level, item_id, context, response_json, is_correct, time_ms, created_at
         FROM reps WHERE user_id = $1 ORDER BY id`,
        [userId]
      ),
      db.all("SELECT skill_id, level, unlocked_level, mastered_at, fresh_at, sharp_at, updated_at FROM user_skills WHERE user_id = $1 ORDER BY skill_id", [userId]),
      db.all("SELECT * FROM points_ledger WHERE user_id = $1 ORDER BY id", [userId]),
      db.all("SELECT date, slot, rep_id, is_correct, time_ms, created_at FROM daily_answers WHERE user_id = $1 ORDER BY date, slot", [userId]),
      db.all("SELECT * FROM daily_completions WHERE user_id = $1 ORDER BY date", [userId]),
      db.all("SELECT date, kind, created_at FROM streak_events WHERE user_id = $1 ORDER BY date", [userId]),
      db.all("SELECT badge_id, earned_at FROM user_badges WHERE user_id = $1 ORDER BY earned_at", [userId]),
      db.all(
        `SELECT p.id, p.daily_date::text AS date, s.sprint_date::text AS sprint_date, p.parent_id, p.slot, p.body,
                p.created_at, p.hidden_at, p.deleted_at, p.deleted_by
         FROM discussion_posts p LEFT JOIN sprints s ON s.id = p.sprint_id WHERE p.user_id = $1 ORDER BY p.id`,
        [userId]
      ),
      db.all("SELECT post_id, reason, created_at FROM post_reports WHERE user_id = $1 ORDER BY id", [userId]),
      db.all(
        `SELECT s.sprint_date::text AS date, e.started_at, e.submitted_at, e.answers_json, e.score, e.correct, e.wrong, e.skipped, e.time_ms, e.rank
         FROM sprint_entries e JOIN sprints s ON s.id = e.sprint_id WHERE e.user_id = $1 ORDER BY e.id`,
        [userId]
      ),
      db.all("SELECT id, series, mock_name, taken_on::text AS taken_on, scores_json, created_at, updated_at FROM mock_logs WHERE user_id = $1 ORDER BY id", [userId]),
      db.all(
        `SELECT i.mock_log_id, i.position, i.section, i.topic_key, i.outcome, i.reason, i.time_sec
         FROM mock_log_items i JOIN mock_logs m ON m.id = i.mock_log_id WHERE m.user_id = $1 ORDER BY i.mock_log_id, i.position`,
        [userId]
      ),
      db.all("SELECT kind, route, skill_id, rating, body, contact, created_at FROM feedback WHERE user_id = $1 ORDER BY id", [userId]),
      db.all(
        "SELECT rep_id, skill_id, reason, note, status, resolution, created_at FROM item_flags WHERE user_id = $1 ORDER BY id",
        [userId]
      ),
      db.all("SELECT skill_id, date::text AS date, was, created_at FROM sharp_checks WHERE user_id = $1 ORDER BY id", [userId]),
      db.all("SELECT step, started_at, submitted_at, answers_json, correct, wrong, skipped, time_ms, passed FROM mixed_sets WHERE user_id = $1 ORDER BY id", [userId]),
    ]);

    res.setHeader("Content-Disposition", `attachment; filename="graspr-data-export-${userId}.json"`);
    res.json({
      exportedAt: new Date().toISOString(),
      profile: user,
      sessions,
      attempts,
      coachSessions,
      coachAttempts,
      spacedRepetitionCards: srCards,
      skillReps: reps,
      skills,
      points,
      dailyAnswers,
      dailyCompletions: dailyDays,
      streakEvents: streakDays,
      badges: earnedBadges,
      discussionPosts: posts,
      reportsMade: reports,
      sprintEntries,
      mocks: mockLogs.map((m) => ({ ...m, lostQuestions: mockItems.filter((i) => i.mock_log_id === m.id) })),
      feedbackSent: feedbackRows,
      problemsReported: flagRows,
      keepSharpChecks: sharpChecks,
      mixedSets,
    });
  } catch (e) { next(e); }
});

// DELETE /api/account/reset
// Deletes ALL practice history for the authenticated user - Drills sessions
// and attempts, Coach sessions and attempts, and the spaced-repetition queue.
// The user account itself is preserved - they stay logged in.
//
// Coach + SR were originally missed here, which is why a "reset" user still
// saw passages/questions marked as already attempted: coach_attempts rows
// survived (Coach history and its per-passage "attempted" state read from
// them), as did sr_cards. Keep this list in sync with the per-user tables
// deleted in DELETE / below - anything the user thinks of as "my progress"
// belongs in both.
router.delete("/reset", authenticate, async (req, res, next) => {
  try {
    const userId = req.userId;

    await db.transaction(async (client) => {
      // Children first in every case (FK to the parent session row).
      await client.query(
        `DELETE FROM attempts WHERE session_id IN (
           SELECT id FROM sessions WHERE user_id = $1
         )`,
        [userId]
      );
      await client.query("DELETE FROM sessions WHERE user_id = $1", [userId]);

      await client.query(
        `DELETE FROM coach_attempts WHERE coach_session_id IN (
           SELECT id FROM coach_sessions WHERE user_id = $1
         )`,
        [userId]
      );
      await client.query("DELETE FROM coach_sessions WHERE user_id = $1", [userId]);

      await client.query("DELETE FROM sr_cards WHERE user_id = $1", [userId]);

      // the skill gym (revamp): answers, levels and points
      await client.query("DELETE FROM points_ledger WHERE user_id = $1", [userId]);
      await client.query("DELETE FROM user_skills WHERE user_id = $1", [userId]);
      // the daily set, the streak it makes, badges, Sprints and mocks. A
      // Sprint that hasn't closed keeps its entry: one go each.
      await client.query("DELETE FROM daily_answers WHERE user_id = $1", [userId]);
      await client.query("DELETE FROM daily_completions WHERE user_id = $1", [userId]);
      await client.query("DELETE FROM streak_events WHERE user_id = $1", [userId]);
      await client.query("DELETE FROM user_badges WHERE user_id = $1", [userId]);
      await client.query("DELETE FROM mock_logs WHERE user_id = $1", [userId]);
      await client.query(
        "DELETE FROM sprint_entries WHERE user_id = $1 AND sprint_id IN (SELECT id FROM sprints WHERE finalized_at IS NOT NULL)",
        [userId]
      );
      await client.query("DELETE FROM sharp_checks WHERE user_id = $1", [userId]);
      await client.query("DELETE FROM mixed_sets WHERE user_id = $1", [userId]);
      await client.query("DELETE FROM reps WHERE user_id = $1", [userId]);
    });

    res.json({ ok: true, message: "All practice data has been reset." });
  } catch (e) { next(e); }
});

// DELETE /api/account - permanently deletes the account and everything tied
// to it. Unlike /reset, the user row itself is removed and the token becomes
// invalid. Rows other users might rely on (question_flags, api_calls, any
// questions/passages this user authored) are anonymised (user_id -> NULL)
// rather than deleted outright, so shared data/audit history survives.
router.delete("/", authenticate, async (req, res, next) => {
  try {
    const userId = req.userId;

    // Deleting the account wouldn't stop a monthly plan from charging.
    const plan = await db.get(
      "SELECT 1 AS ok FROM subscriptions WHERE user_id = $1 AND status IN ('authenticated', 'active', 'pending') AND NOT cancel_at_cycle_end",
      [userId]
    );
    if (plan) return res.status(409).json({ error: "You have a monthly plan running. Cancel it first, then delete your account." });

    await db.transaction(async (client) => {
      await client.query("DELETE FROM otp_tokens WHERE user_id = $1", [userId]);
      await client.query("DELETE FROM sr_cards WHERE user_id = $1", [userId]);
      await client.query(
        `DELETE FROM attempts WHERE session_id IN (SELECT id FROM sessions WHERE user_id = $1)`,
        [userId]
      );
      await client.query("DELETE FROM sessions WHERE user_id = $1", [userId]);
      await client.query(
        `DELETE FROM coach_attempts WHERE coach_session_id IN (SELECT id FROM coach_sessions WHERE user_id = $1)`,
        [userId]
      );
      await client.query("DELETE FROM coach_sessions WHERE user_id = $1", [userId]);
      await client.query("UPDATE question_flags SET flagged_by_user_id = NULL WHERE flagged_by_user_id = $1", [userId]);
      await client.query("UPDATE questions SET author_user_id = NULL WHERE author_user_id = $1", [userId]);
      await client.query("UPDATE passages SET author_user_id = NULL WHERE author_user_id = $1", [userId]);
      await client.query("UPDATE api_calls SET user_id = NULL WHERE user_id = $1", [userId]);
      // Money records stay, without the person; so do things an admin wrote.
      await client.query("UPDATE payments SET user_id = NULL WHERE user_id = $1", [userId]);
      await client.query("UPDATE payments SET granted_by = NULL WHERE granted_by = $1", [userId]);
      await client.query("UPDATE subscriptions SET user_id = NULL WHERE user_id = $1", [userId]);
      await client.query("UPDATE ai_prompts SET updated_by = NULL WHERE updated_by = $1", [userId]);
      await client.query("UPDATE bulletins SET created_by = NULL WHERE created_by = $1", [userId]);
      await client.query("DELETE FROM users WHERE id = $1", [userId]);
    });

    res.json({ ok: true, message: "Account deleted." });
  } catch (e) { next(e); }
});

module.exports = router;
