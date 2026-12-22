// The Weekly Sprint (MVP_PLAN.md §3.12).
//   /sprint       what it is, the rules, when the next one opens, your
//                 entry, and past Sprints
//   /sprint/:id   the paper while it's on (20 minutes from when you press
//                 Start), then the results once it closes at midnight
// Nobody sees right or wrong until it closes, so the paper only saves.
import { createRef, useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import PageMeta from "../../components/PageMeta.jsx";
import { BackButton, Button, Icon, Stamp, cx, fmtClock } from "../../paper/ui.jsx";
import * as api from "../../api.js";
import { track } from "../../analytics.js";
import { SECTION_LABEL, fmtTime, useViewer } from "../data.js";
import { Mcq, QHead, RoughPad, Tita, Working, YesNo } from "../drill/DrillPage.jsx";
import { Multi, Buckets, Tap, Sequence, Pick, answerAsText } from "../drill/sets.jsx";
import { useFocusMode } from "../../paper/PaperLayout.jsx";
import { PAPER, habit, refreshSprint } from "../habit.js";

const SECTIONS = ["qa", "dilr", "varc"];

// "Sunday 13 Dec"
const fmtSunday = (date) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", weekday: "long", day: "numeric", month: "short" }).format(new Date(`${date}T00:00:00Z`));

// "6 days 4 hours", "3 hours 20 minutes", "12 minutes"
function fmtWait(ms) {
  const m = Math.max(1, Math.round(ms / 60000));
  const d = Math.floor(m / 1440);
  const h = Math.floor((m % 1440) / 60);
  const mm = m % 60;
  const p = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  if (d) return h ? `${p(d, "day")} ${p(h, "hour")}` : p(d, "day");
  if (h) return mm ? `${p(h, "hour")} ${p(mm, "minute")}` : p(h, "hour");
  return p(mm, "minute");
}

const marksText = (n) => `${n} ${Math.abs(n) === 1 ? "mark" : "marks"}`;

function ordinal(n) {
  const s = n % 100 >= 11 && n % 100 <= 13 ? "th" : { 1: "st", 2: "nd", 3: "rd" }[n % 10] || "th";
  return `${n}${s}`;
}

// Re-render every `ms`, for countdowns.
function useNow(ms = 30000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(t);
  }, [ms]);
  return now;
}

