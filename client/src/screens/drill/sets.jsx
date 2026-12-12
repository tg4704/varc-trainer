// The two DILR answer formats (M6), used by drills and the Daily Three:
//
//   multi    a set's two questions, each with its own options; right only if
//            both are
//   buckets  statements to sort into Must be true, Could be true and Cannot
//            be true; right only if every one is in the right box
//
// Each keeps its own picks and has its own Check button, so a parent only
// passes the question, the server's verdict and a submit function. Key them
// by the question's token so the picks start blank each time.
import { useState } from "react";
import { Button, cx } from "../../paper/ui.jsx";
import { Tick, Cross } from "../../paper/marks.jsx";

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

// What someone put down, as they'd read it (result and review screens).
export function answerAsText(format, prompt, response) {
  if (!response) return "";
  if (format === "mcq") return prompt.options?.[response.index] ?? "";
  if (format === "yes-no") return response.yes ? prompt.yes : prompt.no;
  if (format === "multi") return (response.indices || []).map((i, k) => `${k + 1}. ${prompt.questions[k].options[i]}`).join("  ");
  if (format === "buckets") return (response.buckets || []).map((b, k) => `${k + 1}. ${prompt.buckets[b]}`).join("  ");
  const u = prompt.suffix || "";
  return `${response.value}${/^[a-z]/i.test(u) ? ` ${u}` : u}`;
}
