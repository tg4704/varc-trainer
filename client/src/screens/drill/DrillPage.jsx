// /drill/:skillId : a round of questions on the section's paper
// (MVP_PLAN.md §3.4, §3.18 "Drill rep").
//
// The server hands out one question at a time with a signed rep token and
// checks every answer (§3.5). The next question is fetched while you answer
// this one, so the only wait is the tick or cross. A round is 5 questions, or
// 10 for rapid-fire skills. Guests see right or wrong only (D5) and get 4
// questions per skill, or one round of 10 for rapid fire (D6); then the
// result screen offers the login wall.
//
// Formats: mcq (with option pictures for seat diagrams), tita-number (typed
// numbers), yes-no, from M6 the DILR set's multi and buckets, and from M7 Set
// selection's pick 2 of 4 and its 90-second peek at a set (sets.jsx).
// A question can carry a figure (figures.jsx): a DILR set, a table, a chart
// or a Venn diagram. The question parts (QHead, Mcq, Tita, YesNo, RoughPad)
// are exported for the Daily Three, which asks its questions the same way.
import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import { Navigate, useNavigate, useParams, useSearchParams } from "react-router-dom";
import PageMeta from "../../components/PageMeta.jsx";
import { BackButton, Button, Stamp, fmtClock, cx } from "../../paper/ui.jsx";
import { Tick, Cross } from "../../paper/marks.jsx";
import * as api from "../../api.js";
import { track } from "../../analytics.js";
import { ReportProblem, countRound } from "../feedback/Feedback.jsx";
import { Figure, OptionPic } from "./figures.jsx";
import { Multi, Buckets, Pick, Peek, Tap, Sequence } from "./sets.jsx";
import { SECTION_LABEL as LABEL, forgetSkills, fmtPar, saveRound, sectionOf, useSkill, useViewer } from "../data.js";

const PAPER = { qa: "p-graph", dilr: "p-manila", varc: "p-page" };

// Explanation parts: strings, and { hl } for the line of working.
export function Working({ parts }) {
  if (!parts) return null;
  return parts.map((p, i) => (typeof p === "string" ? <span key={i}>{p}</span> : <span key={i} className="p-hlx">{p.hl}</span>));
}

export default function DrillPage() {
  const { skillId } = useParams();
  const section = sectionOf(skillId);
  const { data, error } = useSkill(skillId);
  const viewer = useViewer();
  const name = data?.skill?.name;

  let body;
  if (error?.status === 404) body = <NotFound section={section} />;
  else if (error) body = <LoadError section={section} />;
  else if (!data || viewer.loading) body = <div className="p-drillbar" aria-busy="true" />;
  else if (!data.stats.playable) body = <NotWritten name={name} section={section} />;
  else if (data.guest && data.guest.left <= 0)
    body = (
      <Navigate
        replace
        to={`/login?why=limit&then=${encodeURIComponent(`/drill/${skillId}`)}`}
        state={{ peek: { name, par: data.stats.par } }}
      />
    );
  else body = <Round key={`${data.skill.id}:${viewer.kind}`} info={data} section={section} guest={viewer.kind === "guest"} />;

  return (
    <section className={PAPER[section]} aria-labelledby="drill-name" style={{ minHeight: "calc(100vh - 68px)" }}>
      <PageMeta title={`${name || "Drill"} · Graspr`} description="A Graspr drill." />
      {body}
    </section>
  );
}

