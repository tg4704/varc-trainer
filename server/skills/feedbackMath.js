// The rules for feedback and problem reports (MVP_PLAN.md §3.15). Pure, so
// they're unit tested in feedbackMath.test.js.
//
// Feedback comes from two places:
//   general   the tab on every page: a 1 to 5 rating and/or some words, and
//             a way to reach them if they want a reply
//   comeback  the one-time "What would make you come back tomorrow?" after
//             the third drill: words only, once per person
//   topic     "Can't find your topic?" on the Mock Doctor form: the section
//             and the topic someone couldn't find, words only
// Problem reports are about one question someone answered, named by its rep.

const KINDS = ["general", "comeback", "topic"];
const FLAG_REASONS = {
  wrong: "The answer key is wrong",
  confusing: "The question is confusing",
  typo: "A typo or it looks broken",
  other: "Something else",
};
const LIMITS = { body: 2000, comeback: 500, topic: 300, note: 1000, contact: 120, route: 200 };

// Control characters out (newlines and tabs stay), ends trimmed.
const strip = (s) =>
  String(s ?? "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim();

// Just the path: no query string or hash, which can carry things people
// didn't mean to send (an email address in ?email=, a code).
function cleanRoute(raw) {
  let r = String(raw ?? "").trim();
  r = r.split(/[?#]/)[0];
  if (!r.startsWith("/") || r.startsWith("//")) return "/";
  r = r.replace(/[^\w\-/.:]/g, "");
  return r.slice(0, LIMITS.route) || "/";
}

// The skill a page is about, from its path: /drill/:id, /drill/:id/result
// and /practice/:id. `isSkill` says whether an id is real.
function skillFromRoute(route, isSkill) {
  const m = /^\/(?:drill|practice)\/([a-z0-9-]+)/.exec(route);
  return m && isSkill(m[1]) ? m[1] : null;
}

function cleanFeedback(raw = {}, isSkill = () => false) {
  const kind = raw.kind == null ? "general" : raw.kind;
  if (!KINDS.includes(kind)) return { error: "That isn't a kind of feedback we take" };
  const route = cleanRoute(raw.route);
  const skillId = skillFromRoute(route, isSkill);
  const body = strip(raw.body);

  if (kind === "comeback") {
    if (!body) return { error: "Write a few words first" };
    if (body.length > LIMITS.comeback) return { error: `Keep it under ${LIMITS.comeback} characters` };
    return { value: { kind, route, skillId, rating: null, body, contact: null } };
  }

  if (kind === "topic") {
    if (!body) return { error: "Say which topic you couldn't find" };
    if (body.length > LIMITS.topic) return { error: `Keep it under ${LIMITS.topic} characters` };
    return { value: { kind, route, skillId: null, rating: null, body, contact: null } };
  }

  let rating = null;
  if (raw.rating != null && raw.rating !== "") {
    rating = Number(raw.rating);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) return { error: "Pick a rating from 1 to 5" };
  }
  if (body.length > LIMITS.body) return { error: "Keep it under 2,000 characters" };
  if (!rating && !body) return { error: "Pick a rating or write a few words" };
  const contact = strip(raw.contact).replace(/\s+/g, " ");
  if (contact.length > LIMITS.contact) return { error: "That contact is too long" };
  return { value: { kind, route, skillId, rating, body, contact: contact || null } };
}

function cleanFlag(raw = {}) {
  const repId = Number(raw.repId);
  if (!Number.isSafeInteger(repId) || repId < 1) return { error: "Which question is this about?" };
  if (!Object.prototype.hasOwnProperty.call(FLAG_REASONS, raw.reason)) return { error: "Pick what's wrong" };
  const note = strip(raw.note);
  if (note.length > LIMITS.note) return { error: "Keep the note under 1,000 characters" };
  if (raw.reason === "other" && !note) return { error: "Say what's wrong in a few words" };
  return { value: { repId, reason: raw.reason, note } };
}

module.exports = { KINDS, FLAG_REASONS, LIMITS, cleanRoute, skillFromRoute, cleanFeedback, cleanFlag };
