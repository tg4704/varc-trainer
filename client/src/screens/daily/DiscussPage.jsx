// Discussions (MVP_PLAN.md §3.11, redone in R1).
//   /discuss                        every thread: the Daily Threes and the Weekly Sprints
//   /discuss/daily/2026-12-12       one day's thread (/daily/:key/discuss still works)
//   /discuss/sprint/2026-12-13      one Sprint's thread
// A thread reads like a comments panel: each post is a name and its words on
// one line, with the time and Reply underneath; replies fold away under
// "View 2 replies"; the box to write in stays at the bottom. Signed-in users
// only. A thread is locked while its event is running and you haven't done it.
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import PageMeta from "../../components/PageMeta.jsx";
import { BackButton, Button, cx } from "../../paper/ui.jsx";
import * as api from "../../api.js";
import { track } from "../../analytics.js";
import { SECTION_LABEL, fmtDay, useViewer } from "../data.js";
import { SLOT_SECTION, useHabit } from "../habit.js";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

// "just now", "5m", "3h", then "12 Dec"
function fmtAgo(iso) {
  const t = Date.parse(iso);
  if (!t) return "";
  const mins = Math.floor((Date.now() - t) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m`;
  if (mins < 24 * 60) return `${Math.floor(mins / 60)}h`;
  return new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}
// "Last post 5m ago", "Last post just now", "Last post 12 Dec"
function lastPost(iso) {
  const a = fmtAgo(iso);
  return /^\d+[mh]$/.test(a) ? `Last post ${a} ago` : `Last post ${a}`;
}
const fmtLong = (iso) => new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

// what a post's question tag says
const tagOf = (kind, it) => (kind === "sprint" ? `Q${it.slot + 1}` : SECTION_LABEL[it.section]);
const threadKey = (kind, date) => (kind === "sprint" ? `sprint/${date}` : date);
const threadPath = (kind, date) => `/discuss/${kind}/${date}`;
const eventPath = (kind, date, today, sprintId) => (kind === "sprint" ? (sprintId ? `/sprint/${sprintId}` : "/sprint") : today ? "/daily/today" : `/daily/${date}`);

// ── Routes ──────────────────────────────────────────────────────────────
// /daily/:key/discuss and /discuss/daily/:date
export default function DiscussPage() {
  const { key, date: param } = useParams();
  const habitState = useHabit();
  const raw = param || key;
  if (raw !== "today" && !DATE_RE.test(raw || "")) return <Navigate to="/discuss" replace />;
  const date = raw === "today" ? habitState.today?.date : raw;
  if (!date) return <Board title="Discussion" busy />;
  return <Thread key={date} kind="daily" date={date} />;
}

// /discuss/sprint/:date
export function SprintDiscussPage() {
  const { date } = useParams();
  if (!DATE_RE.test(date || "")) return <Navigate to="/discuss?tab=sprints" replace />;
  return <Thread key={date} kind="sprint" date={date} />;
}

// The plain board every discussion page sits on.
function Board({ title, sub, busy, back = "/discuss", backLabel = "Discussions", children, wide }) {
  return (
    <section className="p-forum" aria-labelledby="disc-h">
      <PageMeta title={`${title} · Graspr`} description="Talk through the Daily Three and the Weekly Sprint with the people who did them." />
      <div className={cx("p-forum__in", wide && "is-wide")}>
        <BackButton to={back} lead="Back to">{backLabel}</BackButton>
        <header className="p-forum__head">
          <h1 className="p-forum__h" id="disc-h">{title}</h1>
          {sub && <p className="p-forum__sub">{sub}</p>}
        </header>
        <div aria-busy={busy || undefined}>
          {busy ? <p className="p-forum__wait">Loading…</p> : children}
        </div>
      </div>
    </section>
  );
}

// ── /discuss: every thread ──────────────────────────────────────────────
export function DiscussionsHub() {
  const viewer = useViewer();
  const [tab, setTab] = useState(() => (new URLSearchParams(window.location.search).get("tab") === "sprints" ? "sprints" : "daily"));
  const [state, setState] = useState({ data: null, error: null });

  const load = useCallback(() => {
    setState((s) => ({ data: s.data, error: null }));
    api.getDiscussions().then((data) => setState({ data, error: null }), (error) => setState({ data: null, error }));
  }, []);
  useEffect(() => {
    if (!viewer.loading) load();
  }, [viewer.loading, viewer.kind, load]);

  function pick(t) {
    setTab(t);
    const u = new URL(window.location.href);
    if (t === "sprints") u.searchParams.set("tab", "sprints");
    else u.searchParams.delete("tab");
    window.history.replaceState(null, "", u);
  }

  const { data, error } = state;
  return (
    <Board title="Discussions" sub="Every Daily Three and Weekly Sprint has its own thread. Pick one to read how people solved it."
      back="/" backLabel="Home" busy={!data && !error}>
      {error ? (
        <div className="p-fcard">
          <p className="p-forum__wait">The discussions didn't load. Check your connection, then try again.</p>
          <Button size="sm" onClick={load}>Try again</Button>
        </div>
      ) : data ? (
        <>
          {!data.loggedIn && (
            <div className="p-fcard p-hub__login">
              <p>Log in to read the threads and join in. It's free.</p>
              <Button size="sm" to={`/login?then=${encodeURIComponent("/discuss")}`}>Log in or sign up</Button>
            </div>
          )}
          <div className="p-seg" role="tablist" aria-label="Which threads">
            <button type="button" role="tab" aria-selected={tab === "daily"} onClick={() => pick("daily")}>Daily Three</button>
            <button type="button" role="tab" aria-selected={tab === "sprints"} onClick={() => pick("sprints")}>Weekly Sprints</button>
          </div>
          {tab === "daily" ? (
            <ul className="p-hub" aria-label="Daily Three threads">
              {data.days.map((d) => (
                <HubRow key={d.date} kind="daily" t={d}
                  title={d.today ? "Today's set" : fmtLong(d.date)}
                  line={d.names.join(" · ")} />
              ))}
            </ul>
          ) : data.sprints.length ? (
            <ul className="p-hub" aria-label="Weekly Sprint threads">
              {data.sprints.map((s) => (
                <HubRow key={s.date} kind="sprint" t={s}
                  title={`Sprint, ${fmtLong(s.date)}`}
                  line={`${s.questions} questions${s.running ? ", open now" : ""}. ${s.entrants === 1 ? "1 person" : `${s.entrants} people`} took it.`} />
              ))}
            </ul>
          ) : (
            <p className="p-hub__none">No Sprints yet. The first one opens on Sunday.</p>
          )}
        </>
      ) : null}
    </Board>
  );
}

function HubRow({ kind, t, title, line }) {
  const to = threadPath(kind, t.date);
  const posts = t.count === 1 ? "1 post" : `${t.count} posts`;
  const lockText = t.lock === "login" ? "Log in to read"
    : t.lock === "unfinished" ? (kind === "sprint" ? "Opens once you hand it in" : "Opens once you finish all three")
      : null;
  return (
    <li>
      <Link className={cx("p-hub__row", t.lock && "is-locked")} to={to}>
        <span className="p-hub__main">
          <span className="p-hub__t">{title}</span>
          <span className="p-hub__l">{line}</span>
        </span>
        <span className="p-hub__meta">
          <span className="p-hub__n">{posts}</span>
          {lockText
            ? <span className="p-hub__lock"><LockIcon /> {lockText}</span>
            : t.lastAt ? <span className="p-hub__ago">{lastPost(t.lastAt)}</span> : null}
        </span>
      </Link>
    </li>
  );
}

const LockIcon = () => (
  <svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true">
    <rect x="3" y="7" width="10" height="7" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
    <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" fill="none" stroke="currentColor" strokeWidth="1.6" />
  </svg>
);

// ── One thread ──────────────────────────────────────────────────────────
function Thread({ kind, date }) {
  const viewer = useViewer();
  const [state, setState] = useState({ data: null, error: null });
  const [only, setOnly] = useState("all");
  const [sort, setSort] = useState("new");
  const [replyTo, setReplyTo] = useState(null); // { id, author }
  const [opened, setOpened] = useState(() => new Set()); // posts whose replies are showing
  const toggle = (id, on) => setOpened((o) => { const n = new Set(o); (on ?? !n.has(id)) ? n.add(id) : n.delete(id); return n; });
  const key = threadKey(kind, date);

  const load = useCallback(() => {
    return api.getDiscussion(key).then(
      (data) => setState({ data, error: null }),
      (error) => setState((s) => ({ data: s.data, error }))
    );
  }, [key]);

  useEffect(() => {
    if (viewer.loading) return;
    let live = true;
    api.getDiscussion(key).then(
      (data) => live && setState({ data, error: null }),
      (error) => live && setState({ data: null, error })
    );
    return () => { live = false; };
  }, [key, viewer.loading]);

  const { data, error } = state;
  const isToday = kind === "daily" && !!data?.today;
  const title = kind === "sprint" ? `Sprint, ${fmtLong(date)}` : data?.today ? "Today's set" : fmtLong(date);
  const here = threadPath(kind, date);

  if (error && !data) {
    const reason = error.body?.reason;
    return (
      <Board title={title}>
        <div className="p-fcard p-lockcard">
          {reason === "login" ? (
            <>
              <p className="p-lockcard__h"><LockIcon /> Log in to read this thread</p>
              <p>Threads are for people who did the questions, so log in first. It's free.</p>
              <Button to={`/login?then=${encodeURIComponent(here)}`}>Log in or sign up</Button>
            </>
          ) : reason === "unfinished" ? (
            <>
              <p className="p-lockcard__h"><LockIcon /> {kind === "sprint" ? "Hand in the Sprint to open this" : "Finish today's three to open this"}</p>
              <p>
                The posts talk about the answers, so the thread stays shut while {kind === "sprint" ? "the Sprint is open" : "today's set is out"} and
                you haven't had your go. {kind === "sprint" ? "Once it closes at midnight, it opens to everyone." : "From tomorrow it's open to everyone."}
              </p>
              <Button to={eventPath(kind, date, true)}>{kind === "sprint" ? "Go to the Sprint" : "Go to today's set"}</Button>
            </>
          ) : error.status === 404 ? (
            <>
              <p className="p-lockcard__h">{error.message}</p>
              <Button to="/discuss">See all discussions</Button>
            </>
          ) : (
            <>
              <p className="p-lockcard__h">The thread didn't load.</p>
              <p>Check your connection, then try again.</p>
              <Button onClick={load}>Try again</Button>
            </>
          )}
        </div>
      </Board>
    );
  }
  if (!data) return <Board title={title} busy />;

  const { posts, limits, reasons } = data;
  // a day's three places are QA, DILR and VARC by position, whatever section
  // the skill in that place comes from
  const items = kind === "daily" ? data.items.map((it) => ({ ...it, section: SLOT_SECTION[it.slot] })) : data.items;
  const bySlot = (s) => posts.filter((p) => (s === "set" ? p.slot === null : p.slot === s)).length;
  const picked = only === "all" ? posts : posts.filter((p) => (only === "set" ? p.slot === null : p.slot === only));
  const when = (p) => Date.parse(p.createdAt) || 0;
  const shown = [...picked].sort(
    sort === "old" ? (a, b) => when(a) - when(b)
      : sort === "top" ? (a, b) => b.replies.length - a.replies.length || when(b) - when(a)
        : (a, b) => when(b) - when(a)
  );
  const filters = [["all", "All", posts.length], ["set", kind === "sprint" ? "The whole Sprint" : "The whole set", bySlot("set")],
    ...items.map((it) => [it.slot, tagOf(kind, it), bySlot(it.slot)])].filter(([k, , n]) => k === "all" || n > 0 || kind === "daily");

  return (
    <Board title={title} sub={kind === "sprint" ? "How did you get them? Which one cost you?" : "How did you get them? Where did you get stuck?"}>
      <div className="p-thread">
        <div className="p-thread__top">
          <div className="p-thread__qs">
            {items.map((it) => (
              <span key={it.slot} className="p-thread__q" title={it.name}>
                <span className={`p-disc__tag p-disc__tag--${it.section}`}>{tagOf(kind, it)}</span>
                {kind === "daily" && <span>{it.name}</span>}
              </span>
            ))}
          </div>
          <Button size="sm" variant="line" to={eventPath(kind, date, isToday, data.sprintId)}>See the questions</Button>
        </div>

        {posts.length > 0 && (
          <div className="p-thread__tools">
            <div className="p-thread__filters" role="group" aria-label="Show posts about">
              {filters.map(([k, label, n]) => (
                <button key={k} type="button" className="p-tchip" aria-pressed={only === k} onClick={() => setOnly(k)}
                  title={typeof k === "number" ? items[k]?.name : undefined}>
                  {label} <span>{n}</span>
                </button>
              ))}
            </div>
            <div className="p-thread__sort" role="group" aria-label="Order">
              {[["new", "Newest"], ["old", "Oldest"], ["top", "Most replies"]].map(([k, label]) => (
                <button key={k} type="button" aria-pressed={sort === k} onClick={() => setSort(k)}>{label}</button>
              ))}
            </div>
          </div>
        )}

        <div className="p-thread__body">
          {posts.length === 0 ? (
            <p className="p-thread__empty">No posts yet. Say how you solved one, or ask about the one that got you.</p>
          ) : shown.length === 0 ? (
            <p className="p-thread__empty">No posts about this one yet.</p>
          ) : (
            <ol className="p-cmts">
              {shown.map((p) => (
                <Comment key={p.id} post={p} kind={kind} items={items} reasons={reasons} onChange={load}
                  open={opened.has(p.id)} onToggle={(on) => toggle(p.id, on)}
                  onReply={(id, author) => setReplyTo({ id, author })} />
              ))}
            </ol>
          )}
        </div>

        <Composer kind={kind} date={date} items={items} limits={limits} replyTo={replyTo} me={viewer.name}
          onCancelReply={() => setReplyTo(null)}
          onPosted={async () => { if (replyTo) toggle(replyTo.id, true); setReplyTo(null); await load(); }} />
      </div>
    </Board>
  );
}

// ── A post, comments-style ──────────────────────────────────────────────
function Comment({ post, kind, items, reasons, onChange, onReply, isReply, open, onToggle }) {
  const [mode, setMode] = useState(null); // "report" | "delete"
  const [note, setNote] = useState(null);
  const p = post;
  const n = p.replies?.length || 0;

  const replies = !isReply && n > 0 && (
    <div className="p-cmt__more">
      <button type="button" className="p-cmt__view" aria-expanded={!!open} onClick={() => onToggle(!open)}>
        <span aria-hidden="true" className="p-cmt__dash" />
        {open ? "Hide replies" : n === 1 ? "View 1 reply" : `View ${n} replies`}
      </button>
      {open && (
        <ol className="p-cmts p-cmts--replies" aria-label={`Replies to ${p.author || "a deleted post"}`}>
          {p.replies.map((r) => (
            <Comment key={r.id} post={r} kind={kind} items={items} reasons={reasons} onChange={onChange} isReply
              onReply={() => onReply(p.id, r.author)} />
          ))}
        </ol>
      )}
    </div>
  );

  if (p.state === "deleted") {
    return (
      <li className={cx("p-cmt is-gone", isReply && "is-reply")}>
        <span className="p-cmt__av is-gone" aria-hidden="true" />
        <div className="p-cmt__main">
          <p className="p-cmt__text"><em>This post was deleted.</em></p>
          {replies}
        </div>
      </li>
    );
  }

  const tag = !isReply && p.slot !== null && items[p.slot];
  return (
    <li className={cx("p-cmt", isReply && "is-reply", p.mine && "is-mine", p.state === "hidden" && "is-hidden")}>
      <span className="p-cmt__av" aria-hidden="true">{(p.author || "?").charAt(0).toUpperCase()}</span>
      <div className="p-cmt__main">
        <p className="p-cmt__text">
          <b className="p-cmt__who">{p.author}</b>
          {p.mine && <span className="p-cmt__you">you</span>}
          {p.state === "hidden" && (
            <span className="p-cmt__hid">
              {p.mine ? " Hidden after three reports. Only you can see it until we've looked at it." : " Hidden after three reports."}
            </span>
          )}
          {p.body !== null && <span className="p-cmt__body"> {p.body}</span>}
        </p>
        <div className="p-cmt__meta">
          <time dateTime={p.createdAt}>{fmtAgo(p.createdAt)}</time>
          {tag && <span className={`p-disc__tag p-disc__tag--${tag.section}`} title={tag.name}>{tagOf(kind, tag)}</span>}
          {p.state === "ok" && (
            <button type="button" className="p-cmt__act" onClick={() => onReply(p.id, p.author)}>Reply</button>
          )}
          {!p.mine && p.state === "ok" && (
            p.reported
              ? <span className="p-cmt__done">Reported</span>
              : <button type="button" className="p-cmt__act" aria-expanded={mode === "report"} onClick={() => setMode(mode === "report" ? null : "report")}>Report</button>
          )}
          {p.mine && <button type="button" className="p-cmt__act" aria-expanded={mode === "delete"} onClick={() => setMode(mode === "delete" ? null : "delete")}>Delete</button>}
          {note && <span className="p-cmt__done" role="status">{note}</span>}
        </div>
        {mode === "report" && (
          <ReportBox id={p.id} reasons={reasons} onCancel={() => setMode(null)}
            onDone={async (hidden) => { setMode(null); setNote(hidden ? "Reported. It's hidden now." : "Reported. Thanks."); await onChange(); }} />
        )}
        {mode === "delete" && <ConfirmDelete id={p.id} onCancel={() => setMode(null)} onDone={onChange} />}
        {replies}
      </div>
    </li>
  );
}

// ── The box at the bottom ───────────────────────────────────────────────
function Composer({ kind, date, items, limits, replyTo, me, onCancelReply, onPosted }) {
  const id = useId();
  const [body, setBody] = useState("");
  const [slot, setSlot] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const box = useRef(null);
  const reply = !!replyTo;

  useEffect(() => {
    if (reply) {
      box.current?.focus();
      box.current?.scrollIntoView({ block: "nearest" });
    }
  }, [reply, replyTo?.id]);

  // the box grows with what you write, up to a point
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
    el.style.overflowY = el.scrollHeight > 200 ? "auto" : "hidden";
  }, [body]);

  const max = limits.bodyMax;
  const len = body.trim().length;
  const blocked = limits.postsLeft === 0;

  async function submit(e) {
    e.preventDefault();
    if (!len || len > max || busy) return;
    setBusy(true);
    setMsg(null);
    try {
      await api.postDiscussion(threadKey(kind, date), { body, parentId: reply ? replyTo.id : undefined, slot: reply ? undefined : slot });
      track("discussion_posted", { reply, kind });
      setBody("");
      setSlot(null);
      await onPosted();
    } catch (err) {
      setMsg(err.message || "That didn't post. Try again.");
    } finally {
      setBusy(false);
    }
  }

  const status = msg
    ? msg
    : blocked
      ? "You've posted 10 times this hour. You can post again in a bit."
      : len > max - 150
        ? `${len} of ${max} characters`
        : limits.postsLeft <= 3
          ? `You can post ${limits.postsLeft} more ${limits.postsLeft === 1 ? "time" : "times"} this hour.`
          : "";

  return (
    <form className="p-cbox" onSubmit={submit}>
      {reply ? (
        <div className="p-cbox__bar">
          <span>Replying to <b>{replyTo.author || "this post"}</b></span>
          <button type="button" className="p-cmt__act" onClick={onCancelReply}>Cancel</button>
        </div>
      ) : (
        <div className="p-cbox__bar p-cbox__about" role="radiogroup" aria-label="What it's about">
          <span className="p-cbox__l">About</span>
          {[null, ...items.map((it) => it.slot)].map((s) => (
            <button key={String(s)} type="button" role="radio" aria-checked={slot === s} className="p-tchip"
              title={s === null ? undefined : items[s].name} onClick={() => setSlot(s)}>
              {s === null ? (kind === "sprint" ? "The whole Sprint" : "The whole set") : tagOf(kind, items[s])}
            </button>
          ))}
        </div>
      )}
      <div className="p-cbox__row">
        <span className="p-cmt__av" aria-hidden="true">{(me || "?").charAt(0).toUpperCase()}</span>
        <label className="sr-only" htmlFor={`${id}-b`}>{reply ? `Reply to ${replyTo.author || "this post"}` : "Add a post"}</label>
        <textarea
          ref={box}
          id={`${id}-b`}
          className="p-cbox__in"
          rows={1}
          maxLength={max + 200}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) submit(e); }}
          placeholder={reply ? `Reply to ${replyTo.author || "this post"}…` : "How did you get it? Where did you get stuck?"}
          aria-describedby={`${id}-m`}
          disabled={blocked}
        />
        <button type="submit" className="p-cbox__send" disabled={!len || len > max || busy || blocked}>
          {busy ? "Posting…" : "Post"}
        </button>
      </div>
      <p className={cx("p-cbox__msg", (msg || len > max) && "is-bad")} id={`${id}-m`} role="status">{status}</p>
    </form>
  );
}

function ReportBox({ id, reasons, onCancel, onDone }) {
  const name = useId();
  const [why, setWhy] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  async function send(e) {
    e.preventDefault();
    if (!why) return;
    setBusy(true);
    try {
      const r = await api.reportPost(id, why);
      await onDone(r.hidden);
    } catch (e2) {
      setErr(e2.message);
      setBusy(false);
    }
  }
  return (
    <form className="p-disc__box" onSubmit={send}>
      <fieldset>
        <legend>What's wrong with it?</legend>
        {Object.entries(reasons).map(([k, label]) => (
          <label key={k} className="p-disc__radio">
            <input type="radio" name={name} value={k} checked={why === k} onChange={() => setWhy(k)} /> {label}
          </label>
        ))}
      </fieldset>
      {err && <p className="p-disc__msg is-bad" role="alert">{err}</p>}
      <div className="p-disc__btns">
        <Button size="sm" variant="line" onClick={onCancel}>Cancel</Button>
        <Button size="sm" variant="ink" type="submit" disabled={!why || busy}>{busy ? "Sending…" : "Report"}</Button>
      </div>
    </form>
  );
}

function ConfirmDelete({ id, onCancel, onDone }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  async function go() {
    setBusy(true);
    try {
      await api.deletePost(id);
      await onDone();
    } catch (e) {
      setErr(e.message);
      setBusy(false);
    }
  }
  return (
    <div className="p-disc__box" role="group" aria-label="Delete this post">
      <p>Delete this post? It can't be undone.</p>
      {err && <p className="p-disc__msg is-bad" role="alert">{err}</p>}
      <div className="p-disc__btns">
        <Button size="sm" variant="line" onClick={onCancel}>Keep it</Button>
        <Button size="sm" variant="ink" className="p-disc__del" onClick={go} disabled={busy}>{busy ? "Deleting…" : "Delete"}</Button>
      </div>
    </div>
  );
}

// The way in from a day's or a Sprint's page: the post count, and whether it's open.
export function DiscussLink({ date, kind = "daily" }) {
  const [info, setInfo] = useState(null);
  const viewer = useViewer();
  useEffect(() => {
    if (viewer.loading) return;
    let live = true;
    api.getDiscussionCount(threadKey(kind, date)).then((d) => live && setInfo(d), () => live && setInfo(null));
    return () => { live = false; };
  }, [date, kind, viewer.loading, viewer.kind]);
  if (!info) return null;
  const to = threadPath(kind, date);
  const n = info.count === 1 ? "1 post" : `${info.count} posts`;
  const who = kind === "sprint" ? "who took this Sprint" : "who did this set";
  return (
    <div className="p-disc__in">
      <div>
        <p className="p-disc__inh">Discussion</p>
        <p className="p-disc__ins">
          {info.open
            ? info.count ? `${n} from people ${who}.` : "Nobody has posted yet. You could be first."
            : info.reason === "login"
              ? `${info.count ? `${n}. ` : ""}Log in to read it and join in.`
              : `${info.count ? `${n}. ` : ""}${kind === "sprint" ? "It opens once you hand in." : "It opens once you've done all three."}`}
        </p>
      </div>
      {info.open ? (
        <Button size="sm" variant="ink" to={to}>{info.count ? "Read it" : "Start it"}</Button>
      ) : info.reason === "login" ? (
        <Button size="sm" to={`/login?then=${encodeURIComponent(to)}`}>Log in</Button>
      ) : null}
    </div>
  );
}
