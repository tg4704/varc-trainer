// Discussion under a day's Daily Three (MVP_PLAN.md §3.11).
//   /daily/2026-12-12/discuss, or /daily/today/discuss
// Signed-in users only. Today's thread opens once you've done all three
// items; a past day's is open to everyone signed in.
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Navigate, useParams } from "react-router-dom";
import PageMeta from "../../components/PageMeta.jsx";
import { BackButton, Button, cx } from "../../paper/ui.jsx";
import * as api from "../../api.js";
import { track } from "../../analytics.js";
import { SECTION_LABEL, fmtDay, useViewer } from "../data.js";
import { SLOT_SECTION, useHabit } from "../habit.js";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export default function DiscussPage() {
  const { key } = useParams();
  const habitState = useHabit();
  if (key !== "today" && !DATE_RE.test(key || "")) return <Navigate to="/daily/today" replace />;
  const date = key === "today" ? habitState.today?.date : key;
  if (!date) return <Shell title="Discussion" busy />;
  return <Thread key={date} date={date} here={`/daily/${key}/discuss`} />;
}

// "just now", "5 min ago", "3 h ago", then "12 Dec, 9:14 pm"
function fmtAgo(iso) {
  const t = new Date(iso);
  const mins = Math.floor((Date.now() - t.getTime()) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  if (mins < 24 * 60) return `${Math.floor(mins / 60)} h ago`;
  return `${t.toLocaleDateString("en-GB", { day: "numeric", month: "short" })}, ${t
    .toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true })
    .toLowerCase()}`;
}

const slotLabel = (slot) => SECTION_LABEL[SLOT_SECTION[slot]];

// The discussion has its own plain board, not the graph paper of a drill,
// so it reads as a place to talk (R0 item 4).
function Shell({ title, sub, busy, back, aside, children }) {
  return (
    <section className="p-forum" aria-labelledby="disc-h">
      <PageMeta title={`${title} · Graspr`} description="Talk through the Daily Three with the people who did it." />
      <div className="p-forum__in">
        <BackButton to={back || "/daily/today"} lead="Back to the">day's set</BackButton>
        <header className="p-forum__head">
          <h1 className="p-forum__h" id="disc-h">{title}</h1>
          {sub && <p className="p-forum__sub">{sub}</p>}
        </header>
        <div className={cx("p-forum__cols", !aside && "is-one")}>
          <div className="p-disc" aria-busy={busy || undefined}>
            {busy ? <p className="p-forum__wait">Loading the discussion…</p> : children}
          </div>
          {aside && <aside className="p-forum__side">{aside}</aside>}
        </div>
      </div>
    </section>
  );
}

// The side panel: what the set was, and how to post.
function SetPanel({ data, date }) {
  return (
    <>
      <div className="p-fside">
        <p className="p-fside__h">{data.today ? "Today's set" : `The set for ${fmtDay(date)}`}</p>
        <ol className="p-fside__items">
          {data.items.map((it) => (
            <li key={it.slot}>
              <span className={`p-disc__tag p-disc__tag--${SLOT_SECTION[it.slot]}`}>{slotLabel(it.slot)}</span>
              <span>{it.name}</span>
            </li>
          ))}
        </ol>
        <p className="p-fside__n">{data.count === 1 ? "1 post" : `${data.count} posts`} so far</p>
        <Button size="sm" variant="line" to={data.today ? "/daily/today" : `/daily/${date}`}>See the questions</Button>
      </div>
      <div className="p-fside">
        <p className="p-fside__h">Posting here</p>
        <ul className="p-fside__rules">
          <li>Show your working, or say where you got stuck.</li>
          <li>Tag a post with the question it's about, so people can find it.</li>
          <li>Be kind. Three reports hide a post until we've looked at it.</li>
        </ul>
      </div>
    </>
  );
}

function Thread({ date, here }) {
  const viewer = useViewer();
  const [state, setState] = useState({ data: null, error: null });
  const [only, setOnly] = useState("all");
  const [sort, setSort] = useState("new");

  const load = useCallback(() => {
    return api.getDiscussion(date).then(
      (data) => setState({ data, error: null }),
      (error) => setState((s) => ({ data: s.data, error }))
    );
  }, [date]);

  useEffect(() => {
    if (viewer.loading) return;
    let live = true;
    api.getDiscussion(date).then(
      (data) => live && setState({ data, error: null }),
      (error) => live && setState({ data: null, error })
    );
    return () => { live = false; };
  }, [date, viewer.loading]);

  const { data, error } = state;
  const back = data?.today || error?.body?.reason === "unfinished" ? "/daily/today" : `/daily/${date}`;

  if (error && !data) {
    const reason = error.body?.reason;
    return (
      <Shell title="Discussion" back={back}>
        {reason === "login" ? (
          <div className="p-disc__lock">
            <p className="p-disc__lockh">Log in to read the discussion.</p>
            <p>It's for people who did the set, so log in, do the three questions, and it opens.</p>
            <Button to={`/login?then=${encodeURIComponent(here)}`}>Log in or sign up</Button>
          </div>
        ) : reason === "unfinished" ? (
          <div className="p-disc__lock">
            <p className="p-disc__lockh">Finish today's three to open the discussion.</p>
            <p>The posts talk about the answers, so it opens once you've had a go at all three yourself.</p>
            <Button to="/daily/today">Go to today's set</Button>
          </div>
        ) : error.status === 404 ? (
          <>
            <p className="p-qtext">{error.message}</p>
            <Button to="/daily/today">See today's set</Button>
          </>
        ) : (
          <>
            <p className="p-qtext">The discussion didn't load. Check your connection and try again.</p>
            <Button onClick={load}>Try again</Button>
          </>
        )}
      </Shell>
    );
  }
  if (!data) return <Shell title="Discussion" busy back={back} />;

  const { posts, items, limits, reasons } = data;
  const sub = data.today ? "Today's set." : `The set for ${fmtDay(date)}.`;
  const bySlot = (s) => posts.filter((p) => (s === "set" ? p.slot === null : p.slot === s)).length;
  const picked = only === "all" ? posts : posts.filter((p) => (only === "set" ? p.slot === null : p.slot === only));
  const when = (p) => Date.parse(p.createdAt) || 0;
  const shown = [...picked].sort(
    sort === "old" ? (a, b) => when(a) - when(b)
      : sort === "replies" ? (a, b) => b.replies.length - a.replies.length || when(b) - when(a)
        : (a, b) => when(b) - when(a)
  );
  const filters = [["all", "All", posts.length], ["set", "The whole set", bySlot("set")], ...items.map((it) => [it.slot, slotLabel(it.slot), bySlot(it.slot)])];

  return (
    <Shell title="Discussion" sub={`${sub} How did you get them? Where did you get stuck?`} back={back}
      aside={<SetPanel data={data} date={date} />}>
      <div className="p-fcard p-fcard--compose">
        <Composer date={date} items={items} limits={limits} onPosted={load} />
      </div>

      {posts.length > 0 && (
        <div className="p-disc__tools">
          <div className="p-disc__filters" role="group" aria-label="Show posts about">
            {filters.map(([k, label, n]) => (
              <button key={k} type="button" className="p-chip" aria-pressed={only === k} onClick={() => setOnly(k)}
                title={typeof k === "number" ? items[k]?.name : undefined}>
                {label} <span className="p-disc__n">{n}</span>
              </button>
            ))}
          </div>
          <label className="p-disc__sort">
            <span>Sort</span>
            <select className="p-inp" value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="new">Newest first</option>
              <option value="old">Oldest first</option>
              <option value="replies">Most replies</option>
            </select>
          </label>
        </div>
      )}

      {posts.length === 0 ? (
        <p className="p-disc__empty">No posts yet. Say how you solved one of them, or ask about the one that got you.</p>
      ) : shown.length === 0 ? (
        <p className="p-disc__empty">No posts about this one yet.</p>
      ) : (
        <ol className="p-disc__list">
          {shown.map((p) => (
            <Post key={p.id} post={p} date={date} items={items} limits={limits} reasons={reasons} onChange={load} />
          ))}
        </ol>
      )}
    </Shell>
  );
}

// The box for a new post, or a reply when parentId is set.
function Composer({ date, items, limits, parentId, replyTo, onPosted, onCancel }) {
  const id = useId();
  const [body, setBody] = useState("");
  const [slot, setSlot] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const box = useRef(null);
  const reply = parentId !== undefined;

  useEffect(() => {
    if (reply) box.current?.focus();
  }, [reply]);

  const max = limits.bodyMax;
  const len = body.trim().length;
  const blocked = limits.postsLeft === 0;

  async function submit(e) {
    e.preventDefault();
    if (!len || len > max || busy) return;
    setBusy(true);
    setMsg(null);
    try {
      await api.postDiscussion(date, { body, parentId, slot: reply ? undefined : slot });
      track("discussion_posted", { reply: Boolean(parentId) });
      setBody("");
      setSlot(null);
      await onPosted();
      onCancel?.();
    } catch (err) {
      setMsg(err.message || "That didn't post. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className={cx("p-disc__form", reply && "p-disc__form--reply")} onSubmit={submit}>
      <label className={reply ? "sr-only" : "p-disc__lbl"} htmlFor={`${id}-b`}>
        {reply ? `Reply to ${replyTo || "this post"}` : "Add to the discussion"}
      </label>
      {!reply && (
        <div className="p-disc__about" role="radiogroup" aria-label="What it's about">
          <span className="p-disc__aboutl" aria-hidden="true">About</span>
          {[null, ...items.map((it) => it.slot)].map((s) => (
            <button key={String(s)} type="button" role="radio" aria-checked={slot === s} className="p-disc__pick"
              onClick={() => setSlot(s)}>
              {s === null ? "The whole set" : `${slotLabel(s)}: ${items[s].name}`}
            </button>
          ))}
        </div>
      )}
      <textarea
        ref={box}
        id={`${id}-b`}
        className="p-inp p-disc__txt"
        rows={reply ? 3 : 4}
        maxLength={max + 200}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder={reply ? "Your reply" : "How did you get it? Where did you get stuck?"}
        aria-describedby={`${id}-m`}
        disabled={blocked}
      />
      <div className="p-disc__bar">
        <p className={cx("p-disc__msg", (msg || len > max) && "is-bad")} id={`${id}-m`} role="status">
          {msg
            ? msg
            : blocked
              ? "You've posted 10 times this hour. You can post again in a bit."
              : len > max - 150
                ? `${len} of ${max} characters`
                : !reply && limits.postsLeft <= 3
                  ? `You can post ${limits.postsLeft} more ${limits.postsLeft === 1 ? "time" : "times"} this hour.`
                  : reply
                    ? ""
                    : "Plain text. Three reports hide a post until we've looked at it."}
        </p>
        <div className="p-disc__btns">
          {reply && <Button size="sm" variant="line" onClick={onCancel}>Cancel</Button>}
          <Button size="sm" variant="ink" type="submit" disabled={!len || len > max || busy || blocked}>
            {busy ? "Posting…" : reply ? "Reply" : "Post"}
          </Button>
        </div>
      </div>
    </form>
  );
}

function Post({ post, date, items, limits, reasons, onChange, isReply }) {
  const [mode, setMode] = useState(null); // "reply" | "report" | "delete"
  const [note, setNote] = useState(null);
  const p = post;

  if (p.state === "deleted") {
    return (
      <li className={cx("p-disc__post is-gone", !isReply && "p-fcard")}>
        <p className="p-disc__gone">This post was deleted.</p>
        <Replies post={p} date={date} items={items} limits={limits} reasons={reasons} onChange={onChange} />
      </li>
    );
  }

  return (
    <li className={cx("p-disc__post", !isReply && "p-fcard", p.mine && "is-mine", p.state === "hidden" && "is-hidden")}>
      <div className="p-disc__meta">
        <span className="p-disc__av" aria-hidden="true">{(p.author || "?").charAt(0).toUpperCase()}</span>
        <b className="p-disc__who">{p.author}</b>
        {p.mine && <span className="p-board__you">you</span>}
        {!isReply && p.slot !== null && (
          <span className={`p-disc__tag p-disc__tag--${SLOT_SECTION[p.slot]}`} title={items[p.slot]?.name}>{slotLabel(p.slot)}</span>
        )}
        <time className="p-disc__when" dateTime={p.createdAt}>{fmtAgo(p.createdAt)}</time>
      </div>

      {p.state === "hidden" && (
        <p className="p-disc__hid">
          {p.mine
            ? "Hidden after three reports. Only you can see it until we've looked at it."
            : "Hidden after three reports."}
        </p>
      )}
      {p.body !== null && <p className="p-disc__body">{p.body}</p>}

      <div className="p-disc__acts">
        {!isReply && p.state === "ok" && (
          <button type="button" className="p-disc__act" aria-expanded={mode === "reply"} onClick={() => setMode(mode === "reply" ? null : "reply")}>
            Reply{p.replies.length ? <span className="p-disc__actn">{p.replies.length}</span> : null}
          </button>
        )}
        {!p.mine && p.state === "ok" && (
          p.reported
            ? <span className="p-disc__done">Reported</span>
            : <button type="button" className="p-disc__act" aria-expanded={mode === "report"} onClick={() => setMode(mode === "report" ? null : "report")}>Report</button>
        )}
        {p.mine && <button type="button" className="p-disc__act" aria-expanded={mode === "delete"} onClick={() => setMode(mode === "delete" ? null : "delete")}>Delete</button>}
        {note && <span className="p-disc__done" role="status">{note}</span>}
      </div>

      {mode === "report" && (
        <ReportBox id={p.id} reasons={reasons} onCancel={() => setMode(null)}
          onDone={async (hidden) => { setMode(null); setNote(hidden ? "Reported. It's hidden now." : null); await onChange(); }} />
      )}
      {mode === "delete" && (
        <ConfirmDelete id={p.id} onCancel={() => setMode(null)} onDone={onChange} />
      )}

      {!isReply && (
        <>
          <Replies post={p} date={date} items={items} limits={limits} reasons={reasons} onChange={onChange} />
          {mode === "reply" && (
            <Composer date={date} items={items} limits={limits} parentId={p.id} replyTo={p.author}
              onPosted={onChange} onCancel={() => setMode(null)} />
          )}
        </>
      )}
    </li>
  );
}

function Replies({ post, ...rest }) {
  if (!post.replies.length) return null;
  return (
    <ol className="p-disc__replies" aria-label={`Replies to ${post.author || "a deleted post"}`}>
      {post.replies.map((r) => <Post key={r.id} post={r} isReply {...rest} />)}
    </ol>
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

// The way in from a day's page: the post count, and whether it's open.
export function DiscussLink({ date, isToday }) {
  const [info, setInfo] = useState(null);
  const viewer = useViewer();
  useEffect(() => {
    if (viewer.loading) return;
    let live = true;
    api.getDiscussionCount(date).then((d) => live && setInfo(d), () => live && setInfo(null));
    return () => { live = false; };
  }, [date, viewer.loading, viewer.kind]);
  if (!info) return null;
  const to = `/daily/${isToday ? "today" : date}/discuss`;
  const n = info.count === 1 ? "1 post" : `${info.count} posts`;
  return (
    <div className="p-disc__in">
      <div>
        <p className="p-disc__inh">Discussion</p>
        <p className="p-disc__ins">
          {info.open
            ? info.count ? `${n} from people who did this set.` : "Nobody has posted yet. You could be first."
            : info.reason === "login"
              ? `${info.count ? `${n}. ` : ""}Log in to read it and join in.`
              : `${info.count ? `${n}. ` : ""}It opens once you've done all three.`}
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
