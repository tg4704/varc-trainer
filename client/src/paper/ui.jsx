// Paper design system: base components (MVP_PLAN.md §3.18).
// Visual rules live in paper.css; these are thin wrappers so screens don't
// repeat class strings. Pen marks (ticks, crosses, circles) are in marks.jsx.
import { forwardRef } from "react";
import { Link } from "react-router-dom";
import { PenCircle, MarginMark } from "./marks.jsx";

export const cx = (...c) => c.filter(Boolean).join(" ");

// A sheet of paper. `margin` adds the exam-paper margin column (for ticks and
// crosses), `ruled` adds faint notebook lines.
export function Sheet({ as: Tag = "div", margin = false, ruled = false, className, children, ...rest }) {
  return (
    <Tag className={cx("p-sheet", margin && "p-sheet--margin", ruled && "p-sheet--ruled", className)} {...rest}>
      {children}
    </Tag>
  );
}

// Primary = blue-black ink (one per screen), secondary = outlined,
// quiet = an underlined text action. `to` renders a router Link, `href` an <a>.
export const Button = forwardRef(function Button(
  { variant = "primary", size, block, to, href, className, children, ...rest },
  ref
) {
  const cls = cx("p-btn", `p-btn--${variant}`, size === "lg" && "p-btn--lg", block && "p-btn--block", className);
  if (to) return <Link ref={ref} to={to} className={cls} {...rest}>{children}</Link>;
  if (href) return <a ref={ref} href={href} className={cls} {...rest}>{children}</a>;
  return <button ref={ref} type="button" className={cls} {...rest}>{children}</button>;
});

// One MCQ option as a ruled row on the sheet.
// state: idle | selected | right (picked, correct) | wrong (picked, incorrect)
//        | answer (the correct one, shown after a wrong pick) | dim
// `fresh` animates the pen marks in (only right after the user checks).
export function Option({ index, state = "idle", fresh = false, disabled, onSelect, children }) {
  const marked = state === "right" || state === "answer" ? "right" : state === "wrong" ? "wrong" : null;
  return (
    <button
      type="button"
      className="p-opt"
      data-state={state}
      disabled={disabled}
      aria-pressed={state === "selected"}
      onClick={onSelect}
    >
      <MarginMark result={marked} draw={fresh} />
      <span className="p-opt__key">
        {index + 1}
        {state === "wrong" && (
          <PenCircle draw={fresh} strokeWidth={5} className="pointer-events-none absolute -inset-x-[9px] -inset-y-[7px] h-[calc(100%+14px)] w-[calc(100%+18px)]" />
        )}
      </span>
      <span className="p-opt__text">{children}</span>
      {state === "wrong" && <span className="sr-only">(your answer, wrong)</span>}
      {state === "right" && <span className="sr-only">(your answer, right)</span>}
      {state === "answer" && <span className="sr-only">(the right answer)</span>}
    </button>
  );
}

// The quiet par-time line shown on every question: how long you've taken
// against the par for this level. Not a countdown, and going over isn't
// punished (it only holds back levelling up), so it stays muted.
export function ParLine({ elapsedMs, parSec, frozen = false }) {
  const sec = elapsedMs / 1000;
  // par sits at 75% of the track, leaving room to run over
  const pct = Math.min(100, (sec / parSec) * 75);
  const over = sec > parSec;
  return (
    <div className="flex items-center gap-3" aria-label={`${fmtSec(sec)} taken, par ${fmtSec(parSec)}`}>
      <span className={cx("w-12 font-mono text-[13px] tabular-nums", frozen ? "text-ink" : "text-ink-soft")}>{fmtSec(sec)}</span>
      <div className="relative h-[3px] flex-1 rounded-full bg-rule">
        <div
          className={cx("absolute inset-y-0 left-0 rounded-full", over ? "bg-ink-faint" : "bg-[rgba(31,58,95,0.45)]")}
          style={{ width: `${pct}%` }}
        />
        <div className="absolute -top-[5px] h-[13px] w-px bg-ink-soft" style={{ left: "75%" }} />
      </div>
      <span className="font-mono text-[13px] text-ink-soft">par {fmtSec(parSec)}</span>
    </div>
  );
}

// m:ss for anything a minute or over, else "41s"
export function fmtSec(sec) {
  const s = Math.max(0, Math.floor(sec));
  if (s < 60) return `${s}s`;
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

// The "Done" stamp for a finished Daily Three. `fresh` stamps it on with a
// small press; leave it off when the page simply loads in the done state.
export function Stamp({ label = "Done", date, fresh = false, className }) {
  return (
    <div className={cx("p-stamp", fresh && "p-stamp--fresh", className)} role="img" aria-label={`${label}${date ? `, ${date}` : ""}`}>
      <span className="p-stamp__big">{label}</span>
      {date && <span className="p-stamp__small">{date}</span>}
    </div>
  );
}

// The Graspr wordmark, set in the display serif.
export function Wordmark({ className }) {
  return (
    <Link to="/" className={cx("font-display text-[23px] font-medium tracking-[-0.01em] text-ink no-underline", className)}>
      Graspr
    </Link>
  );
}
