// The two DILR answer formats (M6), used by drills and the Daily Three:
//
//   multi    a set's two questions, each with its own options; right only if
//            both are
//   buckets  statements to sort into Must be true, Could be true and Cannot
//            be true; right only if every one is in the right box
//
//   pick     choose a number of the options (Set selection's 2 of 4, M7);
//            right only if they're the right ones, in any order
//
// Peek shows a set for a fixed time before the question (Set selection's
// rate questions): the set then hides and the options appear.
//
// Each keeps its own picks and has its own Check button, so a parent only
// passes the question, the server's verdict and a submit function. Key them
// by the question's token so the picks start blank each time.
import { useEffect, useRef, useState } from "react";
import { Button, fmtClock, cx } from "../../paper/ui.jsx";
import { Tick, Cross } from "../../paper/marks.jsx";
import { Figure } from "./figures.jsx";

function Actions({ ready, phase, onCheck, hint }) {
  return (
    <div className="p-qactions">
      <Button disabled={!ready || phase !== "answering"} onClick={onCheck}>
        {phase === "checking" ? "Checking…" : "Check"}
      </Button>
      <span className="p-qhint">{hint}</span>
    </div>
  );
}

function PartMark({ ok }) {
  return <span className="p-part__mark">{ok ? <Tick fresh label="Right" /> : <Cross fresh label="Wrong" />}</span>;
}

export function Multi({ q, res, phase, guest, onSubmit, hint }) {
  const qs = q.prompt.questions;
  const [picks, setPicks] = useState(() => qs.map(() => null));
  const checked = phase === "checked";
  const ready = picks.every((p) => p !== null);
  return (
    <>
      <p className="p-qtext p-qtext--sm">{q.prompt.text}</p>
      {qs.map((sub, k) => {
        const partOk = res?.parts?.[k];
        return (
          <fieldset key={k} className={cx("p-part", checked && (partOk ? "is-ok" : "is-no"))}>
            <legend className="p-part__q">
              <span className="p-part__n">{k + 1}</span>
              {sub.text}
              {checked && res?.parts && <PartMark ok={partOk} />}
            </legend>
            <div className="p-picks" role="group" aria-label={`Options for question ${k + 1}`}>
              {sub.options.map((o, i) => {
                const mine = picks[k] === i;
                const isAnswer = checked && !guest && res?.answer?.indices?.[k] === i;
                return (
                  <button
                    key={i}
                    type="button"
                    className={cx("p-pick", (isAnswer || (checked && mine && partOk)) && "is-right", checked && mine && !partOk && "is-wrong", checked && !mine && !isAnswer && "is-dim")}
                    aria-pressed={mine}
                    disabled={phase !== "answering"}
                    onClick={() => setPicks((p) => p.map((x, j) => (j === k ? i : x)))}
                  >
                    {o}
                  </button>
                );
              })}
            </div>
          </fieldset>
        );
      })}
      {!checked && <Actions ready={ready} phase={phase} onCheck={() => onSubmit({ indices: picks })} hint={hint || "Answer both, then check."} />}
    </>
  );
}

export function Buckets({ q, res, phase, guest, onSubmit, hint }) {
  const { statements, buckets } = q.prompt;
  const [sorted, setSorted] = useState(() => statements.map(() => null));
  const checked = phase === "checked";
  const ready = sorted.every((b) => b !== null);
  return (
    <>
      <p className="p-qtext p-qtext--sm">{q.prompt.text}</p>
      <ol className="p-sort">
        {statements.map((s, k) => {
          const partOk = res?.parts?.[k];
          return (
            <li key={k} className={cx("p-sort__row", checked && (partOk ? "is-ok" : "is-no"))}>
              <p className="p-sort__s">
                <span className="p-part__n">{k + 1}</span>
                {s}
                {checked && res?.parts && <PartMark ok={partOk} />}
              </p>
              <div className="p-sort__opts" role="radiogroup" aria-label={`Statement ${k + 1}`}>
                {buckets.map((b, i) => {
                  const mine = sorted[k] === i;
                  const isAnswer = checked && !guest && res?.answer?.buckets?.[k] === i;
                  return (
                    <button
                      key={i}
                      type="button"
                      role="radio"
                      aria-checked={mine}
                      className={cx("p-pick p-pick--sm", (isAnswer || (checked && mine && partOk)) && "is-right", checked && mine && !partOk && "is-wrong", checked && !mine && !isAnswer && "is-dim")}
                      disabled={phase !== "answering"}
                      onClick={() => setSorted((p) => p.map((x, j) => (j === k ? i : x)))}
                    >
                      {b}
                    </button>
                  );
                })}
              </div>
            </li>
          );
        })}
      </ol>
      {!checked && <Actions ready={ready} phase={phase} onCheck={() => onSubmit({ buckets: sorted })} hint={hint || "Sort every statement, then check."} />}
    </>
  );
}

