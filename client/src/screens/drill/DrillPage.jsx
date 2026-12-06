// /drill/:skillId : a round of questions on the section's paper, with a
// rough-work pad beside it (MVP_PLAN.md §3.18 "Drill rep").
// Guests see right or wrong only (D5) and get 4 reps per skill (D6); the
// result screen then offers the login wall.
//
// M1: runs the sample round in demo.js. M2 swaps in the real runner
// (POST /api/drill/:skillId/next, rep tokens, levels).
import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import PageMeta from "../../components/PageMeta.jsx";
import { BackButton, Button, fmtClock, cx } from "../../paper/ui.jsx";
import { Tick, Cross } from "../../paper/marks.jsx";
import { DRILLS, GUEST_REPS, SECTIONS, demo, findSkill, useViewer } from "../demo.js";

const PAPER = { qa: "p-graph", dilr: "p-manila", varc: "p-page" };

export default function DrillPage() {
  const { skillId } = useParams();
  const skill = findSkill(skillId);
  const drill = DRILLS[skillId];
  const section = skill?.section || "qa";
  return (
    <section className={PAPER[section]} aria-labelledby="drill-name" style={{ minHeight: "calc(100vh - 68px)" }}>
      <PageMeta title={`${skill?.name || "Drill"} · Graspr`} description="A Graspr drill." />
      {drill ? (
        <Round skillId={skillId} name={skill.name} section={section} drill={drill} />
      ) : (
        <NotWritten name={skill?.name} section={section} />
      )}
    </section>
  );
}

function Round({ skillId, name, section, drill }) {
  const navigate = useNavigate();
  const viewer = useViewer();
  const guest = viewer.kind === "guest";
  const total = drill.questions.length;
  const stopAt = guest ? Math.min(GUEST_REPS, total) : total;

  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState(null);
  const [checked, setChecked] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const startedAt = useRef(Date.now());
  const padRef = useRef(null);
  const q = drill.questions[idx];
  const ok = checked && picked === q.right;
  const last = idx + 1 >= stopAt;

  useEffect(() => { demo.startRun(skillId); }, [skillId]);

  // the par line: seconds on this question, frozen once you check
  useEffect(() => {
    if (checked) return;
    startedAt.current = Date.now();
    setElapsed(0);
    const t = setInterval(() => setElapsed((Date.now() - startedAt.current) / 1000), 500);
    return () => clearInterval(t);
  }, [idx, checked]);

  const check = useCallback(() => {
    if (picked === null || checked) return;
    const sec = (Date.now() - startedAt.current) / 1000;
    setElapsed(sec);
    setChecked(true);
    demo.answer({ i: idx, picked, ok: picked === q.right, sec });
  }, [picked, checked, idx, q]);

  const next = useCallback(() => {
    if (last) {
      navigate(`/drill/${skillId}/result`);
      return;
    }
    setIdx((i) => i + 1);
    setPicked(null);
    setChecked(false);
    padRef.current?.clear();
  }, [last, navigate, skillId]);

  // 1 to 4 picks, Enter checks, then Enter again moves on
  useEffect(() => {
    const onKey = (e) => {
      if (/INPUT|TEXTAREA/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return;
      const n = Number(e.key);
      if (!checked && n >= 1 && n <= q.options.length) {
        setPicked(n - 1);
        e.preventDefault();
      } else if (e.key === "Enter" && e.target.tagName !== "BUTTON" && e.target.tagName !== "A") {
        checked ? next() : check();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [checked, q, check, next]);

  // focus the next step so keyboard users land on it
  const nextRef = useRef(null);
  useEffect(() => { if (checked) nextRef.current?.focus({ preventScroll: true }); }, [checked]);

  return (
    <>
      <div className="p-drillbar">
        <BackButton to={`/${section}`} icon="x">Exit</BackButton>
        <span className="p-drillbar__name" id="drill-name">{name}</span>
        <span className="p-drillbar__n"><span className="p-hide-sm">Question </span>{idx + 1} of {total}</span>
      </div>
      <div className="p-parline" aria-label={`${fmtClock(elapsed)} on this question. Par is ${drill.par} seconds.`}>
        <span aria-hidden="true">{fmtClock(elapsed)}</span>
        <div className="p-parline__track" aria-hidden="true">
          <div className="p-parline__fill" style={{ width: `${Math.min(100, (elapsed / drill.par) * 75)}%` }} />
          <div className="p-parline__par" />
        </div>
        <span aria-hidden="true">par {drill.par}s</span>
      </div>

      <div className="p-drill">
        <div className="p-qsheet">
          <p className="p-qtext">{q.q}</p>
          <div className="p-opts" role="group" aria-label="Options">
            {q.options.map((text, i) => {
              // a guest who picks wrong isn't shown the right option (D5)
              const showRight = checked && i === q.right && (ok || !guest);
              const wrong = checked && i === picked && !ok;
              return (
                <button
                  key={`${idx}-${i}`}
                  className={cx("p-opt", showRight && "is-right", wrong && "is-wrong", checked && !showRight && !wrong && "is-dim")}
                  type="button"
                  aria-pressed={!checked && picked === i}
                  disabled={checked}
                  onClick={() => setPicked(i)}
                >
                  <span className="p-opt__k">{i + 1}</span>
                  {text}
                  {showRight && <span className="p-opt__mark"><Tick fresh label={i === picked ? "Your answer, right" : "The right answer"} /></span>}
                  {wrong && <span className="p-opt__mark"><Cross fresh label="Your answer, wrong" /></span>}
                </button>
              );
            })}
          </div>

          {!checked ? (
            <div className="p-qactions">
              <Button disabled={picked === null} onClick={check}>Check</Button>
              <span className="p-qhint">Press 1 to {q.options.length} to pick and Enter to check.</span>
            </div>
          ) : (
            <div className="p-feedback" role="status">
              <p className={cx("p-feedback__v", ok ? "ok" : "bad")}>{ok ? "Right." : "Not quite."}</p>
              {!guest && (
                <p>{q.work[0]}<span className="p-hlx">{q.work[1]}</span>{q.work[2]}</p>
              )}
              {guest && !ok && <p>Log in after this round to see the answer and how to get it.</p>}
              <p style={{ marginTop: 20 }}>
                <Button ref={nextRef} onClick={next}>{last ? "See how you did" : "Next question"}</Button>
              </p>
            </div>
          )}
        </div>

        <RoughPad ref={padRef} />
      </div>
    </>
  );
}

// A scribble pad, like the rough sheet at the exam. Nothing on it is saved,
// and it clears when the next question comes up.
const RoughPad = forwardRef(function RoughPad(_, ref) {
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

// Skills whose questions aren't written yet (everything but the sample).
function NotWritten({ name, section }) {
  const label = SECTIONS[section]?.label || "QA";
  return (
    <>
      <div className="p-drillbar">
        <BackButton to={`/${section}`} lead="Back to">{label}</BackButton>
        <span className="p-drillbar__name" id="drill-name">{name || "This skill"}</span>
      </div>
      <div className="p-drill" style={{ gridTemplateColumns: "minmax(0, 680px)" }}>
        <div className="p-qsheet">
          <p className="p-qtext">The questions for this skill aren't written yet.</p>
          <p style={{ margin: "0 0 24px", fontSize: 17, lineHeight: 1.55, color: "var(--ink-2)" }}>
            Percent multipliers has a full round you can try now. It's five questions with a 90-second par.
          </p>
          <Button to="/drill/percent-multipliers">Try Percent multipliers</Button>
        </div>
      </div>
    </>
  );
}
