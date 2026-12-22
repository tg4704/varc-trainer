// Paper design system: base components (MVP_PLAN.md §3.18).
// Visual rules live in paper.css; these are thin wrappers so screens don't
// repeat class strings. Pen marks (ticks, crosses, rings) are in marks.jsx,
// the icons and spot art in Sprite.jsx.
import { forwardRef, useMemo } from "react";
import { Link } from "react-router-dom";
import { tornClip, bandClips } from "./tear.js";

export const cx = (...c) => c.filter(Boolean).join(" ");

// Every pressable thing looks pressable: a border and a hard offset shadow
// that sinks when you press it.
// hl = the one main action on a screen (highlighter yellow), ink = a strong
// secondary, line = outlined. `to` renders a router Link, `href` an <a>.
export const Button = forwardRef(function Button(
  { variant = "hl", size, to, href, className, children, ...rest },
  ref
) {
  const cls = cx("p-btn", `p-btn--${variant}`, size === "sm" && "p-btn--sm", className);
  if (to) return <Link ref={ref} to={to} className={cls} {...rest}>{children}</Link>;
  if (href) return <a ref={ref} href={href} className={cls} {...rest}>{children}</a>;
  return <button ref={ref} type="button" className={cls} {...rest}>{children}</button>;
});

// "Back to QA", "Exit" and the like. A real button, not a text link.
// `lead` is the part phones hide, so "Back to QA" becomes "QA".
export function BackButton({ to, icon = "back", lead, children }) {
  return (
    // the label for screen readers: the flex gap that spaces "Back to" from
    // "QA" on screen isn't a space in the text
    <Link to={to} className="p-backbtn" aria-label={lead && typeof children === "string" ? `${lead} ${children}` : undefined}>
      <Icon name={icon} />
      {lead && <span className="p-hide-sm">{lead}</span>}
      {children}
    </Link>
  );
}

// An icon from the sprite: scissors, bolt, x, back, lock, flame.
export function Icon({ name, className, viewBox = "0 0 24 24" }) {
  return (
    <svg className={className} viewBox={viewBox} aria-hidden="true">
      <use href={`#i-${name}`} />
    </svg>
  );
}

// The printed two-ink spot illustrations, one per section.
const ART_BOX = { watch: "0 0 200 220", lens: "0 0 230 200", book: "0 0 240 196" };
export function Art({ name, className }) {
  return (
    <svg className={cx("p-art", className)} viewBox={ART_BOX[name]} aria-hidden="true">
      <use href={`#art-${name}`} />
    </svg>
  );
}

// A rubber stamp. tone: red (default) | green | violet. `fresh` stamps it
// down with a thump, so only pass it in reply to the user's action.
export function Stamp({ tone, fresh = false, small, className, children }) {
  return (
    <span className={cx("p-stamp", tone && `p-stamp--${tone}`, fresh && "p-stamp--fresh", className)}>
      {children}
      {small && <small>{small}</small>}
    </span>
  );
}

// A piece of paper torn along some of its edges. sides: "top,right" etc.
export function Torn({ as: Tag = "div", sides, amp = 8, seed = 3, className, style, children, ...rest }) {
  const clipPath = useMemo(() => tornClip(sides, amp, seed), [sides, amp, seed]);
  return (
    <Tag className={className} style={{ ...style, clipPath }} {...rest}>
      {children}
    </Tag>
  );
}

// A full-width band of paper whose top edge is torn, laid over the one above.
// The lighter strip along the tear is the paper's fibres.
export function Band({ as: Tag = "section", seed, className, edge, id, children, ...rest }) {
  const clips = useMemo(() => bandClips(seed), [seed]);
  return (
    <div className="p-bandwrap" id={id}>
      <Tag className={className} style={{ clipPath: clips.band }} {...rest}>
        <div className="p-band__edge" aria-hidden="true" style={{ clipPath: clips.edge, background: edge }} />
        {children}
      </Tag>
    </div>
  );
}

// Seconds as "41s" or "1:55".
export function fmtClock(sec) {
  const s = Math.max(0, Math.floor(sec));
  return s < 60 ? `${s}s` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

// The drill timer: a small ring by the question number and the time so far.
// The ring fills once in pen blue, is full at par, then stays full and turns
// brown. Rapid skills count whole seconds while you think and show tenths
// once you've answered, so no digit flickers.
const RING = 2 * Math.PI * 8;
export function ParRing({ elapsed, par, done = false, tenths = false }) {
  const at = tenths && done ? `${elapsed.toFixed(1)}s` : fmtClock(elapsed);
  const left = RING * (1 - Math.min(1, elapsed / par));
  const label = done ? `You took ${at}. Par is ${fmtClock(par)}.` : `Par is ${fmtClock(par)}`;
  return (
    <span className={cx("p-parring", elapsed > par && "is-over")} title={label}>
      <svg viewBox="0 0 22 22" role="img" aria-label={label}>
        <circle className="p-parring__track" cx="11" cy="11" r="8" />
        <circle className="p-parring__fill" cx="11" cy="11" r="8" strokeDasharray={RING} strokeDashoffset={left} transform="rotate(-90 11 11)" />
      </svg>
      <span className="p-parring__t" aria-hidden="true"><b>{at}</b>, par {fmtClock(par)}</span>
    </span>
  );
}
