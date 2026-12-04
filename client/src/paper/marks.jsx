// Pen marks: what a teacher's pen does to an answer sheet. Hand-drawn SVG
// strokes (pathLength=1 so the draw-in animation in paper.css works for any
// path). `draw` animates the stroke in; use it only when the mark appears in
// reply to the user's action, not on page load.

const cx = (...c) => c.filter(Boolean).join(" ");

// tone "green" = a right answer; tone "pen" (blue-black) = simply done,
// e.g. a finished day on the streak calendar, where right/wrong doesn't apply.
export function Tick({ size = 26, draw = false, tone = "green", className, title = "Right" }) {
  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      role="img"
      aria-label={title}
      className={cx("p-mark", tone === "pen" ? "text-pen" : "text-pen-green", draw && "p-draw", className)}
    >
      <path pathLength="1" strokeWidth="2.8" d="M5.5 17.5c2.2 1.4 4.6 4.3 7 8.2C15.8 17 21 9.6 28 3.5" />
    </svg>
  );
}

export function Cross({ size = 24, draw = false, className, title = "Wrong" }) {
  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      role="img"
      aria-label={title}
      className={cx("p-mark text-pen-red", draw && "p-draw", className)}
    >
      <path pathLength="1" strokeWidth="2.7" d="M7 6.5c5 5.2 10.4 11.4 18.5 19.5" />
      <path pathLength="1" strokeWidth="2.7" d="M25.5 5.5C19.6 11.6 13.4 18.4 6.5 26.5" />
    </svg>
  );
}

// A loose, slightly overshooting ellipse, as if circled in red pen. Sized by
// its container: place it absolutely over the thing being circled. The
// stroke scales with the box (viewBox is 100 wide), so pass a strokeWidth
// that comes out near 2-3px at the size you use: ~4.5 for a 45px box, ~2.2
// for a 150px one. (vector-effect: non-scaling-stroke would avoid this but
// breaks the pathLength-based draw-in animation in Chrome.)
export function PenCircle({ draw = false, className, strokeWidth = 2.2 }) {
  return (
    <svg
      viewBox="0 0 100 64"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={cx("p-mark text-pen-red", draw && "p-draw", className)}
    >
      <path
        pathLength="1"
        strokeWidth={strokeWidth}
        d="M71 8C41 0 8 9 5 30c-3 19 24 30 50 29 27-1 42-12 39-29C91 12 66 2 33 5"
      />
    </svg>
  );
}

// An empty hand-ruled box: a to-do that hasn't been done yet.
export function EmptyBox({ size = 22, className }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" className={cx("p-mark text-rule-strong", className)}>
      <path strokeWidth="1.6" d="M4.5 4.2c5-.3 10-.2 15 .1.3 5.1.2 10.2-.1 15.4-5 .2-10 .2-15-.1-.2-5.1-.2-10.3.1-15.4z" />
    </svg>
  );
}

// A tick or cross in the sheet's margin column, level with its row. The row
// needs position:relative (Sheet rows and Option already have it).
export function MarginMark({ result, draw = false, size }) {
  if (!result) return null;
  return (
    <span className="p-margin-slot">
      {result === "right" ? <Tick draw={draw} size={size} /> : <Cross draw={draw} size={size} />}
    </span>
  );
}
