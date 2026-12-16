// The Daily Three (MVP_PLAN.md §3.6).
//   /daily/1, /daily/2, /daily/3   one of today's items, asked like a drill
//                                  question. One try each.
//   /daily/today                   today's set: how you did on each item and
//                                  how everyone else did
//   /daily/2026-12-12              a past day's set
// Guests see right or wrong and everyone's numbers. The answers and the
// working need an account (D5).
import PointsIntro from "../points/PointsIntro.jsx";
import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useNavigate, useParams, useSearchParams } from "react-router-dom";
import PageMeta from "../../components/PageMeta.jsx";
import { BackButton, Button, Icon, Stamp, fmtClock, cx } from "../../paper/ui.jsx";
import { Tick, Cross, Ring } from "../../paper/marks.jsx";
import * as api from "../../api.js";
import { track } from "../../analytics.js";
import { ReportProblem } from "../feedback/Feedback.jsx";
import { SECTION_LABEL, fmtDay, fmtPar, fmtTime, useViewer } from "../data.js";
import { Mcq, QHead, RoughPad, Tita, Working, YesNo } from "../drill/DrillPage.jsx";
import { Figure } from "../drill/figures.jsx";
import { Multi, Buckets, Tap, Sequence, answerAsText } from "../drill/sets.jsx";
import { PAPER, SLOT_SECTION, habit, refreshHabit, statsLine, useHabit } from "../habit.js";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export default function DailyPage() {
  const { key } = useParams();
  if (/^[123]$/.test(key || "")) return <DailyItem key={key} n={Number(key)} />;
  if (key === "today" || DATE_RE.test(key || "")) return <DailyDay key={key} which={key} />;
  return <Navigate to="/daily/today" replace />;
}

// "Today's DILR", or "Today's QA, in for DILR" while a section's own skills
// aren't written yet and the slot borrows a QA item.
function slotTitle(item) {
  const own = SLOT_SECTION[item.slot];
  return item.section === own ? `Today's ${SECTION_LABEL[own]}` : `Today's ${SECTION_LABEL[own]} slot`;
}

