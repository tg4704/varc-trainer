// Question-membership and attempt-quota checks for ③ Drills attempt routes.
//
// A session freezes its question set into sessions.question_ids at creation
// (see routes/sessions.js). Both attempt routes answer with correctOptionIndex
// and trapOptionIndex, so without checking the submitted questionId against
// that frozen set, questionId is a free parameter and one throwaway session is
// enough to walk the whole bank and dump the entire answer key - defeating the
// "correctIndex never goes to the client" rule the rest of the app is built on.
const db = require("../db");

function sessionQuestionIds(session) {
  if (!session?.question_ids) return null;
  try {
    const ids = JSON.parse(session.question_ids);
    // Ids are TEXT in the questions table; normalise so a numeric-looking id
    // compares equal whether it arrived as 12 or "12".
    return Array.isArray(ids) && ids.length ? ids.map(String) : null;
  } catch {
    return null;
  }
}

// How many times this session may be answered for this question.
//
// Deliberately an occurrence COUNT, not a boolean. When the filtered pool is
// smaller than numQuestions, session creation repeats questions to fill the
// slots, so the same id can legitimately appear twice and the student answers
// it twice. A plain UNIQUE(session_id, question_id) would have broken exactly
// that case.
//
// Legacy sessions (created before question_ids was added in 2026-06) have no
// frozen set and return 0. They can no longer be created, and
// GET /sessions/:id/questions already reshuffles them on every call - so they
// aren't meaningfully resumable anyway. Refusing is better than leaving the
// answer-key hole open for a shape that only exists in old rows.
function sessionQuestionQuota(session, questionId) {
  const ids = sessionQuestionIds(session);
  if (!ids) return 0;
  const target = String(questionId);
  return ids.reduce((n, id) => (id === target ? n + 1 : n), 0);
}

function sessionAllowsQuestion(session, questionId) {
  return sessionQuestionQuota(session, questionId) > 0;
}

// Gate for "may this session record another attempt at this question?".
// Returns { ok: true } or { ok: false, status, error } for the caller to send.
//
// Without the quota half of this check, both attempt routes accepted unlimited
// re-submissions of the same question: a 1-question session could be made to
// hold 5 attempts, inflating the results screen and skewing accuracy, trap-rate
// and spaced-repetition state. The client only ever submits once per slot, so
// this rejects nothing the real flow does.
//
// Residual race: two genuinely simultaneous submits can both read the same
// count and both insert. That needs a unique index to close properly, which the
// repeat-question case above rules out. The exposure is one duplicate row from a
// double-click - the client already guards that - versus the deliberate,
// repeatable abuse this does close.
async function checkAttemptAllowed(session, questionId) {
  const quota = sessionQuestionQuota(session, questionId);
  if (quota === 0) {
    return { ok: false, status: 400, error: "That question isn't part of this session." };
  }
  const row = await db.get(
    "SELECT COUNT(*)::int AS n FROM attempts WHERE session_id = $1 AND question_id = $2",
    [session.id, questionId]
  );
  if ((row?.n || 0) >= quota) {
    return { ok: false, status: 409, error: "You've already answered this question in this session." };
  }
  return { ok: true };
}

module.exports = { sessionQuestionIds, sessionQuestionQuota, sessionAllowsQuestion, checkAttemptAllowed };