export function Pick({ q, res, phase, guest, onSubmit }) {
  const { options, pick } = q.prompt;
  const [mine, setMine] = useState(() => new Set());
  const checked = phase === "checked";
  const toggle = (i) =>
    setMine((m) => {
      const t = new Set(m);
      if (t.has(i)) t.delete(i);
      else if (t.size < pick) t.add(i);
      return t;
    });
  const want = res?.answer?.indices;
  return (
    <>
      <p className="p-qtext p-qtext--sm">{q.prompt.text}</p>
      <div className="p-opts" role="group" aria-label={`Pick ${pick}`}>
        {options.map((o, i) => {
          const chosen = mine.has(i);
          const isAnswer = checked && !guest && want?.includes(i);
          const right = checked && chosen && (want ? want.includes(i) : res?.correct);
          const wrong = checked && chosen && !right;
          return (
            <button
              key={i}
              type="button"
              className={cx("p-opt", (right || isAnswer) && "is-right", wrong && "is-wrong", checked && !chosen && !isAnswer && "is-dim")}
              aria-pressed={chosen}
              disabled={phase !== "answering"}
              onClick={() => toggle(i)}
            >
              <span className="p-opt__k">{i + 1}</span>
              <span>{o}</span>
            </button>
          );
        })}
      </div>
      {!checked && (
        <Actions
          ready={mine.size === pick}
          phase={phase}
          onCheck={() => onSubmit({ indices: [...mine] })}
          hint={mine.size === pick ? "Check when you're happy with them." : `Pick ${pick}. Tap again to unpick.`}
        />
      )}
    </>
  );
}

// The set on its own for `seconds`, with a bar running down. Ends early if
// you say you've read it.
export function Peek({ q, onDone }) {
  const seconds = q.prompt.peek;
  const [left, setLeft] = useState(seconds);
  const start = useRef(performance.now());
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    const t = setInterval(() => {
      const l = Math.max(0, seconds - (performance.now() - start.current) / 1000);
      setLeft(l);
      if (l <= 0) {
        clearInterval(t);
        done.current();
      }
    }, 250);
    return () => clearInterval(t);
  }, [seconds]);
  return (
    <>
      {q.prompt.lead && <p className="p-qlead">{q.prompt.lead}</p>}
      <div className="p-peekbar">
        <div className="p-peekbar__track" aria-hidden="true">
          <div className="p-peekbar__fill" style={{ width: `${(left / seconds) * 100}%` }} />
        </div>
        <span className="p-peekbar__left">Hides in {fmtClock(Math.ceil(left))}</span>
        <Button variant="line" size="sm" onClick={() => done.current()}>I've read it</Button>
      </div>
      <Figure fig={q.prompt.figure} rough={false} />
    </>
  );
}

// What someone put down, as they'd read it (result and review screens).
export function answerAsText(format, prompt, response) {
  if (!response) return "";
  if (format === "mcq") return prompt.options?.[response.index] ?? "";
  if (format === "yes-no") return response.yes ? prompt.yes : prompt.no;
  if (format === "multi") return (response.indices || []).map((i, k) => `${k + 1}. ${prompt.questions[k].options[i]}`).join("  ");
  if (format === "buckets") return (response.buckets || []).map((b, k) => `${k + 1}. ${prompt.buckets[b]}`).join("  ");
  if (format === "pick") return (response.indices || []).map((i) => prompt.options[i]).join(" and ");
  const u = prompt.suffix || "";
  return `${response.value}${/^[a-z]/i.test(u) ? ` ${u}` : u}`;
}
