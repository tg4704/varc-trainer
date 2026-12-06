// Pen marks: what a teacher's pen does to an answer sheet. Each path has
// pathLength=100 so .p-draw.is-fresh can draw it in. Pass `fresh` only when
// the mark appears in reply to the user's action, never on page load.
import { cx } from "./ui.jsx";

export function Tick({ fresh = false, className, label }) {
  return (
    <svg className={cx("p-draw", fresh && "is-fresh", className)} viewBox="0 0 40 40" aria-hidden={label ? undefined : "true"} role={label ? "img" : undefined} aria-label={label}>
      <path pathLength="100" d="M7 22.5c3 2.4 5.6 5.3 7.7 9C19.6 20.7 25.4 12.5 34 5.8" fill="none" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Cross({ fresh = false, className, label }) {
  return (
    <svg className={cx("p-draw", fresh && "is-fresh", className)} viewBox="0 0 40 40" aria-hidden={label ? undefined : "true"} role={label ? "img" : undefined} aria-label={label}>
      <path pathLength="100" d="M9 9.5c7.6 6.4 14.8 13.6 22 21.5M31.5 8.5C23.8 15.6 16.6 23.4 9.5 31.5" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" />
    </svg>
  );
}

// A loose hand-drawn ring. Stretches to its box, so place it absolutely over
// whatever it circles.
export function Ring({ fresh = false, className }) {
  return (
    <svg className={cx("p-draw p-m-ring", fresh && "is-fresh", className)} viewBox="0 0 100 64" preserveAspectRatio="none" aria-hidden="true">
      <path pathLength="100" d="M71 8C41 0 8 9 5 30c-3 19 24 30 50 29 27-1 42-12 39-29C91 12 66 2 33 5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

// The last ten answers as a row of boxes: a pen tick for right, a red cross
// for wrong, empty for not answered yet.
export function TenBoxes({ last = [] }) {
  const right = last.filter((x) => x === 1).length;
  return (
    <span className="p-ten" role="img" aria-label={last.length ? `${right} right of the last ${last.length}` : "No attempts yet"}>
      {Array.from({ length: 10 }, (_, i) => {
        const v = last[i];
        return (
          <span key={i} className={v === 1 ? "ok" : v === 0 ? "no" : undefined}>
            {v === 1 ? <Tick /> : v === 0 ? <Cross /> : null}
          </span>
        );
      })}
    </span>
  );
}
