// Feedback (MVP_PLAN.md §3.15): the point of the MVP is to learn what
// students want, so there are three ways in.
//
//   FeedbackTab    a paper tab on the right edge of every page (tablets and
//                  up) that opens a short form: a 1 to 5 rating, some words,
//                  and a way to reply if they want one. Phones reach the same
//                  form from the profile menu (openFeedback), because a tab on
//                  a phone's edge sits on top of the answer options.
//   ReportProblem  "Report a problem" under a question someone answered.
//   ComebackCard   the one-time "What would make you come back tomorrow?"
//                  after the third drill.
//
// The page's path goes with the feedback (the server works out the skill
// from it). Keys pressed inside these forms don't reach the drill's own
// shortcuts (1 to 4, Y/N, Enter).
import { useEffect, useId, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { Button, cx } from "../../paper/ui.jsx";
import * as api from "../../api.js";
import { track } from "../../analytics.js";

const OPEN_EVENT = "graspr:feedback";
export const openFeedback = () => window.dispatchEvent(new Event(OPEN_EVENT));

// keys typed here are for this form, not the question behind it
const keep = (e) => e.stopPropagation();

const RATINGS = [
  [1, "Not good"],
  [2, "Could be better"],
  [3, "It's fine"],
  [4, "Good"],
  [5, "Great"],
];

export function FeedbackTab() {
  const [open, setOpen] = useState(false);
  const tab = useRef(null);
  const sheet = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener(OPEN_EVENT, show);
    return () => window.removeEventListener(OPEN_EVENT, show);
  }, []);
  useEffect(() => {
    if (!open) return;
    sheet.current?.querySelector(".p-fb__r, textarea")?.focus();
    const onDown = (e) => {
      if (!sheet.current?.contains(e.target) && !tab.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  function close() {
    setOpen(false);
    // back to the tab if it's showing, otherwise leave focus where it lands
    if (tab.current && tab.current.offsetParent !== null) tab.current.focus();
  }

  return (
    <>
      <button
        ref={tab}
        type="button"
        className={cx("p-fbtab", open && "is-open")}
        aria-expanded={open}
        aria-controls="fb-sheet"
        onClick={() => setOpen((o) => !o)}
      >
        Feedback
      </button>
      {open && (
        <div
          ref={sheet}
          id="fb-sheet"
          className="p-fbsheet"
          role="dialog"
          aria-labelledby="fb-h"
          onKeyDown={(e) => {
            keep(e);
            if (e.key === "Escape") close();
          }}
        >
          <FeedbackForm route={pathname} onClose={close} />
        </div>
      )}
    </>
  );
}

function FeedbackForm({ route, onClose }) {
  const id = useId();
  const [rating, setRating] = useState(null);
  const [body, setBody] = useState("");
  const [contact, setContact] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const [sent, setSent] = useState(false);
  const doneBtn = useRef(null);
  const max = 2000;

  useEffect(() => {
    if (sent) doneBtn.current?.focus();
  }, [sent]);

  async function send(e) {
    e.preventDefault();
    if (!rating && !body.trim()) {
      setErr("Pick a rating or write a few words.");
      return;
    }
    setErr(null);
    setBusy(true);
    try {
      await api.sendFeedback({ route, rating, body, contact });
      track("feedback_sent", { kind: "general", rating, words: body.trim().length > 0, route });
      setSent(true);
    } catch (x) {
      setErr(x.message || "That didn't send. Try again.");
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <div className="p-fb" role="status">
        <h2 className="p-fb__h" id="fb-h">Got it, thanks.</h2>
        <p className="p-fb__p">
          Every note gets read. {contact.trim() ? "If it needs a reply, you'll hear back." : "Send another whenever something comes up."}
        </p>
        <Button ref={doneBtn} size="sm" onClick={onClose}>Close</Button>
      </div>
    );
  }

  return (
    <form className="p-fb" onSubmit={send} noValidate>
      <div className="p-fb__top">
        <h2 className="p-fb__h" id="fb-h">How's Graspr working for you?</h2>
        <button type="button" className="p-fb__x" aria-label="Close" onClick={onClose}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </div>
      <div className="p-fb__rate" role="radiogroup" aria-label="Your rating, 1 to 5">
        {RATINGS.map(([n, label]) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={rating === n}
            aria-label={`${n}: ${label}`}
            className="p-fb__r"
            onClick={() => setRating(rating === n ? null : n)}
          >
            {n}
          </button>
        ))}
      </div>
      <p className="p-fb__ends" aria-hidden="true"><span>Not good</span><span>Great</span></p>

      <label className="p-field" htmlFor={`${id}-b`}>What's working, what isn't, what you'd add</label>
      <textarea
        id={`${id}-b`}
        className="p-inp p-fb__ta"
        rows={4}
        maxLength={max + 100}
        value={body}
        onChange={(e) => setBody(e.target.value)}
      />
      {body.length > max - 200 && (
        <p className={cx("p-fb__count", body.length > max && "is-bad")}>{body.length} of {max}</p>
      )}

      <label className="p-field" htmlFor={`${id}-c`}>Email or phone, if you'd like a reply <span className="p-fb__opt">(optional)</span></label>
      <input
        id={`${id}-c`}
        className="p-inp p-fb__inp"
        type="text"
        inputMode="email"
        autoComplete="email"
        maxLength={120}
        value={contact}
        onChange={(e) => setContact(e.target.value)}
      />

      <p className="p-fb__where">This page ({route}) goes with it, so we know what you were looking at.</p>
      {err && <p className="p-err" role="alert">{err}</p>}
      <div className="p-fb__act">
        <Button type="submit" size="sm" disabled={busy || body.length > max}>{busy ? "Sending…" : "Send"}</Button>
        <button type="button" className="p-linkbtn" onClick={onClose}>Cancel</button>
      </div>
    </form>
  );
}

// ── Report a problem with one question ──────────────────────────
const REASONS = [
  ["wrong", "The answer key is wrong"],
  ["confusing", "The question is confusing"],
  ["typo", "A typo, or it looks broken"],
  ["other", "Something else"],
];

export function ReportProblem({ repId, className }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const [done, setDone] = useState(null); // "sent" | "updated"
  const first = useRef(null);
  const opener = useRef(null);

  useEffect(() => {
    if (open) first.current?.focus();
  }, [open]);

  if (!repId) return null;

  if (done) {
    return (
      <p className={cx("p-rep__done", className)} role="status">
        {done === "updated" ? "Updated your report. Thanks." : "Reported. Thanks, we'll check it."}
      </p>
    );
  }
  if (!open) {
    return (
      <p className={cx("p-rep__open", className)}>
        <button ref={opener} type="button" className="p-linkbtn p-rep__link" onClick={() => setOpen(true)}>
          Report a problem
        </button>
      </p>
    );
  }

  function cancel() {
    setOpen(false);
    setErr(null);
    setTimeout(() => opener.current?.focus(), 0);
  }

  async function send(e) {
    e.preventDefault();
    if (!reason) return setErr("Pick what's wrong.");
    if (reason === "other" && !note.trim()) return setErr("Say what's wrong in a few words.");
    setErr(null);
    setBusy(true);
    try {
      const r = await api.reportProblem({ repId, reason, note });
      track("problem_reported", { reason });
      setDone(r.updated ? "updated" : "sent");
    } catch (x) {
      setErr(x.message || "That didn't send. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      className={cx("p-rep", className)}
      onSubmit={send}
      onKeyDown={(e) => {
        keep(e);
        if (e.key === "Escape") cancel();
      }}
      noValidate
    >
      <fieldset className="p-rep__set">
        <legend className="p-rep__lg">What's wrong with this question?</legend>
        {REASONS.map(([k, label], n) => (
          <label key={k} className="p-rep__opt">
            <input
              ref={n === 0 ? first : undefined}
              type="radio"
              name={`${id}-r`}
              value={k}
              checked={reason === k}
              onChange={() => setReason(k)}
            />
            {label}
          </label>
        ))}
      </fieldset>
      <label className="p-field" htmlFor={`${id}-n`}>
        {reason === "other" ? "What's wrong?" : "Anything to add?"}
        {reason !== "other" && <span className="p-fb__opt"> (optional)</span>}
      </label>
      <textarea
        id={`${id}-n`}
        className="p-inp p-rep__ta"
        rows={2}
        maxLength={1000}
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder={reason === "wrong" ? "What do you think the answer is, and why?" : ""}
      />
      {err && <p className="p-err" role="alert">{err}</p>}
      <div className="p-fb__act">
        <Button type="submit" size="sm" variant="line" disabled={busy}>{busy ? "Sending…" : "Send report"}</Button>
        <button type="button" className="p-linkbtn" onClick={cancel}>Cancel</button>
      </div>
    </form>
  );
}

// ── The one-time question after the third drill ─────────────────
const ROUNDS_KEY = "graspr_rounds_done";
const ASKED_KEY = "graspr_comeback";

// Called when a drill round ends (DrillPage).
export function countRound() {
  try {
    localStorage.setItem(ROUNDS_KEY, String((Number(localStorage.getItem(ROUNDS_KEY)) || 0) + 1));
  } catch {
    // private mode: no question, which is fine
  }
}

function shouldAsk() {
  try {
    return (Number(localStorage.getItem(ROUNDS_KEY)) || 0) >= 3 && !localStorage.getItem(ASKED_KEY);
  } catch {
    return false;
  }
}
const markAsked = (how) => {
  try {
    localStorage.setItem(ASKED_KEY, how);
  } catch {
    // ignore
  }
};

export function ComebackCard() {
  const id = useId();
  const [show, setShow] = useState(shouldAsk);
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const [sent, setSent] = useState(false);

  // someone who answered on another device isn't asked again
  useEffect(() => {
    if (!show) return;
    let live = true;
    api.getComeback().then(
      (r) => {
        if (live && r.answered) {
          markAsked("answered");
          setShow(false);
        }
      },
      () => {}
    );
    return () => { live = false; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (!show) return null;

  async function send(e) {
    e.preventDefault();
    if (!body.trim()) return setErr("Write a few words first.");
    setErr(null);
    setBusy(true);
    try {
      await api.sendFeedback({ kind: "comeback", route: window.location.pathname, body });
      track("feedback_sent", { kind: "comeback" });
      markAsked("answered");
      setSent(true);
    } catch (x) {
      setErr(x.message || "That didn't send. Try again.");
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <div className="p-cb" role="status">
        <p className="p-cb__q">Thanks. That helps a lot.</p>
        <p className="p-cb__p">It goes straight to the person building Graspr.</p>
      </div>
    );
  }

  return (
    <form className="p-cb" onSubmit={send} onKeyDown={keep} noValidate>
      <p className="p-cb__k">One quick question</p>
      <label className="p-cb__q" htmlFor={`${id}-b`}>What would make you come back tomorrow?</label>
      <textarea
        id={`${id}-b`}
        className="p-inp p-cb__ta"
        rows={3}
        maxLength={500}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="A skill you want, something that bugged you, anything"
      />
      {err && <p className="p-err" role="alert">{err}</p>}
      <div className="p-fb__act">
        <Button type="submit" size="sm" variant="ink" disabled={busy}>{busy ? "Sending…" : "Send"}</Button>
        <button
          type="button"
          className="p-linkbtn"
          onClick={() => {
            markAsked("skipped");
            setShow(false);
          }}
        >
          Not now
        </button>
      </div>
    </form>
  );
}