// ── One item ─────────────────────────────────────────────────────
function DailyItem({ n }) {
  const navigate = useNavigate();
  const viewer = useViewer();
  const guest = viewer.kind === "guest";
  const { today, error: loadErr } = useHabit();
  const item = today?.items?.[n - 1] || null;

  const [q, setQ] = useState(null);
  const [phase, setPhase] = useState("loading"); // loading | answering | checking | checked | error | closed
  const [res, setRes] = useState(null);
  const [picked, setPicked] = useState(null);
  const [typed, setTyped] = useState("");
  const [said, setSaid] = useState(null);
  const [err, setErr] = useState(null);
  const [elapsed, setElapsed] = useState(0);
  const shownAt = useRef(0);
  const started = useRef(false);
  const inputRef = useRef(null);
  const nextRef = useRef(null);

  // already done today (and not just now): the day page has it
  const doneBefore = item?.done && !res;

  async function start() {
    setPhase("loading");
    setErr(null);
    try {
      const r = await api.dailyStart(n - 1);
      setQ(r);
      setPhase("answering");
      shownAt.current = performance.now();
    } catch (e) {
      if (e.body?.answered) return navigate("/daily/today", { replace: true });
      setErr(e.message || "The question didn't load.");
      setPhase("error");
    }
  }

  useEffect(() => {
    if (!item || item.done || started.current || viewer.loading) return;
    started.current = true;
    start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item, viewer.loading]);

  useEffect(() => {
    if (phase !== "answering") return;
    const t = setInterval(() => setElapsed((performance.now() - shownAt.current) / 1000), 500);
    setElapsed(0);
    return () => clearInterval(t);
  }, [phase, q]);

  useEffect(() => {
    if (phase === "answering" && q?.format === "tita-number") inputRef.current?.focus({ preventScroll: true });
    if (phase === "checked") nextRef.current?.focus({ preventScroll: true });
  }, [phase, q]);

  async function submit(response) {
    if (phase !== "answering" || !q) return;
    const timeMs = Math.round(performance.now() - shownAt.current);
    setElapsed(timeMs / 1000);
    setPhase("checking");
    try {
      const r = await api.dailyAnswer({ token: q.token, response, timeMs });
      setRes(r);
      setPhase("checked");
      if (guest) track("guest_rep", { skill: q.skillId, context: "daily" });
      if (r.completed) track("daily_completed", { right: r.completed.correct ?? null, guest });
      habit.markFresh(q.slot);
      refreshHabit();
    } catch (e) {
      if (e.body?.answered) return navigate("/daily/today", { replace: true });
      if (e.body?.closed) {
        setPhase("closed");
        refreshHabit();
        return;
      }
      if (e.body?.expired) return start();
      setErr(e.message || "That didn't go through. Try again.");
      setPhase("answering");
    }
  }

  // keyboard, as in drills: 1-4 pick, Enter checks
  useEffect(() => {
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || !q || phase !== "answering") return;
      const typing = e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA";
      if (q.format === "mcq" && !typing) {
        const k = Number(e.key);
        if (k >= 1 && k <= q.prompt.options.length) { setPicked(k - 1); e.preventDefault(); return; }
        if (e.key === "Enter" && picked !== null && e.target.tagName !== "BUTTON") { submit({ index: picked }); e.preventDefault(); }
      }
      if (q.format === "yes-no" && !typing) {
        const k = e.key.toLowerCase();
        if (k === "y" || k === "1") { setSaid(true); submit({ yes: true }); }
        if (k === "n" || k === "2") { setSaid(false); submit({ yes: false }); }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  if (loadErr && !today) return <Sheet section="qa" title="Today's set"><LoadFail /></Sheet>;
  if (!today || viewer.loading) return <Sheet section={SLOT_SECTION[n - 1]} title="Today's set" busy />;
  if (!item) return <Navigate to="/daily/today" replace />;
  if (doneBefore) return <Navigate to="/daily/today" replace />;

  const section = item.section;
  const par = q?.par ?? item.par;
  const ok = res?.correct;
  const checked = phase === "checked";
  const left = today.items.filter((i) => !i.done && i.slot !== item.slot);
  const nextItem = left.find((i) => i.slot > item.slot) || left[0];

  return (
    <section className={PAPER[section]} aria-labelledby="drill-name" style={{ minHeight: "calc(100vh - 68px)" }}>
      <PageMeta title={`${slotTitle(item)} · Graspr`} description="One of today's three questions on Graspr." />
      <div className="p-drillbar">
        <BackButton to="/" icon="x">Exit</BackButton>
        <span className="p-drillbar__name" id="drill-name">
          <span className="p-hide-sm">{slotTitle(item)}: </span>{item.name}
        </span>
        <span className="p-drillbar__n">{n} of 3</span>
      </div>
      <div className="p-parline" aria-label={`${fmtClock(elapsed)} on this question. Par is ${fmtPar(par)}.`}>
        <span aria-hidden="true">{fmtClock(elapsed)}</span>
        <div className="p-parline__track" aria-hidden="true">
          <div className="p-parline__fill" style={{ width: `${Math.min(100, (elapsed / par) * 75)}%` }} />
          <div className="p-parline__par" />
        </div>
        <span aria-hidden="true">par {fmtPar(par)}</span>
      </div>

      <div className="p-drill">
        <div className="p-qsheet">
          {item.section !== SLOT_SECTION[item.slot] && (
            <p className="p-qlead">
              The {SECTION_LABEL[SLOT_SECTION[item.slot]]} questions aren't written yet, so this slot has a {SECTION_LABEL[item.section]} question for now.
            </p>
          )}
          {phase === "error" ? (
            <div role="alert">
              <p className="p-qtext">The question didn't load.</p>
              <p className="p-qhint" style={{ marginBottom: 20 }}>{err}</p>
              <Button onClick={start}>Try again</Button>
            </div>
          ) : phase === "closed" ? (
            <div role="alert">
              <p className="p-qtext">That set closed at midnight.</p>
              <p className="p-qhint" style={{ marginBottom: 20 }}>A new set is out. Your answer to this one didn't count, so start today's from the top.</p>
              <Button to="/daily/today">See today's set</Button>
            </div>
          ) : !q ? (
            <p className="p-qtext p-qtext--wait" aria-busy="true">Getting the question ready…</p>
          ) : (
            <>
              <QHead key={`h${q.token}`} prompt={q.prompt} />
              {q.format === "mcq" && <Mcq q={q} picked={picked} setPicked={setPicked} res={res} phase={phase} guest={guest} />}
              {q.format === "multi" && (
                <Multi key={`a${q.token}`} q={q} res={res} phase={phase} guest={guest} onSubmit={submit} hint="Answer both, then check. You get one try." />
              )}
              {q.format === "buckets" && (
                <Buckets key={`a${q.token}`} q={q} res={res} phase={phase} guest={guest} onSubmit={submit} hint="Sort every statement, then check. You get one try." />
              )}
              {q.format === "tap" && (
                <Tap key={`a${q.token}`} q={q} res={res} phase={phase} guest={guest} onSubmit={submit} hint="Tap every sentence you could forget, then check. You get one try." />
              )}
              {q.format === "sequence" && <Sequence key={`a${q.token}`} q={q} res={res} phase={phase} onSubmit={submit} />}
              {q.format === "tita-number" && (
                <Tita q={q} typed={typed} setTyped={setTyped} res={res} phase={phase} inputRef={inputRef} onSubmit={() => submit({ value: typed })} />
              )}
              {q.format === "yes-no" && (
                <YesNo q={q} said={said} res={res} phase={phase} onSay={(v) => { setSaid(v); submit({ yes: v }); }} />
              )}

              {err && phase === "answering" && <p className="p-err" role="alert">{err}</p>}

              {!checked ? (
                <>
                  {q.format === "mcq" && (
                    <div className="p-qactions">
                      <Button disabled={picked === null || phase !== "answering"} onClick={() => submit({ index: picked })}>
                        {phase === "checking" ? "Checking…" : "Check"}
                      </Button>
                      <span className="p-qhint">You get one try at each of today's questions.</span>
                    </div>
                  )}
                </>
              ) : (
                <div className="p-feedback" role="status">
                  <p className={cx("p-feedback__v", ok ? "ok" : "bad")}>{ok ? "Right." : "Not quite."}</p>
                  {!guest && res.explanation && (
                    <p>
                      {(q.format === "tita-number" || q.format === "yes-no") && !ok && <>The answer is <b>{res.answerText}</b>. </>}
                      <Working parts={res.explanation} />
                    </p>
                  )}
                  {!guest && q.prompt.src && (
                    <p className="p-qsrc__link">
                      <a className="p-minibtn" href={q.prompt.src.url} target="_blank" rel="noopener noreferrer">See the original in the solved paper on Cracku</a>
                    </p>
                  )}
                  {guest && !ok && (
                    <p>
                      <Link className="p-ans__lock" to={`/login?why=answers&then=${encodeURIComponent("/daily/today")}`}>
                        <Icon name="lock" />Log in to see the answer and how to get it
                      </Link>
                    </p>
                  )}
                  <p className="p-dstat">{statsLine(res.stats, fmtTime)}</p>
                  {(res.points > 0 || res.badges?.length > 0) && (
                    <p className="p-dgain">
                      {res.points > 0 && <span>+{res.points} {res.points === 1 ? "point" : "points"}</span>}
                      {res.badges?.map((b) => (
                        <Stamp key={b.id} tone="green" fresh small="new badge">{b.name}</Stamp>
                      ))}
                    </p>
                  )}
                  {res.completed && <Finished completed={res.completed} earned={res.points} lastRight={res.correct} guest={guest} />}
                  {!res.completed && <PointsIntro earned={res.points} guest={guest} />}
                  <ReportProblem key={res.repId} repId={res.repId} />
                  <p className="p-dnext">
                    {nextItem ? (
                      <Button ref={nextRef} to={`/daily/${nextItem.slot + 1}`}>
                        Next: {SECTION_LABEL[SLOT_SECTION[nextItem.slot]]}
                      </Button>
                    ) : (
                      <Button ref={nextRef} to="/daily/today">See today's set</Button>
                    )}
                    <Button variant="line" to="/">Back home</Button>
                  </p>
                </div>
              )}
            </>
          )}
        </div>
        <RoughPad />
      </div>
    </section>
  );
}

// What finishing the set earned, from the rules: +10, +5 if all three were
// right, and any streak milestone on top. The last answer's own point is
// left out so the line is about the set.
function Finished({ completed, earned = 0, lastRight, guest }) {
  const { streak, correct, of } = completed;
  const setPts = 10 + (correct === of ? 5 : 0);
  const streakPts = Math.max(0, earned - setPts - (lastRight ? 1 : 0));
  const days = streak === 1 ? "Your streak starts today." : `That's ${streak} days in a row.`;
  return (
    <div className="p-dfin">
      <p className="p-dfin__h">All three done. {days}</p>
      <p>
        {correct === of ? "All three right." : `You got ${correct} of ${of} right.`}{" "}
        Finishing the set earned you {setPts} points{correct === of ? ", 5 of them for getting all three" : ""}
        {streakPts > 0 ? `, and your ${streak}-day streak added ${streakPts} more` : ""}.
      </p>
      <p className="p-dfin__use">
        Points buy a streak freeze (50) for a day you miss, or a repair (100) if you forget one.{" "}
        {guest ? "Log in to keep your streak and points, and to see the answers." : "Come back tomorrow for the next set."}
      </p>
      <PointsIntro earned={earned} guest={guest} />
      {guest
        ? <Button size="sm" variant="ink" to={`/login?then=${encodeURIComponent("/daily/today")}`}>Log in to keep it</Button>
        : <Button size="sm" variant="ink" to="/daily/today">See today's answers</Button>}
    </div>
  );
}

// ── A whole day ──────────────────────────────────────────────────
function DailyDay({ which }) {
  const viewer = useViewer();
  const guest = viewer.kind === "guest";
  const habitState = useHabit();
  const [params] = useSearchParams();
  const openSlot = Number(params.get("open")) || null;
  const isToday = which === "today" || which === habitState.today?.date;
  const [past, setPast] = useState({ data: null, error: null });

  useEffect(() => {
    if (isToday || viewer.loading) return;
    let live = true;
    api.getDailyDay(which).then(
      (data) => live && setPast({ data, error: null }),
      (error) => live && setPast({ data: null, error })
    );
    return () => { live = false; };
  }, [which, isToday, viewer.loading]);

  useEffect(() => () => habit.settle(), []);

  const day = isToday ? habitState.today : past.data;
  const error = isToday ? habitState.error : past.error;
  const title = isToday ? "Today's set" : day ? `The set for ${fmtDay(day.date)}` : "A past set";

  if (error && !day) {
    return (
      <Sheet section="qa" title={title}>
        {error.status === 404 ? (
          <>
            <p className="p-qtext">{error.message}</p>
            <Button to="/daily/today">See today's set</Button>
          </>
        ) : (
          <LoadFail />
        )}
      </Sheet>
    );
  }
  if (!day || viewer.loading) return <Sheet section="qa" title={title} busy />;

  const done = day.items.filter((i) => i.done).length;
  const right = day.items.filter((i) => i.correct).length;
  // ?open=2 comes from a row in the Today panel: that question starts unfolded
  const streak = habitState.summary?.streak;
  const here = isToday ? "/daily/today" : `/daily/${day.date}`;

  return (
    <section className="p-graph" aria-labelledby="dday-h" style={{ minHeight: "calc(100vh - 68px)" }}>
      <PageMeta title={`${title} · Graspr`} description="The Daily Three on Graspr: one QA, one DILR and one VARC question a day." />
      <div className="p-drillbar">
        <BackButton to="/" lead="Back to the">home page</BackButton>
        <span className="p-drillbar__n">{done} of 3 done</span>
      </div>
      <div className="p-drill p-drill--solo p-res">
        <div className="p-qsheet p-res__sheet">
          <div className="p-res__top">
            <h1 className="p-res__h" id="dday-h">{title}</h1>
            {done === 3 && (
              <div className="p-grade" role="img" aria-label={`${right} right out of 3`}>
                {right}/3
                <Ring fresh={habitState.fresh !== null} />
              </div>
            )}
          </div>
          <p className="p-dday__sub">
            {isToday
              ? done === 3
                ? streak?.current > 1
                  ? `All three done. That's ${streak.current} days in a row.`
                  : "All three done. Your streak starts today."
                : "One QA, one DILR and one VARC question, the same for everyone. Do them in any order before midnight."
              : done
                ? `You did ${done} of 3 that day.`
                : "You didn't do this set."}
          </p>

          <ol className="p-ans">
            {day.items.map((it) => (
              <DayRow key={it.slot} it={it} isToday={isToday} guest={guest} here={here} fresh={habitState.fresh === it.slot} open={openSlot === it.slot + 1} />
            ))}
          </ol>

          {guest && done > 0 && (
            <div className="p-res__act">
              <Button to={`/login?why=answers&then=${encodeURIComponent(here)}`}>Log in to see the answers</Button>
            </div>
          )}
          {!isToday && (
            <div className="p-res__act">
              <Button variant="line" to="/daily/today">See today's set</Button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function DayRow({ it, isToday, guest, here, fresh, open }) {
  const own = SLOT_SECTION[it.slot];
  const q = it.question;
  const ref = useRef(null);
  useEffect(() => {
    if (open) ref.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [open]);
  return (
    <li ref={ref} className={cx("p-ans__row p-dday__row", it.done ? (it.correct ? "is-ok" : "is-no") : "is-open", open && "is-picked")}>
      <span className="p-ans__mark">
        {it.done ? (it.correct ? <Tick fresh={fresh} /> : <Cross fresh={fresh} />) : null}
        <span className="sr-only">{it.done ? (it.correct ? "Right" : "Wrong") : "Not done"}</span>
      </span>
      <span className={cx("p-lrow__sw", PAPER[it.section], `p-sw--${it.section}`)} aria-hidden="true">{SECTION_LABEL[it.section]}</span>
      <p className="p-ans__q">
        {it.name}
        {it.section !== own && <small className="p-dday__in"> in the {SECTION_LABEL[own]} slot</small>}
      </p>
      <span className="p-ans__t">
        {it.done ? fmtTime(it.timeMs) : isToday ? <Button size="sm" to={`/daily/${it.slot + 1}`}>Start</Button> : null}
      </span>
      <p className="p-ans__meta">
        {it.stats ? <span>{statsLine(it.stats, fmtTime, { today: isToday })}</span> : isToday && !it.done ? <span>{it.est}. You'll see how everyone did once you've answered.</span> : <span>Nobody answered this one.</span>}
      </p>
      {q && (
        <details className="p-ans__work" open={open || undefined}>
          <summary>{it.done ? "The question and answer" : "See the question and answer"}</summary>
          <ReviewQuestion q={q} />
        </details>
      )}
      {guest && it.done && !it.correct && (
        <p className="p-ans__meta">
          <Link className="p-ans__lock" to={`/login?why=answers&then=${encodeURIComponent(here)}`}>
            <Icon name="lock" />Log in to see the answer
          </Link>
        </p>
      )}
    </li>
  );
}

// The question again, with your answer and the right one.
function ReviewQuestion({ q }) {
  const r = q.response;
  const prompt = q.prompt;
  return (
    <div className="p-dq">
      {prompt.figure && <Figure fig={prompt.figure} rough={false} />}
      {prompt.lead && <p className="p-qlead">{prompt.lead}</p>}
      <p className="p-dq__text">{prompt.text}{q.format === "tita-number" && !prompt.sentence ? " =" : ""}</p>
      {(q.format === "multi" || q.format === "buckets" || q.format === "tap") && (
        <ol className="p-dq__parts">
          {(prompt.questions?.map((x) => x.text) || prompt.statements || prompt.sentences).map((t, k) => (
            <li key={k}>{t}</li>
          ))}
        </ol>
      )}
      {q.format === "mcq" && (
        <ol className="p-dq__opts">
          {prompt.options.map((o, i) => (
            <li key={i} className={cx(i === q.answer.index && "is-right", r && r.index === i && i !== q.answer.index && "is-wrong")}>
              <span className="p-opt__k">{i + 1}</span>
              {o}
              {i === q.answer.index && <span className="sr-only"> (the answer)</span>}
              {r && r.index === i && <span className="p-dq__you">{i === q.answer.index ? "your answer, right" : "your answer"}</span>}
            </li>
          ))}
        </ol>
      )}
      {q.format !== "mcq" && (
        <p className="p-dq__line">
          {r && <>You: <b>{answerAsText(q.format, prompt, r)}</b>. </>}
          Answer: <b>{q.answerText}</b>
        </p>
      )}
      {q.explanation && <p><Working parts={q.explanation} /></p>}
      {prompt.src && (
        <p className="p-qsrc__link">
          <a className="p-minibtn" href={prompt.src.url} target="_blank" rel="noopener noreferrer">See the original in the solved paper on Cracku</a>
        </p>
      )}
    </div>
  );
}

// ── Shells ───────────────────────────────────────────────────────
function Sheet({ section, title, busy, children }) {
  return (
    <section className={PAPER[section]} style={{ minHeight: "calc(100vh - 68px)" }}>
      <PageMeta title={`${title} · Graspr`} description="The Daily Three on Graspr." />
      <div className="p-drillbar">
        <BackButton to="/" lead="Back to the">home page</BackButton>
      </div>
      <div className="p-drill p-drill--solo">
        <div className="p-qsheet" aria-busy={busy || undefined}>
          {busy ? <p className="p-qtext p-qtext--wait">Getting today's set ready…</p> : children}
        </div>
      </div>
    </section>
  );
}

function LoadFail() {
  return (
    <div role="alert">
      <p className="p-qtext">Today's set didn't load.</p>
      <Button onClick={() => refreshHabit()}>Try again</Button>
    </div>
  );
}
