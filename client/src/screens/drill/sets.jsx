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
//   tap      tap the sentences that fit (Strip the filler, M8); a mark per
//            sentence after Check
//   sequence type the order of numbered sentences (Full jumble, M8)
//
// A multi prompt with `sequential` shows its questions one at a time: the
// second appears once the first is answered (Spot the trap's "which, then
// what kind", Predict the blank's "what it needs, then the word").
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
import { Figure, OptionPic } from "./figures.jsx";

// `label` renames the button: the Sprint saves instead of checking.
function Actions({ ready, phase, onCheck, hint, label }) {
  return (
    <div className="p-qactions">
      <Button disabled={!ready || phase !== "answering"} onClick={onCheck}>
        {phase === "checking" ? (label ? "Saving…" : "Checking…") : label || "Check"}
      </Button>
      <span className="p-qhint">{hint}</span>
    </div>
  );
}

function PartMark({ ok }) {
  return <span className="p-part__mark">{ok ? <Tick fresh label="Right" /> : <Cross fresh label="Wrong" />}</span>;
}

// `initial` is an answer given before (the Sprint, coming back to a
// question); `label` renames the Check button.
export function Multi({ q, res, phase, guest, onSubmit, hint, initial, label }) {
  const qs = q.prompt.questions;
  const [picks, setPicks] = useState(() => qs.map((_, k) => initial?.indices?.[k] ?? null));
  const checked = phase === "checked";
  const ready = picks.every((p) => p !== null);
  // one at a time: up to the first question not yet answered
  const open = picks.findIndex((p) => p === null);
  const shown = q.prompt.sequential && !checked && open !== -1 ? open : qs.length - 1;
  return (
    <>
      <p className={cx("p-qtext", !q.prompt.sequential && "p-qtext--sm")}>{q.prompt.text}</p>
      {qs.slice(0, shown + 1).map((sub, k) => {
        const partOk = res?.parts?.[k];
        return (
          <fieldset key={k} className={cx("p-part", checked && (partOk ? "is-ok" : "is-no"))}>
            <legend className="p-part__q">
              <span className="p-part__n">{k + 1}</span>
              {sub.text}
              {checked && res?.parts && <PartMark ok={partOk} />}
            </legend>
            <div className={cx("p-picks", sub.optionFigs && "p-picks--pics")} role="group" aria-label={`Options for question ${k + 1}`}>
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
                    {sub.optionFigs ? (
                      <span className="p-opt__pic">
                        <OptionPic fig={sub.optionFigs[i]} />
                        <span className="p-opt__cap">{o}</span>
                      </span>
                    ) : o}
                  </button>
                );
              })}
            </div>
          </fieldset>
        );
      })}
      {!checked && <Actions ready={ready} phase={phase} label={label} onCheck={() => onSubmit({ indices: picks })} hint={hint || (qs.length > 2 ? "Answer every part, then check." : qs.length === 2 ? "Answer both, then check." : "Pick one, then check.")} />}
    </>
  );
}

export function Tap({ q, res, phase, guest, onSubmit, hint, initial, label }) {
  const { sentences } = q.prompt;
  const [mine, setMine] = useState(() => new Set(initial?.indices || []));
  const checked = phase === "checked";
  const want = res?.answer?.indices;
  const either = res?.answer?.either || [];
  const toggle = (i) =>
    setMine((m) => {
      const t = new Set(m);
      t.has(i) ? t.delete(i) : t.add(i);
      return t;
    });
  return (
    <>
      <p className="p-qtext p-qtext--sm">{q.prompt.text}</p>
      <ol className="p-tap" aria-label="Sentences">
        {sentences.map((s, i) => {
          const tapped = mine.has(i);
          const partOk = res?.parts?.[i];
          const forget = want?.includes(i);
          return (
            <li key={i}>
              <button
                type="button"
                className={cx("p-tap__s", tapped && "is-tapped", checked && (partOk ? "is-ok" : "is-no"))}
                aria-pressed={tapped}
                disabled={phase !== "answering"}
                onClick={() => toggle(i)}
              >
                <span className="p-tap__n">{i + 1}</span>
                <span className="p-tap__t">{s}</span>
                {checked && res?.parts && <PartMark ok={partOk} />}
              </button>
              {checked && !guest && want && (
                <span className="p-tap__why">{either.includes(i) ? "Either way" : forget ? "Can forget" : "Keep"}</span>
              )}
            </li>
          );
        })}
      </ol>
      {!checked && (
        <Actions
          ready
          phase={phase}
          label={label}
          onCheck={() => onSubmit({ indices: [...mine] })}
          hint={hint || (mine.size ? `${mine.size} tapped. Tap again to untap.` : "Tap every sentence you could forget, then check.")}
        />
      )}
    </>
  );
}

export function Sequence({ q, res, phase, onSubmit, hint, initial, label }) {
  const [typed, setTyped] = useState(() => (initial?.value ? String(initial.value) : ""));
  const ref = useRef(null);
  const checked = phase === "checked";
  const n = q.prompt.items.length;
  useEffect(() => {
    if (phase === "answering") ref.current?.focus({ preventScroll: true });
  }, [phase]);
  return (
    <form
      className="p-rapid"
      onSubmit={(e) => {
        e.preventDefault();
        if (typed.trim() && phase === "answering") onSubmit({ value: typed });
      }}
    >
      <p className="p-qtext p-qtext--sm">{q.prompt.text}</p>
      <div className="p-rapid__row">
        <div className={cx("p-rapid__a", checked && (res?.correct ? "is-ok" : "is-no"))}>
          <input
            ref={ref}
            className="p-rapid__in"
            inputMode="numeric"
            autoComplete="off"
            enterKeyHint="go"
            aria-label={`The order, as ${n} digits`}
            value={typed}
            readOnly={phase !== "answering"}
            onChange={(e) => setTyped(e.target.value.replace(/[^\d ,]/g, "").slice(0, n * 2 + 2))}
          />
          {checked && <span className="p-rapid__mark">{res?.correct ? <Tick fresh label="Right" /> : <Cross fresh label="Wrong" />}</span>}
        </div>
      </div>
      {!checked && (
        <div className="p-qactions">
          <Button type="submit" disabled={!typed.trim() || phase !== "answering"}>{phase === "checking" ? (label ? "Saving…" : "Checking…") : label || "Check"}</Button>
          <span className="p-qhint">{hint || `Type the ${n} sentence numbers in order, then press Enter.`}</span>
        </div>
      )}
    </form>
  );
}

export function Buckets({ q, res, phase, guest, onSubmit, hint, initial, label }) {
  const { statements, buckets } = q.prompt;
  const [sorted, setSorted] = useState(() => statements.map((_, k) => initial?.buckets?.[k] ?? null));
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
      {!checked && <Actions ready={ready} phase={phase} label={label} onCheck={() => onSubmit({ buckets: sorted })} hint={hint || "Sort every statement, then check."} />}
    </>
  );
}

export function Pick({ q, res, phase, guest, onSubmit, initial, label }) {
  const { options, pick } = q.prompt;
  const [mine, setMine] = useState(() => new Set(initial?.indices || []));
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
          label={label}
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
  if (format === "tap") return response.indices?.length ? `Sentences ${response.indices.map((i) => i + 1).join(", ")}` : "None of them";
  if (format === "sequence") return response.value;
  const u = prompt.suffix || "";
  return `${response.value}${/^[a-z]/i.test(u) ? ` ${u}` : u}`;
}
