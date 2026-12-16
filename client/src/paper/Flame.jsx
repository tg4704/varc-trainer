// The streak flame. Drawn in fire colours once there's a streak, and it
// grows with it: a small flame for a few days, a tall one past a month.
// It lights up when the page opens (a short rise and a few flickers, then
// it settles), so it costs nothing once the page is still. With no streak
// it's an outline, the way it always was.
import { useId } from "react";
import { cx } from "./ui.jsx";

// size in px by streak length
export function flameSize(streak) {
  if (!streak) return 20;
  if (streak < 3) return 20;
  if (streak < 7) return 23;
  if (streak < 14) return 26;
  if (streak < 30) return 29;
  return 32;
}

const OUTER = "M12.2 2.8c.5 3 3.3 4.9 4.6 7.7 1.7 3.7-.3 9-5 9.8-4.4.8-7.7-2.3-7.7-6 0-2.5 1.3-4.1 2.7-5.4.2 1.6.8 2.8 2 3.4-.3-3.6 1.6-6.7 3.4-9.5Z";
const INNER = "M12.3 10.2c.3 1.7 1.9 2.8 2.5 4.4.9 2.2-.4 4.6-2.9 4.9-2.3.3-4-1.2-4-3.2 0-1.3.6-2.2 1.4-2.9.1.8.5 1.4 1.1 1.7-.2-1.9.9-3.5 1.9-4.9Z";

export default function Flame({ streak = 0, className, still = false }) {
  const id = useId().replace(/:/g, "");
  const lit = streak > 0;
  const size = flameSize(streak);
  if (!lit) {
    return (
      <svg className={cx("p-flm", className)} viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
        <path d={OUTER} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg
      className={cx("p-flm is-lit", !still && "is-new", streak >= 30 && "is-big", className)}
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`fo${id}`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#D9381E" />
          <stop offset=".55" stopColor="#F26A1B" />
          <stop offset="1" stopColor="#FFA62B" />
        </linearGradient>
        <linearGradient id={`fi${id}`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#FFB627" />
          <stop offset="1" stopColor="#FFE66D" />
        </linearGradient>
      </defs>
      <g className="p-flm__body">
        <path d={OUTER} fill={`url(#fo${id})`} stroke="#9E2A12" strokeWidth=".9" strokeLinejoin="round" />
        <path className="p-flm__core" d={INNER} fill={`url(#fi${id})`} />
      </g>
    </svg>
  );
}