// ── /sprint ──────────────────────────────────────────────────────
export function SprintLobby() {
  const viewer = useViewer();
  const navigate = useNavigate();
  const [cur, setCur] = useState(null);
  const [past, setPast] = useState(null);
  const [err, setErr] = useState(null);
  const [sure, setSure] = useState(false);
  const [starting, setStarting] = useState(false);
  const now = useNow();
  const who = viewer.loading ? null : viewer.kind;

  useEffect(() => {
    if (!who) return undefined;
    let live = true;
    setErr(null);
    Promise.all([api.getSprintCurrent(), api.getSprintPast()]).then(
      ([c, p]) => {
        if (!live) return;
        setCur(c);
        setPast(p.sprints);
      },
      (e) => live && setErr(e)
    );
    return () => { live = false; };
  }, [who]);

  // "Earlier Sprints" from the Today panel lands on the list
  useEffect(() => {
    if (past && window.location.hash === "#spr-past") document.getElementById("spr-past")?.scrollIntoView({ block: "start" });
  }, [past]);

  async function start() {
    setStarting(true);
    setErr(null);
    try {
      await api.sprintStart(cur.open.id);
      track("sprint_entered", { sprint: cur.open.id });
      refreshSprint();
      navigate(`/sprint/${cur.open.id}`);
    } catch (e) {
      setErr(e);
      setStarting(false);
    }
  }

  return (
    <div className="p-pg p-spr">
      <PageMeta title="Weekly Sprint · Graspr" description="Every Sunday on Graspr: the same 12 CAT questions for everyone, 20 minutes, CAT marking, and a leaderboard at midnight." />
      <header className="p-pg__head">
        <h1 className="p-pg__t">Weekly Sprint</h1>
        <p className="p-pg__sub">Every Sunday. The same 12 questions for everyone, 20 minutes, marked like CAT.</p>
      </header>

      {err && !cur && <p className="p-pg__err" role="alert">The Sprint didn't load. Check your connection and reload the page.</p>}
      {!cur && !err && <p className="p-pg__loading" aria-busy="true">Loading…</p>}
      {cur && (
        <Status cur={cur} viewer={viewer} now={now} sure={sure} setSure={setSure} starting={starting} start={start} err={err} />
      )}

      <section className="p-spr__rules" aria-labelledby="spr-rules">
        <h2 className="p-pg__h2" id="spr-rules">How it works</h2>
        <ul>
          <li>12 questions, 4 each from QA, DILR and VARC. They're a step harder than the daily ones, and nobody has seen them before.</li>
          <li>Your 20 minutes start when you press Start. They keep running if you close the page, so start when you can sit through it. If you start late in the day, you get until midnight.</li>
          <li>You get one go. Move between the questions as you like and change any answer until you hand in.</li>
          <li>CAT marking: 3 marks for a right answer and minus 1 for a wrong multiple-choice one. A wrong typed answer or a skipped question costs nothing.</li>
          <li>Nobody sees what's right until midnight, when it closes. Then the scores, the answers and the leaderboard all open at once. On equal marks, the quicker time ranks higher.</li>
          <li>Points: 15 for taking part, another 40 for the top 10, and another 100 for first place.</li>
        </ul>
      </section>

      {past && (
        <section className="p-spr__past" aria-labelledby="spr-past">
          <h2 className="p-pg__h2" id="spr-past">Past Sprints</h2>
          {past.length ? (
            <ol className="p-spr__list">
              {past.map((s) => (
                <li key={s.id}>
                  <Link to={`/sprint/${s.id}`} className="p-spr__pl">
                    <span className="p-spr__pd">{fmtSunday(s.date)}</span>
                    <span className="p-spr__pn">{s.entrants === 1 ? "1 person took it" : `${s.entrants} people took it`}</span>
                    <span className="p-spr__pm">
                      {s.me ? <>You: <b>{marksText(s.me.score)}</b>, {ordinal(s.me.rank)}</> : "You didn't take it"}
                    </span>
                    <Icon name="arrow" className="p-spr__pa" />
                  </Link>
                </li>
              ))}
            </ol>
          ) : (
            <p className="p-pg__empty">None yet. The first one's results will show here once it closes.</p>
          )}
        </section>
      )}
    </div>
  );
}

function Status({ cur, viewer, now, sure, setSure, starting, start, err }) {
  const open = cur.open;
  if (!open) {
    const opens = new Date(cur.next.opensAt).getTime();
    return (
      <div className="p-spr__card">
        <p className="p-spr__k"><Icon name="bolt" />Next Sprint</p>
        <p className="p-spr__big">{fmtSunday(cur.next.date)}</p>
        <p className="p-spr__r">It opens at midnight, in {fmtWait(opens - now)}, and stays open all Sunday.</p>
        {cur.last && (
          <Button variant="line" size="sm" to={`/sprint/${cur.last.id}`}>
            {cur.last.me ? "Your last result" : "Last Sprint's results"}
          </Button>
        )}
      </div>
    );
  }
  const closes = new Date(open.closesAt).getTime();
  const me = cur.me;
  const took = open.entrants === 1 ? "1 person has started it so far." : open.entrants ? `${open.entrants} people have started it so far.` : "Nobody has started it yet.";
  if (viewer.kind === "guest") {
    return (
      <div className="p-spr__card is-live">
        <p className="p-spr__k"><Icon name="bolt" />On now</p>
        <p className="p-spr__big">Open till midnight</p>
        <p className="p-spr__r">Scores go on a leaderboard, so you need an account to enter. It's free. {took}</p>
        <Button to="/login?why=sprint">Log in to enter</Button>
      </div>
    );
  }
  if (me?.state === "running") {
    const left = Math.max(0, new Date(me.deadline).getTime() - now);
    return (
      <div className="p-spr__card is-live">
        <p className="p-spr__k"><Icon name="bolt" />You've started</p>
        <p className="p-spr__big">{left > 60000 ? `About ${fmtWait(left)} left` : "Under a minute left"}</p>
        <p className="p-spr__r">You've answered {me.answered} of 12. Your answers are saved as you go.</p>
        <Button to={`/sprint/${open.id}`}>Back to the Sprint</Button>
      </div>
    );
  }
  if (me?.state === "submitted") {
    return (
      <div className="p-spr__card">
        <Stamp className="p-spr__stamp">Entered</Stamp>
        <p className="p-spr__k"><Icon name="bolt" />This week's Sprint</p>
        <p className="p-spr__big">Your answers are in</p>
        <p className="p-spr__r">
          You answered {me.answered} of 12. The scores, the answers and the leaderboard open at midnight, in {fmtWait(closes - now)}.
        </p>
      </div>
    );
  }
  const short = closes - now < 20 * 60000;
  return (
    <div className="p-spr__card is-live">
      <p className="p-spr__k"><Icon name="bolt" />On now</p>
      <p className="p-spr__big">Open till midnight</p>
      <p className="p-spr__r">{took} It closes in {fmtWait(closes - now)}.</p>
      {!sure ? (
        <Button onClick={() => setSure(true)}>Enter the Sprint</Button>
      ) : (
        <div className="p-spr__sure" role="group" aria-label="Start the Sprint">
          <p>
            {short
              ? `It closes at midnight, so you'd get about ${fmtWait(closes - now)}, not the full 20 minutes.`
              : "Your 20 minutes start now, and they keep running if you leave the page."}
          </p>
          <div className="p-spr__btns">
            <Button onClick={start} disabled={starting}>{starting ? "Starting…" : "Start my 20 minutes"}</Button>
            <Button variant="line" onClick={() => setSure(false)} disabled={starting}>Not yet</Button>
          </div>
        </div>
      )}
      {err && <p className="p-err" role="alert">{err.message || "That didn't go through. Try again."}</p>}
    </div>
  );
}

// ── /sprint/:id ──────────────────────────────────────────────────
export function SprintRoom() {
  const { id } = useParams();
  const viewer = useViewer();
  const [view, setView] = useState({ kind: "loading" });
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    if (viewer.loading) return undefined;
    let live = true;
    setView({ kind: "loading" });
    (async () => {
      try {
        const data = await api.getSprintResults(id);
        if (live) setView({ kind: "results", data });
      } catch (e) {
        if (!live) return;
        if (e.status === 404) return setView({ kind: "missing" });
        if (e.body?.reason !== "open") return setView({ kind: "error" });
        // still on: run it, or say it's handed in, or send them to the lobby to start
        if (viewer.kind !== "user") return setView({ kind: "lobby" });
        try {
          const cur = await api.getSprintCurrent();
          const mine = cur.open && String(cur.open.id) === String(id) ? cur.me : null;
          if (mine?.state === "running") {
            const paper = await api.sprintStart(id);
            if (live) setView({ kind: "run", paper });
          } else if (mine?.state === "submitted") {
            if (live) setView({ kind: "handed", answered: mine.answered, closesAt: cur.open.closesAt, date: cur.open.date });
          } else if (live) setView({ kind: "lobby" });
        } catch (e2) {
          if (!live) return;
          if (e2.body?.reason === "submitted") return setRetry((n) => n + 1);
          setView({ kind: "error" });
        }
      }
    })();
    return () => { live = false; };
  }, [id, viewer.loading, viewer.kind, retry]);

  if (view.kind === "lobby") return <Navigate to="/sprint" replace />;
  if (view.kind === "run") {
    return (
      <Runner
        paper={view.paper}
        title="Weekly Sprint"
        leaveTo="/sprint"
        save={(i, response) => api.sprintAnswer(id, i, response)}
        submit={() => api.sprintSubmit(id)}
        onDone={(r) => {
          refreshSprint();
          habit.markFresh("sprint");
          setView({ kind: "handed", answered: r.answered, closesAt: view.paper.sprint.closesAt, date: view.paper.sprint.date, time: r.time });
        }}
      />
    );
  }
  return (
    <div className="p-pg p-spr">
      <PageMeta title="Weekly Sprint · Graspr" />
      {view.kind === "loading" && <p className="p-pg__loading" aria-busy="true">Loading…</p>}
      {view.kind === "missing" && (
        <>
          <h1 className="p-pg__t">No such Sprint</h1>
          <p className="p-pg__sub">There's no Sprint with that number.</p>
          <p style={{ marginTop: 24 }}><Button to="/sprint">See this week's Sprint</Button></p>
        </>
      )}
      {view.kind === "error" && (
        <p className="p-pg__err" role="alert">
          The Sprint didn't load. Check your connection, then{" "}
          <button type="button" className="p-linkbtn" onClick={() => setRetry((n) => n + 1)}>Try again</button>
        </p>
      )}
      {view.kind === "handed" && <Handed view={view} />}
      {view.kind === "results" && <Results data={view.data} />}
    </div>
  );
}

