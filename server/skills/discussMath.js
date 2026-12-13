// The rules behind the daily discussion (MVP_PLAN.md §3.11), with no
// database, so they can be unit tested on their own.
"use strict";

const BODY_MAX = 1000;
const HIDE_AT = 3; // reports before a post is hidden
const HOURLY_MAX = 10; // posts a user can make in any hour
const REASONS = {
  rude: "Rude or abusive",
  spam: "Spam or ads",
  off: "Off topic",
  other: "Something else",
};

// Plain text only. Control characters go, runs of blank lines shrink to
// one, and the ends are trimmed. Returns { body } or { error }.
function cleanBody(raw) {
  if (typeof raw !== "string") return { error: "Write something first" };
  const body = raw
    .replace(/\r\n?/g, "\n")
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000B-\u001F\u007F​-‏‪-‮⁦-⁩]/g, "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  if (!body) return { error: "Write something first" };
  if (body.length > BODY_MAX) return { error: `Keep it under ${BODY_MAX} characters (this is ${body.length})` };
  return { body };
}

// When a user who has hit the hourly limit can post again: an hour after
// the oldest post that still counts. `recent` is their post times in the
// last hour, oldest first.
function nextPostAt(recent, now = Date.now()) {
  if (recent.length < HOURLY_MAX) return null;
  const oldest = new Date(recent[recent.length - HOURLY_MAX]).getTime();
  return new Date(Math.max(now, oldest + 60 * 60 * 1000));
}

// Rows (oldest first) into the thread a viewer sees. Top-level posts in
// order with their replies under them.
//   - A hidden post shows as hidden, without its text, except to its author.
//   - A deleted post keeps its place only if it has replies left to show.
function buildThread(rows, viewerId, reportedByMe = new Set()) {
  const shape = (r) => {
    const mine = r.user_id === viewerId;
    const deleted = !!r.deleted_at;
    const hidden = !deleted && !!r.hidden_at;
    return {
      id: Number(r.id),
      author: deleted ? null : r.username,
      mine: mine && !deleted,
      slot: r.slot === null || r.slot === undefined ? null : Number(r.slot),
      body: deleted || (hidden && !mine) ? null : r.body,
      state: deleted ? "deleted" : hidden ? "hidden" : "ok",
      createdAt: r.created_at,
      reported: reportedByMe.has(Number(r.id)),
    };
  };
  const top = [];
  const byId = new Map();
  for (const r of rows) {
    if (r.parent_id) continue;
    const p = { ...shape(r), replies: [] };
    top.push(p);
    byId.set(p.id, p);
  }
  for (const r of rows) {
    if (!r.parent_id) continue;
    const parent = byId.get(Number(r.parent_id));
    if (!parent) continue;
    const reply = shape(r);
    if (reply.state !== "deleted") parent.replies.push(reply);
  }
  return top.filter((p) => p.state !== "deleted" || p.replies.length > 0);
}

// How many posts a thread has that people can read.
const countVisible = (thread) =>
  thread.reduce((n, p) => n + (p.state === "ok" ? 1 : 0) + p.replies.filter((r) => r.state === "ok").length, 0);

module.exports = { BODY_MAX, HIDE_AT, HOURLY_MAX, REASONS, cleanBody, nextPostAt, buildThread, countVisible };
