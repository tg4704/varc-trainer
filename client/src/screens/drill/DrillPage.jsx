// The drill runner (MVP_PLAN.md §3.4): a question at a time with the par
// line, then a result screen; guests get 4 questions per skill and then the
// login wall. M1 runs on the sample drill in demoDrill.js; M2 replaces it
// with server-issued, server-checked reps.
//
// Preview states without clicking through: ?step=result, ?step=wall,
// ?step=wall&reason=solutions (add ?as=guest / ?as=user to switch viewer).
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { X } from "lucide-react";
import PageMeta from "../../components/PageMeta.jsx";
import { Sheet, Button, Option, ParLine, fmtSec, cx } from "../../paper/ui.jsx";
import { PenCircle, MarginMark, Tick, Cross } from "../../paper/marks.jsx";
import SignInPanel from "../auth/SignInPanel.jsx";
import { useViewer } from "../demo.js";
import { DEMO_SKILL, GUEST_REPS, SAMPLE_LOG } from "./demoDrill.js";

export default function DrillPage() {
  const [params] = useSearchParams();
  const viewer = useViewer();
  const isGuest = viewer.kind === "guest";
  const skill = DEMO_SKILL;
  const total = isGuest ? GUEST_REPS : skill.drillSize;

  const initialStep = params.get("step");
  const [step, setStep] = useState(initialStep === "result" || initialStep === "wall" ? initialStep : "rep");
  const [wallReason, setWallReason] = useState(params.get("reason") === "solutions" ? "solutions" : "limit");
  const [log, setLog] = useState(() => (initialStep === "result" || initialStep === "wall" ? SAMPLE_LOG.slice(0, total) : []));

  const finishRep = useCallback((entry) => setLog((l) => [...l, entry]), []);
  const openWall = useCallback((reason) => { setWallReason(reason); setStep("wall"); }, []);

  return (
    <div className="min-h-screen">
      <PageMeta title={`${skill.name} · Graspr`} />
      <DrillTopBar skill={skill} progress={step === "rep" ? `${Math.min(log.length + 1, total)} of ${total}` : null} />
      {step === "rep" && (
        <RepView
          key={log.length}
          skill={skill}
          rep={skill.reps[log.length]}
          isLast={log.length + 1 === total}
          isGuest={isGuest}
          onDone={(entry, last) => { finishRep(entry); if (last) setStep("result"); }}
          onWall={openWall}
        />
      )}
      {step === "result" && (
        <ResultView
          skill={skill}
          log={log}
          isGuest={isGuest}
          onWall={openWall}
          onRestart={() => { setLog([]); setStep("rep"); }}
        />
      )}
      {step === "wall" && (
        <LoginWall
          skill={skill}
          reason={wallReason}
          pointsEarned={countRight(skill, log)}
          onSignedIn={() => setStep(log.length ? "result" : "rep")}
        />
      )}
    </div>
  );
}

function countRight(skill, log) {
  return log.filter((e, i) => e.picked === skill.reps[i].answer).length;
}

function DrillTopBar({ skill, progress }) {
  return (
    <header className="sticky top-0 z-30 border-b border-rule bg-paper">
      <div className="mx-auto grid h-14 max-w-[760px] grid-cols-[auto_1fr_auto] items-center gap-4 px-4 sm:px-6">
        <Link to="/practice" className="flex items-center gap-1.5 text-[14px] text-ink-soft no-underline hover:text-ink">
          <X size={18} strokeWidth={1.7} aria-hidden="true" /> Exit
        </Link>
        <p className="truncate text-center text-[14px] font-medium text-ink">{skill.name}</p>
        <span className="min-w-[44px] text-right font-mono text-[13px] text-ink-soft">{progress}</span>
      </div>
    </header>
  );
}