function Handed({ view }) {
  const now = useNow();
  const left = new Date(view.closesAt).getTime() - now;
  return (
    <div className="p-spr__handed">
      <Stamp fresh className="p-spr__stamp">Entered</Stamp>
      <h1 className="p-pg__t">{view.time ? "Time's up" : "Your answers are in"}</h1>
      <p className="p-pg__sub">
        {view.time ? "Your saved answers are in. " : ""}You answered {view.answered} of 12.
      </p>
      <p className="p-spr__r">
        The scores, the answers and the leaderboard open at midnight{left > 0 ? `, in ${fmtWait(left)}` : ""}. Until then nobody can see what's right, so there's nothing to compare yet.
      </p>
      <p className="p-spr__btns">
        <Button to="/">Back home</Button>
        <Button variant="line" to="/sprint">The Sprint page</Button>
      </p>
    </div>
  );
}

// ── The paper ────────────────────────────────────────────────────
// Also runs mixed sets (screens/mixed). `save` and `submit` talk to the
// server; `penalty` says whether a wrong pick costs a mark.
export function Runner({ paper, title, leaveTo, save: saveAnswer, submit, penalty = true, onDone }) {
  useFocusMode();
  const { items } = paper;
  const offset = useMemo(() => new Date(paper.now).getTime() - Date.now(), [paper.now]);
  const [saved, setSaved] = useState(() => ({ ...paper.answers }));
  const [drafts, setDrafts] = useState(() => {
    const d = {};
    for (const q of items) {
      const a = paper.answers[q.i];
      if (!a) continue;
      if (q.format === "mcq") d[q.i] = a.index;
      if (q.format === "tita-number") d[q.i] = String(a.value);
      if (q.format === "yes-no") d[q.i] = a.yes;
    }
    return d;
  });
  const [ver, setVer] = useState({}); // bumped to reset a question's own picks
  const [cur, setCur] = useState(() => Math.max(0, items.findIndex((q) => !paper.answers[q.i])));
  const [busy, setBusy] = useState(null);
  const [err, setErr] = useState(null);
  const [left, setLeft] = useState(() => Math.ceil((new Date(paper.deadline).getTime() - Date.now() - offset) / 1000));
  const [handing, setHanding] = useState(false);
  const [sure, setSure] = useState(false);
  const done = useRef(false);
  const titaRefs = useRef(items.map(() => createRef()));
  const sheetRef = useRef(null);
  const pad = useRef(null);

  const answered = Object.keys(saved).length;
  const q = items[cur];

  async function finish(time) {
    if (done.current) return;
    done.current = true;
    setHanding(true);
    let n = answered;
    try {
      const r = await submit();
      n = r.answered ?? n;
    } catch { /* the server hands it in at the deadline anyway */ }
    onDone({ answered: n, time });
  }

  // the clock, from the server's time so a wrong phone clock doesn't matter
  useEffect(() => {
    const tick = () => {
      const ms = new Date(paper.deadline).getTime() - (Date.now() + offset);
      setLeft(Math.max(0, Math.ceil(ms / 1000)));
      if (ms <= 0) finish(true);
    };
    tick();
    const t = setInterval(tick, 500);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setErr(null);
    pad.current?.clear?.();
    if (q.format === "tita-number") titaRefs.current[cur].current?.focus({ preventScroll: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cur]);

  const go = (i) => {
    if (i < 0 || i >= items.length) return;
    setSure(false);
    setCur(i);
    // back up to the clock and the palette if the last question was long
    const top = sheetRef.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) window.scrollTo({ top: Math.max(0, window.scrollY + top - 160), behavior: "smooth" });
  };

  async function save(i, response) {
    if (busy !== null || done.current) return;
    setBusy(i);
    setErr(null);
    try {
      const r = await saveAnswer(i, response);
      setSaved((s) => ({ ...s, [i]: r.saved }));
      if (i < items.length - 1) go(i + 1);
    } catch (e) {
      if (e.body?.reason === "time" || e.body?.reason === "submitted") return finish(true);
      setErr(e.message || "That didn't save. Try again.");
    } finally {
      setBusy(null);
    }
  }

  async function clear(i) {
    if (busy !== null) return;
    setBusy(i);
    setErr(null);
    try {
      await saveAnswer(i, null);
      setSaved((s) => {
        const t = { ...s };
        delete t[i];
        return t;
      });
      setDrafts((d) => {
        const t = { ...d };
        delete t[i];
        return t;
      });
      setVer((v) => ({ ...v, [i]: (v[i] || 0) + 1 }));
    } catch (e) {
      if (e.body?.reason === "time" || e.body?.reason === "submitted") return finish(true);
      setErr(e.message || "That didn't go through. Try again.");
    } finally {
      setBusy(null);
    }
  }

  const draft = (i, v) => setDrafts((d) => ({ ...d, [i]: v }));
  const last = cur === items.length - 1;
  const label = last ? "Save" : "Save and next";

  // keyboard: 1-4 pick, Enter saves (multiple choice); Y or N
  useEffect(() => {
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || busy !== null || handing) return;
      const typing = e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA";
      if (typing) return;
      if (q.format === "mcq") {
        const k = Number(e.key);
        if (k >= 1 && k <= q.prompt.options.length) { draft(cur, k - 1); e.preventDefault(); return; }
        if (e.key === "Enter" && drafts[cur] !== undefined && e.target.tagName !== "BUTTON") { save(cur, { index: drafts[cur] }); e.preventDefault(); }
      }
      if (q.format === "yes-no") {
        const k = e.key.toLowerCase();
        if (k === "y") { draft(cur, true); save(cur, { yes: true }); }
        if (k === "n") { draft(cur, false); save(cur, { yes: false }); }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  const low = left <= 120;
  const unanswered = items.length - answered;

  return (
    <section className={cx(PAPER[q.section], "p-spr-run")} aria-labelledby="spr-name" style={{ minHeight: "calc(100vh - 68px)" }}>
      <PageMeta title={`${title} · Graspr`} />
      <div className="p-drillbar">
        <BackButton to={leaveTo} icon="x">Leave</BackButton>
        <span className="p-drillbar__name" id="spr-name">
          <span className="p-hide-sm">{title}: question </span>{cur + 1} of {items.length}
        </span>
        <span className={cx("p-spr-run__clock", low && "is-low")} role="timer" aria-live={low ? "polite" : "off"} aria-label={`${fmtClock(left)} left`}>
          <Icon name="clock" />{fmtClock(left)}
        </span>
      </div>

      <nav className="p-spal" aria-label="Questions">
        {SECTIONS.map((sec) => {
          const qs = items.filter((x) => x.section === sec);
          if (!qs.length) return null;
          return (
            <div className="p-spal__g" key={sec}>
              <span className="p-spal__l">{SECTION_LABEL[sec]}</span>
              {qs.map((x) => (
                <button
                  key={x.i}
                  type="button"
                  className={cx("p-spal__b", `is-${sec}`, saved[x.i] && "is-done", x.i === cur && "is-cur")}
                  aria-current={x.i === cur ? "step" : undefined}
                  aria-label={`Question ${x.i + 1}, ${saved[x.i] ? "answered" : "not answered"}`}
                  onClick={() => go(x.i)}
                >
                  {x.i + 1}
                </button>
              ))}
            </div>
          );
        })}
        <span className="p-spal__n">{answered} of {items.length} answered</span>
      </nav>

      <div className="p-drill">
        <div className="p-qsheet" ref={sheetRef}>
          {items.map((x) => {
            const i = x.i;
            const phase = handing ? "done" : busy === i ? "checking" : "answering";
            const k = `${i}-${ver[i] || 0}`;
            const qq = { ...x, token: `sprint-${k}` };
            return (
              <div key={k} hidden={i !== cur} className="p-spr-run__q">
                <p className="p-spr-run__tag">
                  <span className={cx("p-spr-run__sec", `is-${x.section}`)}>{SECTION_LABEL[x.section]}</span>
                  {x.name}
                </p>
                <QHead prompt={x.prompt} />
                {x.format === "mcq" && (
                  <>
                    <Mcq q={qq} picked={drafts[i] ?? null} setPicked={(v) => draft(i, v)} res={null} phase={phase} guest={false} />
                    <div className="p-qactions">
                      <Button disabled={drafts[i] === undefined || phase !== "answering"} onClick={() => save(i, { index: drafts[i] })}>
                        {phase === "checking" ? "Saving…" : label}
                      </Button>
                      <span className="p-qhint">{penalty ? "A wrong pick here costs a mark. Leave it if you're guessing." : "A wrong pick costs nothing, so don't leave it blank."}</span>
                    </div>
                  </>
                )}
                {x.format === "tita-number" && (
                  <Tita
                    q={qq}
                    typed={drafts[i] ?? ""}
                    setTyped={(v) => draft(i, typeof v === "function" ? v(drafts[i] ?? "") : v)}
                    res={null}
                    phase={phase}
                    inputRef={titaRefs.current[i]}
                    label={label}
                    onSubmit={() => save(i, { value: drafts[i] ?? "" })}
                  />
                )}
                {x.format === "yes-no" && (
                  <YesNo q={qq} said={drafts[i] ?? null} res={null} phase={phase} onSay={(v) => { draft(i, v); save(i, { yes: v }); }} />
                )}
                {x.format === "multi" && <Multi q={qq} res={null} phase={phase} guest={false} initial={saved[i]} label={label} onSubmit={(r) => save(i, r)} hint="Answer every part, then save." />}
                {x.format === "buckets" && <Buckets q={qq} res={null} phase={phase} guest={false} initial={saved[i]} label={label} onSubmit={(r) => save(i, r)} hint="Sort every statement, then save." />}
                {x.format === "tap" && <Tap q={qq} res={null} phase={phase} guest={false} initial={saved[i]} label={label} onSubmit={(r) => save(i, r)} hint="Tap every sentence you could forget, then save." />}
                {x.format === "pick" && <Pick q={qq} res={null} phase={phase} guest={false} initial={saved[i]} label={label} onSubmit={(r) => save(i, r)} />}
                {x.format === "sequence" && <Sequence q={qq} res={null} phase={phase} initial={saved[i]} label={label} onSubmit={(r) => save(i, r)} hint={`Type the ${x.prompt.items.length} sentence numbers in order, then save.`} />}

                {saved[i] && (
                  <p className="p-spr-run__saved">
                    <Icon name="check" />Saved: <b>{answerAsText(x.format, x.prompt, saved[i])}</b>
                    <button type="button" className="p-linkbtn" disabled={busy !== null || handing} onClick={() => clear(i)}>Clear it</button>
                  </p>
                )}
              </div>
            );
          })}

          {err && <p className="p-err" role="alert">{err}</p>}

          <div className="p-spr-run__nav">
            <Button variant="line" size="sm" disabled={cur === 0} onClick={() => go(cur - 1)}>Previous</Button>
            <Button variant="line" size="sm" disabled={last} onClick={() => go(cur + 1)}>{saved[cur] ? "Next" : "Skip for now"}</Button>
            <span className="p-spr-run__gap" />
            {!sure ? (
              <Button variant="ink" size="sm" disabled={handing} onClick={() => setSure(true)}>Hand in</Button>
            ) : (
              <span className="p-spr-run__sure" role="group" aria-label="Hand in">
                <span>{unanswered ? `${unanswered} not answered. Hand in anyway?` : "Hand in now?"}</span>
                <Button variant="ink" size="sm" disabled={handing} onClick={() => finish(false)}>{handing ? "Handing in…" : "Yes, hand in"}</Button>
                <Button variant="line" size="sm" disabled={handing} onClick={() => setSure(false)}>Keep going</Button>
              </span>
            )}
          </div>
        </div>
        <RoughPad ref={pad} />
      </div>
    </section>
  );
}

// ── Results ──────────────────────────────────────────────────────
function Results({ data }) {
  const { sprint, items, me, board, viewer } = data;
  const user = viewer === "user";
  return (
    <>
      <PageMeta title={`Weekly Sprint, ${fmtSunday(sprint.date)} · Graspr`} description="Results, answers and the leaderboard for a Graspr Weekly Sprint." />
      <header className="p-pg__head">
        <BackButton to="/sprint" lead="Back to">the Sprint page</BackButton>
        <h1 className="p-pg__t" style={{ marginTop: 18 }}>Weekly Sprint, {fmtSunday(sprint.date)}</h1>
        <p className="p-pg__sub">{sprint.entrants === 1 ? "1 person took it." : `${sprint.entrants} people took it.`}</p>
      </header>

      {me ? (
        <div className="p-spr__card p-spr__mine">
          <div>
            <p className="p-spr__k"><Icon name="bolt" />Your result</p>
            <p className="p-spr__big">{marksText(me.score)}</p>
            <p className="p-spr__r">
              {me.rank ? <>{ordinal(me.rank)} of {me.of}. </> : null}
              {me.correct} right, {me.wrong} wrong, {me.skipped} left blank, in {fmtTime(me.timeMs)}.
            </p>
            {me.hidden && <p className="p-spr__r">You're hidden from leaderboards, so you aren't on the list below. You can change that from your profile. <Link className="p-minibtn" to="/profile">Open Profile</Link></p>}
          </div>
          {me.points > 0 && <Stamp tone="green" small="points">+{me.points}</Stamp>}
        </div>
      ) : user ? (
        <div className="p-spr__card">
          <p className="p-spr__r" style={{ margin: 0 }}>You didn't take this one. The questions and answers are below, so you can still try them.</p>
        </div>
      ) : (
        <div className="p-pg__guest">
          <p>Log in to see the questions, the answers and how to get them.</p>
          <Button size="sm" to={`/login?why=answers&then=${encodeURIComponent(`/sprint/${sprint.id}`)}`}>Log in or sign up</Button>
        </div>
      )}

      <section className="p-spr__qs" aria-labelledby="spr-qs">
        <h2 className="p-pg__h2" id="spr-qs">The questions</h2>
        <ol className="p-spr__ql">
          {items.map((it) => (
            <QuestionRow key={it.i} it={it} mine={me?.per?.[it.i]} user={user} />
          ))}
        </ol>
      </section>

      <section className="p-spr__board" aria-labelledby="spr-board">
        <h2 className="p-pg__h2" id="spr-board">Leaderboard</h2>
        <p className="p-pg__lede">Ranked by marks. On equal marks, the quicker time ranks higher.</p>
        {board.rows.length ? (
          <ol className="p-board__list">
            {board.rows.map((r) => (
              <li key={`${r.rank}-${r.username}`} className={cx("p-board__row p-spr__row", r.me && "is-me", r.rank <= 3 && `is-top is-top${r.rank}`)}>
                <span className="p-board__rank">{r.rank}</span>
                <span className="p-board__name">{r.username}{r.me && <span className="p-board__you">you</span>}</span>
                <span className="p-spr__time">{fmtTime(r.timeMs)}</span>
                <span className="p-board__val">{r.score} <span>{Math.abs(r.score) === 1 ? "mark" : "marks"}</span></span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="p-pg__empty">Nobody took this one.</p>
        )}
        {board.total > board.rows.length && <p className="p-board__more">Showing the top {board.rows.length} of {board.total}.</p>}
      </section>
    </>
  );
}

function markLabel(m) {
  if (!m) return null;
  if (!m.answered) return { t: "Left blank", c: "is-skip" };
  if (m.correct) return { t: "+3", c: "is-ok" };
  return { t: m.marks < 0 ? "−1" : "0", c: "is-no" };
}

export function QuestionRow({ it, mine, user, label = markLabel }) {
  const m = label(mine);
  const head = (
    <>
      <span className="p-spr__qn">{it.i + 1}</span>
      <span className={cx("p-spr-run__sec", `is-${it.section}`)}>{SECTION_LABEL[it.section]}</span>
      <span className="p-spr__qname">{it.name}</span>
      {it.pctRight != null && <span className="p-spr__qpct">{it.pctRight}% got it</span>}
      {m && <span className={cx("p-spr__qm", m.c)}>{m.t}</span>}
    </>
  );
  if (!user || !it.prompt) return <li className="p-spr__q"><div className="p-spr__qs-h">{head}</div></li>;
  return (
    <li className="p-spr__q">
      <details>
        <summary className="p-spr__qs-h">{head}<Icon name="chev" className="p-spr__chev" /></summary>
        <div className={cx("p-spr__qbody", PAPER[it.section])}>
          <Review it={it} mine={mine} />
        </div>
      </details>
    </li>
  );
}

// The question as it was, marked: your answer, the right one, the working.
function Review({ it, mine }) {
  const r = mine?.response || null;
  const q = { ...it, token: `review-${it.i}` };
  const res = { correct: !!mine?.correct, parts: mine?.parts || null, answer: it.answer };
  const noop = () => {};
  const ref = useRef(null);
  return (
    <>
      <QHead prompt={it.prompt} />
      {it.format === "mcq" && <Mcq q={q} picked={r?.index ?? null} setPicked={noop} res={res} phase="checked" guest={false} />}
      {it.format === "tita-number" && <Tita q={q} typed={r ? String(r.value) : ""} setTyped={noop} res={res} phase="checked" inputRef={ref} onSubmit={noop} />}
      {it.format === "yes-no" && <YesNo q={q} said={r ? r.yes : null} res={res} phase="checked" onSay={noop} />}
      {it.format === "multi" && <Multi q={q} res={res} phase="checked" guest={false} initial={r} onSubmit={noop} />}
      {it.format === "buckets" && <Buckets q={q} res={res} phase="checked" guest={false} initial={r} onSubmit={noop} />}
      {it.format === "tap" && <Tap q={q} res={res} phase="checked" guest={false} initial={r} onSubmit={noop} />}
      {it.format === "pick" && <Pick q={q} res={res} phase="checked" guest={false} initial={r} onSubmit={noop} />}
      {it.format === "sequence" && <Sequence q={q} res={res} phase="checked" initial={r} onSubmit={noop} />}
      <div className="p-feedback">
        {mine?.correct ? (
          <p className="p-spr__ans"><span>Right:</span> <b>{it.answerText}</b></p>
        ) : (
          <>
            <p className="p-spr__ans"><span>Your answer:</span> {mine?.answered ? <b>{mine.responseText}</b> : "left blank"}</p>
            <p className="p-spr__ans"><span>The answer:</span> <b>{it.answerText}</b></p>
          </>
        )}
        {it.explanation && <p><Working parts={it.explanation} /></p>}
        {it.prompt.src && (
          <p className="p-qsrc__link">
            <a className="p-minibtn" href={it.prompt.src.url} target="_blank" rel="noopener noreferrer">See the original in the solved paper on Cracku</a>
          </p>
        )}
      </div>
    </>
  );
}
