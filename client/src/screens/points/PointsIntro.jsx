// What points are, told once, the first time someone earns some (R0,
// MVP_PLAN.md §13 item 11). Nothing about points shows up front; this note
// appears beside the first "+N points" and then never again in this browser.
import { useState } from "react";
import { Button } from "../../paper/ui.jsx";

const KEY = "graspr_points_intro";
const seen = () => {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return true; // private mode: don't nag
  }
};

export default function PointsIntro({ earned, guest }) {
  // decided once on mount, so the note doesn't vanish mid-read
  const [show, setShow] = useState(() => earned > 0 && !seen());
  if (!show) return null;
  function close() {
    try { localStorage.setItem(KEY, "1"); } catch { /* fine */ }
    setShow(false);
  }
  return (
    <aside className="p-ptsintro" aria-labelledby="ptsintro-h">
      <p className="p-ptsintro__h" id="ptsintro-h">What points are for</p>
      <p>
        Each right answer is worth a point, up to 40 a day. Finishing the day's three questions gets you 10 more,
        and passing a level gets 5.
      </p>
      <p>
        You can spend them to protect your streak: 50 buys a freeze that covers a day you miss, and 100 repairs
        yesterday if you forgot it. The weekly leaderboard counts what you earn.
        {guest && " Log in to keep them."}
      </p>
      <Button size="sm" variant="line" onClick={close}>Got it</Button>
    </aside>
  );
}