function Round({ info, section, guest }) {
  const navigate = useNavigate();
  const skill = info.skill;
  const size = guest && info.guest ? Math.min(info.drillSize, info.guest.left) : info.drillSize;

  const [q, setQ] = useState(null); // the question on screen
  const [idx, setIdx] = useState(0);
  const [phase, setPhase] = useState("loading"); // loading | answering | checking | checked
  const [res, setRes] = useState(null); // the server's verdict on q
  const [picked, setPicked] = useState(null); // mcq index
  const [typed, setTyped] = useState(""); // tita-number
  const [said, setSaid] = useState(null); // yes-no
  const [err, setErr] = useState(null);
  const [elapsed, setElapsed] = useState(0);
  // ?level=2 replays a level you've already passed (the skill page links
  // each one). It can't go past what you've unlocked: the server caps it too.
  const [params] = useSearchParams();
  const asked0 = Number(params.get("level")) || null;
  const picked0 = skill.kind === "levelled" && asked0 && asked0 >= 1 && asked0 < (info.stats.unlocked || 1) ? asked0 : null;
  const [level, setLevel] = useState(picked0 || info.stats.unlocked);
  const [levelUp, setLevelUp] = useState(null);
  const [hidden, setHidden] = useState(null); // token of the question whose set has been read and hidden
  const levelUpRef = useRef(null);
  const keptRef = useRef(null); // a Keep sharp check passed this round
  const sharpRef = useRef(false); // the Sharp mark earned this round
  const started = useRef(false);

  const shownAt = useRef(0);
  const ahead = useRef(null); // promise of the prefetched next question
  const asked = useRef({ keys: [], items: [] }); // so the round doesn't repeat itself
  const answers = useRef([]);
  const padRef = useRef(null);
  const inputRef = useRef(null);
  const nextRef = useRef(null);
  const rapid = q?.rapid ?? info.rapid;
  const last = idx + 1 >= size;
  const peeking = !!q?.prompt.peek && hidden !== q.token && phase === "answering";

  const fetchOne = useCallback(async () => {
    const r = await api.drillNext(skill.id, { avoid: asked.current.keys.slice(-20), exclude: asked.current.items, ...(picked0 ? { level: picked0 } : {}) });
    if (r.key) asked.current.keys.push(r.key);
    if (r.itemId) asked.current.items.push(r.itemId);
    return r;
  }, [skill.id, picked0]);

  const show = useCallback((next) => {
    if (next.locked) {
      navigate(`/login?why=locked&skill=${encodeURIComponent(skill.id)}&then=${encodeURIComponent(`/practice/${skill.id}`)}`, { replace: true });
      return;
    }
    if (next.gated) {
      finish(true);
      return;
    }
    setQ(next);
    setRes(null);
    setPicked(null);
    setTyped("");
    setSaid(null);
    setErr(null);
    setPhase("answering");
    shownAt.current = performance.now();
    padRef.current?.clear();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const load = useCallback(async (useAhead) => {
    setPhase("loading");
    setErr(null);
    try {
      const next = await (useAhead && ahead.current ? ahead.current : fetchOne());
      ahead.current = null;
      show(next);
    } catch (e) {
      ahead.current = null;
      setErr(e.message || "The question didn't load.");
      setPhase("error");
    }
  }, [fetchOne, show]);

  // the first question (once, even when StrictMode runs effects twice)
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    load(false);
  }, [load]);

  // fetch the next one while this one is being answered
  useEffect(() => {
    if (phase === "answering" && !last && !ahead.current) {
      const p = fetchOne();
      p.catch(() => {}); // a failed prefetch is retried when it's needed
      ahead.current = p;
    }
  }, [phase, last, fetchOne]);

  // the par line: seconds on this question, frozen once answered
  useEffect(() => {
    if (phase !== "answering") return;
    const t = setInterval(() => setElapsed((performance.now() - shownAt.current) / 1000), rapid ? 100 : 500);
    setElapsed(0);
    return () => clearInterval(t);
  }, [phase, q, rapid]);

  function finish(gated = false) {
    forgetSkills();
    countRound();
    track("drill_completed", {
      skill: skill.id,
      right: answers.current.filter((a) => a.correct).length,
      total: answers.current.length,
      guest,
    });
    saveRound({
      skillId: skill.id,
      name: skill.name,
      section,
      at: Date.now(),
      guest,
      gated,
      levelUp: levelUpRef.current,
      practiceLevel: picked0,
      kept: keptRef.current,
      sharp: sharpRef.current,
      answers: answers.current,
    });
    navigate(`/drill/${skill.id}/result`);
  }

  async function submit(response) {
    if (phase !== "answering" || !q) return;
    const timeMs = Math.round(performance.now() - shownAt.current);
    setElapsed(timeMs / 1000);
    setPhase("checking");
    try {
      const r = await api.drillAnswer({ token: q.token, response, timeMs });
      setRes(r);
      setPhase("checked");
      answers.current.push({
        repId: r.repId,
        prompt: q.prompt,
        format: q.format,
        response,
        correct: r.correct,
        timeMs: r.timeMs,
        par: q.par,
        points: r.points,
        parts: r.parts,
        answerText: r.answerText,
        explanation: r.explanation,
      });
      if (guest) track("guest_rep", { skill: skill.id, context: "practice" });
      if (r.kept) keptRef.current = r.kept;
      if (r.sharp) sharpRef.current = true;
      if (r.levelUp) {
        track("level_up", { skill: skill.id, to: r.levelUp.to });
        setLevel(r.levelUp.to);
        setLevelUp(r.levelUp);
        levelUpRef.current = r.levelUp;
        ahead.current = null; // it was made at the old level
      }
      // rapid fire keeps moving: straight on after a right answer, and after
      // a wrong one for guests (who aren't shown the answer anyway)
      if (rapid && (r.correct || guest)) setTimeout(() => advanceRef.current(), r.correct ? 450 : 900);
    } catch (e) {
      if (e.body?.gated) return finish(true);
      if (e.body?.expired) return load(false);
      setErr(e.message || "That didn't go through. Try again.");
      setPhase("answering");
    }
  }

  function advance() {
    if (last) return finish(false);
    setIdx((i) => i + 1);
    load(true);
  }
  const advanceRef = useRef(advance);
  advanceRef.current = advance;

  // keyboard: 1-4 pick, Y/N answer, Enter checks and then moves on
  useEffect(() => {
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || !q) return;
      const typing = e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA";
      if (phase === "answering" && q.format === "mcq" && !typing && !peeking) {
        const n = Number(e.key);
        if (n >= 1 && n <= q.prompt.options.length) { setPicked(n - 1); e.preventDefault(); return; }
        if (e.key === "Enter" && picked !== null && e.target.tagName !== "BUTTON") { submit({ index: picked }); e.preventDefault(); }
      }
      if (phase === "answering" && q.format === "yes-no" && !typing) {
        const k = e.key.toLowerCase();
        if (k === "y" || k === "1") { setSaid(true); submit({ yes: true }); }
        if (k === "n" || k === "2") { setSaid(false); submit({ yes: false }); }
      }
      if (phase === "checked" && e.key === "Enter" && !typing && e.target.tagName !== "BUTTON" && e.target.tagName !== "A") {
        e.preventDefault();
        advance();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  // focus: the typing box for a new TITA question, the next button after
  useEffect(() => {
    if (phase === "answering" && q?.format === "tita-number") inputRef.current?.focus({ preventScroll: true });
    if (phase === "checked") nextRef.current?.focus({ preventScroll: true });
  }, [phase, q]);

  const par = q?.par ?? info.stats.par;
  const ok = res?.correct;
  const checked = phase === "checked";

  return (
    <>
      <div className="p-drillbar">
        <BackButton to={`/${section}`} icon="x">Exit</BackButton>
        <span className="p-drillbar__name" id="drill-name">{skill.name}</span>
        {skill.kind === "levelled" && <span className="p-drillbar__lv">Level {level}{picked0 ? " (practice)" : ""}</span>}
        {levelUp && <Stamp tone="green" fresh className="p-drillbar__stamp">Level {levelUp.to}</Stamp>}
        <span className="p-drillbar__n"><span className="p-hide-sm">Question </span>{idx + 1} of {size}</span>
      </div>
      <div className="p-parline" aria-label={`${fmtClock(elapsed)} on this question. Par is ${fmtPar(par)}.`}>
        <span aria-hidden="true">{rapid ? `${elapsed.toFixed(1)}s` : fmtClock(elapsed)}</span>
        <div className="p-parline__track" aria-hidden="true">
          <div className="p-parline__fill" style={{ width: `${Math.min(100, (elapsed / par) * 75)}%` }} />
          <div className="p-parline__par" />
        </div>
        <span aria-hidden="true">par {fmtPar(par)}</span>
      </div>

      <div className={cx("p-drill", rapid && "p-drill--solo")}>
        <div className="p-qsheet">
          {phase === "error" ? (
            <div role="alert">
              <p className="p-qtext">The question didn't load.</p>
              <p className="p-qhint" style={{ marginBottom: 20 }}>{err}</p>
              <Button onClick={() => load(false)}>Try again</Button>
            </div>
          ) : !q ? (
            <p className="p-qtext p-qtext--wait" aria-busy="true">Getting a question ready…</p>
          ) : (
            <>
              {peeking ? (
                <Peek key={`p${q.token}`} q={q} onDone={() => setHidden(q.token)} />
              ) : q.prompt.peek ? (
                <p className="p-hidden-note">The set is hidden now. Rate it from what you remember.</p>
              ) : (
                <QHead key={`h${q.token}`} prompt={q.prompt} />
              )}
              {!peeking && <>
              {q.format === "mcq" && <Mcq q={q} picked={picked} setPicked={setPicked} res={res} phase={phase} guest={guest} />}
              {q.format === "pick" && <Pick key={`a${q.token}`} q={q} res={res} phase={phase} guest={guest} onSubmit={submit} />}
              {q.format === "multi" && <Multi key={`a${q.token}`} q={q} res={res} phase={phase} guest={guest} onSubmit={submit} />}
              {q.format === "buckets" && <Buckets key={`a${q.token}`} q={q} res={res} phase={phase} guest={guest} onSubmit={submit} />}
              {q.format === "tap" && <Tap key={`a${q.token}`} q={q} res={res} phase={phase} guest={guest} onSubmit={submit} />}
              {q.format === "sequence" && <Sequence key={`a${q.token}`} q={q} res={res} phase={phase} onSubmit={submit} />}
              {q.format === "tita-number" && (
                <Tita q={q} typed={typed} setTyped={setTyped} res={res} phase={phase} inputRef={inputRef} onSubmit={() => submit({ value: typed })} />
              )}
              {q.format === "yes-no" && (
                <YesNo q={q} said={said} res={res} phase={phase} onSay={(v) => { setSaid(v); submit({ yes: v }); }} />
              )}

              {err && phase === "answering" && <p className="p-err" role="alert">{err}</p>}

              {!checked ? (
                q.format === "mcq" && (
                  <div className="p-qactions">
                    <Button disabled={picked === null || phase !== "answering"} onClick={() => submit({ index: picked })}>
                      {phase === "checking" ? "Checking…" : "Check"}
                    </Button>
                    <span className="p-qhint">Press 1 to {q.prompt.options.length} to pick and Enter to check.</span>
                  </div>
                )
              ) : (
                <div className={cx("p-feedback", rapid && "p-feedback--rapid")} role="status">
                  <p className={cx("p-feedback__v", ok ? "ok" : "bad")}>{ok ? "Right." : "Not quite."}</p>
                  {!guest && res?.explanation && (!rapid || !ok) && (
                    <p>
                      {q.format === "tita-number" && !ok && <>The answer is <b>{res.answerText}</b>. </>}
                      <Working parts={res.explanation} />
                    </p>
                  )}
                  {!guest && q.prompt.src && (
                    <p className="p-qsrc__link">
                      <a className="p-minibtn" href={q.prompt.src.url} target="_blank" rel="noopener noreferrer">
                        See the original in the solved paper on Cracku
                      </a>
                    </p>
                  )}
                  {guest && !ok && <p>Log in after this round to see the answer and how to get it.</p>}
                  {q.prompt.peek && (
                    <details className="p-setagain">
                      <summary>See the set again</summary>
                      <Figure fig={q.prompt.figure} rough={false} />
                    </details>
                  )}
                  {!(rapid && (ok || guest)) && (
                    <p style={{ marginTop: 20 }}>
                      <Button ref={nextRef} onClick={advance}>{last ? "See how you did" : "Next question"}</Button>
                    </p>
                  )}
                  {!rapid && <ReportProblem key={res?.repId} repId={res?.repId} />}
                </div>
              )}
              </>}
            </>
          )}
        </div>

        {!rapid && <RoughPad ref={padRef} />}
      </div>
    </>
  );
}

// Above the question: what to do with it (Spot the trick asks you to name
// the trick, not solve it), for a past CAT question where it's from, and the
// figure it's about (a DILR set's clues, a chart). Key it by the question's
// token so the figure's rough work starts blank.
export function QHead({ prompt }) {
  if (!prompt.lead && !prompt.src && !prompt.figure) return null;
  // sets to choose between are long, so say what to do with them first
  const leadFirst = prompt.figure?.kind === "dset";
  return (
    <>
      {leadFirst && prompt.lead && <p className="p-qlead">{prompt.lead}</p>}
      {prompt.figure && <Figure fig={prompt.figure} />}
      {!leadFirst && prompt.lead && <p className="p-qlead">{prompt.lead}</p>}
      {prompt.src && <p className="p-qsrc">From {prompt.src.ref}, reworded.</p>}
    </>
  );
}

export function Mcq({ q, picked, setPicked, res, phase, guest }) {
  const checked = phase === "checked";
  const ok = res?.correct;
  const pics = q.prompt.optionFigs;
  return (
    <>
      <p className={cx("p-qtext", (q.prompt.figure || q.prompt.lead) && "p-qtext--sm")}>{q.prompt.text}</p>
      <div className={cx("p-opts", pics && "p-opts--pics")} role="group" aria-label="Options">
        {q.prompt.options.map((text, i) => {
          // the right option is only shown to users (D5); a guest who picks
          // wrong sees the cross and nothing else
          const isAnswer = checked && !guest && res?.answer?.index === i;
          const showRight = checked && ((ok && i === picked) || isAnswer);
          const wrong = checked && i === picked && !ok;
          return (
            <button
              key={`${q.token.slice(-8)}-${i}`}
              className={cx("p-opt", showRight && "is-right", wrong && "is-wrong", checked && !showRight && !wrong && "is-dim")}
              type="button"
              aria-pressed={!checked && picked === i}
              disabled={phase !== "answering"}
              onClick={() => setPicked(i)}
            >
              <span className="p-opt__k">{i + 1}</span>
              {pics ? (
                <span className="p-opt__pic">
                  <OptionPic fig={pics[i]} />
                  <span className="p-opt__cap">{text}</span>
                </span>
              ) : (
                text
              )}
              {showRight && <span className="p-opt__mark"><Tick fresh label={i === picked ? "Your answer, right" : "The right answer"} /></span>}
              {wrong && <span className="p-opt__mark"><Cross fresh label="Your answer, wrong" /></span>}
            </button>
          );
        })}
      </div>
    </>
  );
}

// Long expressions ("log₁₀ 40 + log₁₀ 25") get a smaller size, and room
// between lines in case they wrap on a phone.
const isLong = (text) => [...text].length > 12;

// A typed number, CAT's TITA. Enter submits.
export function Tita({ q, typed, setTyped, res, phase, inputRef, onSubmit, label }) {
  const checked = phase === "checked";
  return (
    <form
      className="p-rapid"
      onSubmit={(e) => {
        e.preventDefault();
        if (typed.trim()) onSubmit();
      }}
    >
      {q.prompt.sentence ? (
        <p className="p-qtext">{q.prompt.text}</p>
      ) : (
        <p className={cx("p-rapid__q", isLong(q.prompt.text) && "p-rapid__q--long")} aria-label={`What is ${q.prompt.text}?`}>
          {q.prompt.text}{"\u00a0"}<span aria-hidden="true">=</span>
        </p>
      )}
      <div className="p-rapid__row">
        <div className={cx("p-rapid__a", checked && (res.correct ? "is-ok" : "is-no"))}>
          <input
            ref={inputRef}
            className="p-rapid__in"
            inputMode="decimal"
            autoComplete="off"
            enterKeyHint="go"
            aria-label={q.prompt.suffix ? `Your answer, in ${q.prompt.suffix}` : "Your answer"}
            value={typed}
            readOnly={phase !== "answering"}
            onChange={(e) => setTyped(e.target.value.replace(/[^0-9.,\- ]/g, "").slice(0, 12))}
          />
          {checked && <span className="p-rapid__mark">{res.correct ? <Tick fresh label="Right" /> : <Cross fresh label="Wrong" />}</span>}
        </div>
        {q.prompt.suffix && <span className="p-rapid__suffix" aria-hidden="true">{q.prompt.suffix}</span>}
      </div>
      {!checked && (
        <div className="p-qactions">
          <Button type="submit" disabled={!typed.trim() || phase !== "answering"}>{phase === "checking" ? (label ? "Saving…" : "Checking…") : label || "Check"}</Button>
          {/* phone number pads have no minus key, and some answers are negative */}
          {!q.rapid && (
            <Button
              variant="line"
              size="sm"
              className="p-signbtn"
              aria-label="Switch between plus and minus"
              disabled={phase !== "answering"}
              onClick={() => {
                setTyped((t) => (t.startsWith("-") ? t.slice(1) : `-${t}`));
                inputRef.current?.focus({ preventScroll: true });
              }}
            >
              +/−
            </Button>
          )}
          <span className="p-qhint">Type the number and press Enter.</span>
        </div>
      )}
    </form>
  );
}

// Rapid yes or no ("Prime" / "Not prime"). Y and N on a keyboard.
export function YesNo({ q, said, res, phase, onSay }) {
  const checked = phase === "checked";
  return (
    <div className="p-rapid">
      <p className={cx("p-rapid__q", isLong(q.prompt.text) && "p-rapid__q--long")}>{q.prompt.text}</p>
      <div className="p-yn" role="group" aria-label="Your answer">
        {[true, false].map((v) => {
          const mine = said === v;
          return (
            <button
              key={String(v)}
              type="button"
              className={cx("p-yn__b", mine && "is-mine", checked && mine && (res.correct ? "is-right" : "is-wrong"))}
              disabled={phase !== "answering"}
              onClick={() => onSay(v)}
            >
              <span className="p-opt__k">{v ? "Y" : "N"}</span>
              {v ? q.prompt.yes : q.prompt.no}
              {checked && mine && <span className="p-opt__mark">{res.correct ? <Tick fresh label="Right" /> : <Cross fresh label="Wrong" />}</span>}
            </button>
          );
        })}
      </div>
      {!checked && <p className="p-qhint" style={{ marginTop: 18 }}>Press Y or N.</p>}
    </div>
  );
}

// A scribble pad, like the rough sheet at the exam. Nothing on it is saved,
// and it clears when the next question comes up.
export const RoughPad = forwardRef(function RoughPad(_, ref) {
  const pad = useRef(null);
  const cv = useRef(null);
  const [blank, setBlank] = useState(true);

  const clear = useCallback(() => {
    const c = cv.current;
    c?.getContext("2d").clearRect(0, 0, c.width, c.height);
    setBlank(true);
  }, []);
  useImperativeHandle(ref, () => ({ clear }), [clear]);

  useEffect(() => {
    const c = cv.current;
    const ctx = c.getContext("2d");
    const size = () => {
      const r = pad.current.getBoundingClientRect();
      const d = window.devicePixelRatio || 1;
      if (!r.width) return;
      c.width = Math.round(r.width * d);
      c.height = Math.round(r.height * d);
      ctx.setTransform(d, 0, 0, d, 0, 0);
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(pad.current);
    let drawing = false;
    let last = null;
    const pt = (e) => {
      const r = c.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const down = (e) => { drawing = true; last = pt(e); c.setPointerCapture(e.pointerId); setBlank(false); };
    const move = (e) => {
      if (!drawing) return;
      const p = pt(e);
      ctx.strokeStyle = "rgba(58, 62, 68, .88)";
      ctx.lineWidth = 1.8;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(last.x, last.y);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      last = p;
    };
    const up = () => { drawing = false; };
    c.addEventListener("pointerdown", down);
    c.addEventListener("pointermove", move);
    ["pointerup", "pointercancel", "pointerleave"].forEach((ev) => c.addEventListener(ev, up));
    return () => {
      ro.disconnect();
      c.removeEventListener("pointerdown", down);
      c.removeEventListener("pointermove", move);
      ["pointerup", "pointercancel", "pointerleave"].forEach((ev) => c.removeEventListener(ev, up));
    };
  }, []);

  return (
    <aside className="p-rough" aria-labelledby="rough-t">
      <div className="p-rough__head">
        <h2 className="p-rough__t" id="rough-t">Rough work</h2>
        <button className="p-rough__clear" type="button" onClick={clear}>Clear</button>
      </div>
      <div className="p-rough__pad p-graph" ref={pad}>
        <canvas ref={cv} aria-label="Scribble pad for working" role="img" />
        {blank && <p className="p-rough__hint p-pencil">Scribble here with your finger or mouse.</p>}
      </div>
      <p className="p-rough__note">It works like the rough sheet at the exam, and nothing here is saved.</p>
    </aside>
  );
});

// A skill whose questions aren't written yet.
function NotWritten({ name, section }) {
  return (
    <>
      <div className="p-drillbar">
        <BackButton to={`/${section}`} lead="Back to">{LABEL[section]}</BackButton>
        <span className="p-drillbar__name" id="drill-name">{name || "This skill"}</span>
      </div>
      <div className="p-drill p-drill--solo">
        <div className="p-qsheet">
          <p className="p-qtext">The questions for this skill aren't written yet.</p>
          <p style={{ margin: "0 0 24px", fontSize: 17, lineHeight: 1.55, color: "var(--ink-2)" }}>
            The Mental Gym skills on the QA page are open now. The rest arrive skill by skill.
          </p>
          <Button to="/qa">See the QA skills</Button>
        </div>
      </div>
    </>
  );
}

function NotFound({ section }) {
  return (
    <>
      <div className="p-drillbar">
        <BackButton to={`/${section}`} lead="Back to">{LABEL[section]}</BackButton>
      </div>
      <div className="p-drill p-drill--solo">
        <div className="p-qsheet">
          <p className="p-qtext" id="drill-name">There's no skill at this address.</p>
          <Button to={`/${section}`}>See the {LABEL[section]} skills</Button>
        </div>
      </div>
    </>
  );
}

function LoadError({ section }) {
  return (
    <>
      <div className="p-drillbar">
        <BackButton to={`/${section}`} lead="Back to">{LABEL[section]}</BackButton>
      </div>
      <div className="p-drill p-drill--solo">
        <div className="p-qsheet" role="alert">
          <p className="p-qtext" id="drill-name">This skill didn't load.</p>
          <Button onClick={() => window.location.reload()}>Reload the page</Button>
        </div>
      </div>
    </>
  );
}