// ── One question ────────────────────────────────────────────────────────────
function RepView({ skill, rep, isLast, isGuest, onDone, onWall }) {
  const [selected, setSelected] = useState(null);
  const [checked, setChecked] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const startRef = useRef(Date.now());

  useEffect(() => {
    if (checked) return undefined;
    const t = setInterval(() => setElapsed(Date.now() - startRef.current), 250);
    return () => clearInterval(t);
  }, [checked]);

  const isRight = selected === rep.answer;

  const check = useCallback(() => {
    if (selected === null || checked) return;
    setElapsed(Date.now() - startRef.current);
    setChecked(true);
  }, [selected, checked]);

  const next = useCallback(() => onDone({ picked: selected, ms: elapsed }, isLast), [onDone, selected, elapsed, isLast]);

  // Keys: 1–4 pick, Enter checks, then Enter again moves on.
  useEffect(() => {
    function onKey(e) {
      if (e.target.closest?.("input, textarea, select, [contenteditable]")) return;
      if (!checked && /^[1-4]$/.test(e.key)) {
        const i = Number(e.key) - 1;
        if (i < rep.options.length) setSelected(i);
      } else if (e.key === "Enter") {
        if (e.target.closest?.("button, a")) return; // let a focused control handle it
        e.preventDefault();
        checked ? next() : check();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [checked, check, next, rep.options.length]);

  function optionState(i) {
    if (!checked) return selected === i ? "selected" : "idle";
    if (i === selected) return isRight ? "right" : "wrong";
    if (i === rep.answer && !isGuest) return "answer"; // D5: guests aren't shown the answer
    return "dim";
  }

  return (
    <div className="mx-auto max-w-[680px] px-3 pb-24 pt-5 sm:px-6 sm:pt-8">
      <div className="mb-4 px-1">
        <ParLine elapsedMs={elapsed} parSec={skill.parSec} frozen={checked} />
      </div>
      <Sheet margin ruled className="pr-4 sm:pr-8" style={{ backgroundPosition: "0 1px" }}>
        <p className="pt-8 font-reading text-[19px] leading-[32px] text-ink sm:text-[20px]">{rep.prompt}</p>
        {/* runs to the sheet's right edge, past its padding */}
        <div className="-mr-4 mt-8 sm:-mr-8" role="group" aria-label="Options">
          {rep.options.map((text, i) => (
            <Option
              key={i}
              index={i}
              state={optionState(i)}
              fresh={checked}
              disabled={checked}
              onSelect={() => setSelected(i)}
            >
              {text}
            </Option>
          ))}
        </div>

        {checked && (
          <div className="pt-8" aria-live="polite">
            <p className="font-display text-[22px] italic leading-[32px]">
              <span className={isRight ? "text-pen-green" : "text-pen-red"}>{isRight ? "Right." : "Not quite."}</span>{" "}
              <span className="font-sans text-[15px] not-italic text-ink-soft">
                {fmtSec(elapsed / 1000)}
                {!isRight && !isGuest && `. The answer is ${rep.answer + 1}.`}
              </span>
            </p>
            {!isGuest && <Explanation text={rep.explain} />}
            {isGuest && !isRight && (
              <p className="text-[15px] leading-[32px] text-ink-soft">
                Log in to see the right answer and how to get it.{" "}
                <Button variant="quiet" className="py-0 text-[15px]" onClick={() => onWall("solutions")}>Log in</Button>
              </p>
            )}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pb-8 pt-8">
          {!checked ? (
            <Button size="lg" onClick={check} disabled={selected === null}>Check</Button>
          ) : (
            <Button size="lg" onClick={next} autoFocus>{isLast ? "See how you did" : "Next question"}</Button>
          )}
          <span className="hidden text-[13px] text-ink-soft sm:inline">
            {checked ? "Enter for the next question" : "Keys 1 to 4 pick an answer, Enter checks it"}
          </span>
        </div>
      </Sheet>
    </div>
  );
}

// ==key result== is marked with the highlighter
function Explanation({ text }) {
  const parts = text.split(/==(.+?)==/g);
  return (
    <p className="font-reading text-[17px] leading-[32px] text-ink">
      {parts.map((p, i) => (i % 2 ? <mark key={i} className="p-hl text-ink">{p}</mark> : <span key={i}>{p}</span>))}
    </p>
  );
}

// ── Result ─────────────────────────────────────────────────────────────────
function ResultView({ skill, log, isGuest, onWall, onRestart }) {
  const right = countRight(skill, log);
  const times = log.map((e) => e.ms / 1000).sort((a, b) => a - b);
  const mid = Math.floor(times.length / 2);
  const median = times.length % 2 ? times[mid] : (times[mid - 1] + times[mid]) / 2;
  const underPar = median <= skill.parSec;
  const lastTen = useMemo(() => {
    const marks = log.map((e, i) => (e.picked === skill.reps[i].answer ? "right" : "wrong"));
    return [...marks, ...Array(Math.max(0, skill.mastery.window - marks.length)).fill(null)].slice(0, skill.mastery.window);
  }, [log, skill]);

  return (
    <div className="mx-auto max-w-[680px] px-3 pb-24 pt-6 sm:px-6 sm:pt-10">
      <Sheet margin className="pr-4 pt-8 sm:pr-8">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 pt-1">
            <p className="text-[14px] text-ink-soft">{skill.where}</p>
            <h1 className="mt-0.5 font-display text-[28px] font-medium leading-tight sm:text-[32px]">{skill.name}</h1>
          </div>
          <Grade right={right} total={log.length} />
        </div>

        <div className="mt-6 space-y-2 text-[15.5px] leading-relaxed">
          <p>
            Median time <span className="font-mono">{fmtSec(median)}</span>
            {underPar ? `, under the ${fmtSec(skill.parSec)} par.` : `, over the ${fmtSec(skill.parSec)} par.`}
          </p>
          <p>
            <span className="font-mono">+{right}</span> point{right === 1 ? "" : "s"}
            {isGuest ? ", kept on this device until you log in." : "."}
          </p>
        </div>

        <div className="mt-6 border-t border-rule pt-6">
          <h2 className="font-display text-[19px] font-medium">Towards mastery</h2>
          <p className="mt-1 text-[14px] leading-snug text-ink-soft">
            Get {skill.mastery.need} of your last {skill.mastery.window} right, with a median under {fmtSec(skill.parSec)}.
          </p>
          <ol className="mt-3 flex gap-[3px] sm:gap-1" aria-label={`Last ${skill.mastery.window} answers`}>
            {lastTen.map((m, i) => (
              <li
                key={i}
                className={cx(
                  "grid h-[26px] w-[26px] shrink-0 place-items-center rounded-[2px] border sm:h-9 sm:w-9",
                  m ? "border-rule-strong bg-sheet" : "border-dashed border-rule"
                )}
              >
                {m === "right" && <Tick size={18} />}
                {m === "wrong" && <Cross size={16} />}
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-8 border-t border-rule pt-6">
          <h2 className="font-display text-[19px] font-medium">Your answers</h2>
          <ol className="mt-3">
            {log.map((e, i) => {
              const rep = skill.reps[i];
              const ok = e.picked === rep.answer;
              return (
                <li key={i} className="relative border-t border-rule py-4">
                  <MarginMark result={ok ? "right" : "wrong"} size={22} />
                  <p className="font-reading text-[16px] leading-snug text-ink">{rep.prompt}</p>
                  <p className="mt-1.5 flex flex-wrap gap-x-4 text-[14px] text-ink-soft">
                    <span>You: {rep.options[e.picked]}</span>
                    {!ok && !isGuest && <span className="text-pen-green">Answer: {rep.options[rep.answer]}</span>}
                    <span className="ml-auto font-mono">{fmtSec(e.ms / 1000)}</span>
                  </p>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-rule py-7">
          {isGuest ? (
            <>
              <Button size="lg" onClick={() => onWall("solutions")}>Log in to see the working</Button>
              <Button variant="quiet" onClick={() => onWall("limit")}>Keep practising</Button>
            </>
          ) : (
            <>
              <Button size="lg" onClick={onRestart}>{skill.drillSize} more</Button>
              <Button variant="quiet" to="/practice">Back to skills</Button>
            </>
          )}
        </div>
      </Sheet>

      <p className="mt-6 px-1 text-[15px] leading-relaxed text-ink-soft">
        Try next: <span className="font-medium text-ink">{skill.next.name}</span>. {skill.next.blurb}{" "}
        <Button variant="quiet" to="/practice" className="py-0">Open it</Button>
      </p>
    </div>
  );
}

// The grade, written at the top of the sheet in red pen and circled.
function Grade({ right, total }) {
  return (
    <div className="relative -mr-1 mt-1 grid h-[78px] w-[112px] shrink-0 -rotate-[4deg] place-items-center sm:h-[88px] sm:w-[128px]">
      <span className="p-hand text-[46px] sm:text-[54px]" aria-label={`${right} out of ${total} right`}>
        {right}/{total}
      </span>
      <PenCircle draw strokeWidth={2.6} className="pointer-events-none absolute inset-0 h-full w-full" />
    </div>
  );
}

// ── Login wall ─────────────────────────────────────────────────────────────
function LoginWall({ skill, reason, pointsEarned, onSignedIn }) {
  const heading =
    reason === "solutions"
      ? "Log in to see the working"
      : `You've used your ${GUEST_REPS} free questions on ${skill.name}`;
  const pitch =
    reason === "solutions"
      ? "Right answers and step-by-step working are for signed-in users. It's free."
      : "Log in to keep practising. It's free.";
  return (
    <div className="mx-auto max-w-[480px] px-3 pb-20 pt-6 sm:px-6 sm:pt-12">
      <Sheet className="px-6 py-8 sm:px-10 sm:py-10">
        <h1 className="font-display text-[27px] font-medium leading-[1.2] sm:text-[30px]">{heading}</h1>
        <p className="mt-3 text-[16px] leading-relaxed text-ink">
          {pitch}{" "}
          {pointsEarned > 0 && (
            <>The <span className="font-mono">{pointsEarned}</span> point{pointsEarned === 1 ? "" : "s"} you just earned come with you.</>
          )}
        </p>
        <div className="mt-7">
          <SignInPanel onSignedIn={onSignedIn} />
        </div>
      </Sheet>
      <p className="mt-6 px-1 text-[14px] leading-relaxed text-ink-soft">
        Not now? <Link to="/practice" className="text-pen underline underline-offset-2">Try a different skill</Link>.
        Every skill gives you {GUEST_REPS} free questions.
      </p>
    </div>
  );
}
