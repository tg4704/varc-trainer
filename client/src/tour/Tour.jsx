// The walkthrough engine (R0, MVP_PLAN.md §13 item 2): a dimmed page with a
// spotlight on one element and a card that explains it, with Back, Next and
// Skip. Steps are in tours.js.
//
// - The full tour starts by itself the first time a logged-in user lands in
//   the app (remembered per user in localStorage).
// - The "?" button at the bottom left replays the part for the current page.
// - A run survives moving between pages (sessionStorage), so the tour can go
//   from the home page to /qa and on, and pause for the practice round.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth.jsx";
import { useToday } from "../paper/PaperLayout.jsx";
import { Button } from "../paper/ui.jsx";
import { TOURS, tourForPath } from "./tours.js";

const RUN_KEY = "graspr_tour_run";
const seenKey = (userId) => `graspr_tour_seen_${userId}`;

const store = {
  get(k, s = sessionStorage) {
    try { return JSON.parse(s.getItem(k)); } catch { return null; }
  },
  set(k, v, s = sessionStorage) {
    try { v == null ? s.removeItem(k) : s.setItem(k, JSON.stringify(v)); } catch { /* private mode */ }
  },
};

// Anyone can start a run: the "?" button, or the tutorial round picking the
// tour back up.
export function startTour(name, step = 0) {
  store.set(RUN_KEY, { name, step });
  window.dispatchEvent(new Event("graspr:tour"));
}

const visible = (el) => {
  if (!el) return false;
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== "hidden";
};
const findTarget = (sels = []) => {
  for (const sel of sels) {
    const el = [...document.querySelectorAll(sel)].find(visible);
    if (el) return el;
  }
  return null;
};

export default function Tour() {
  const { user } = useAuth();
  const { openToday } = useToday();
  const navigate = useNavigate();
  const location = useLocation();
  const [run, setRun] = useState(() => store.get(RUN_KEY));
  const [box, setBox] = useState(null);
  const cardRef = useRef(null);
  const steps = run ? TOURS[run.name] || [] : [];
  const step = steps[run?.step ?? -1];

  // pick up runs started elsewhere
  useEffect(() => {
    const on = () => setRun(store.get(RUN_KEY));
    window.addEventListener("graspr:tour", on);
    return () => window.removeEventListener("graspr:tour", on);
  }, []);

  // the first time a logged-in user lands on the home page: the full tour, once
  useEffect(() => {
    if (!user?.id || run) return;
    // only from the home page: someone opening a link to a skill or their
    // profile came for that, and gets the tour next time they're home
    if (location.pathname !== "/") return;
    if (store.get(seenKey(user.id), localStorage)) return;
    store.set(seenKey(user.id), true, localStorage);
    startTour("full");
  }, [user?.id, run, location.pathname]);

  const finish = useCallback(() => {
    store.set(RUN_KEY, null);
    setRun(null);
    setBox(null);
  }, []);

  const go = useCallback((i) => {
    if (i < 0) return;
    if (i >= steps.length) return finish();
    const nextRun = { ...run, step: i };
    store.set(RUN_KEY, nextRun);
    setRun(nextRun);
  }, [run, steps.length, finish]);

  // move to the step's page, open the Today panel, then find the element
  useEffect(() => {
    if (!step) return;
    if (step.route && location.pathname !== step.route) {
      navigate(step.route);
      return;
    }
    if (step.today) openToday();
    if (!step.target) {
      setBox(null);
      return;
    }
    let tries = 0;
    let timer;
    const look = () => {
      const el = findTarget(step.target);
      if (el) {
        el.scrollIntoView({ block: "center", behavior: "instant" });
        setBox(el.getBoundingClientRect());
        return;
      }
      // the page may still be loading its cards; give it two seconds
      if (++tries < 20) timer = setTimeout(look, 100);
      else go(run.step + 1);
    };
    setBox(null);
    timer = setTimeout(look, step.today ? 250 : 60);
    return () => clearTimeout(timer);
  }, [step, location.pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  // keep the spotlight on its element through scrolling and resizing
  useEffect(() => {
    if (!step?.target) return;
    const update = () => {
      const el = findTarget(step.target);
      if (el) setBox(el.getBoundingClientRect());
    };
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [step]);

  // keyboard: Esc skips, arrows move
  useEffect(() => {
    if (!step) return;
    const onKey = (e) => {
      if (e.key === "Escape") finish();
      else if (e.key === "ArrowRight") go(run.step + 1);
      else if (e.key === "ArrowLeft") go(run.step - 1);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [step, run, go, finish]);

  useLayoutEffect(() => {
    if (step) cardRef.current?.focus({ preventScroll: true });
  }, [step, box]);

  if (!step || (step.target && !box)) return <HelpButton />;

  const pad = 8;
  const hole = box && { top: box.top - pad, left: box.left - pad, width: box.width + pad * 2, height: box.height + pad * 2 };
  const pos = cardPosition(hole);
  const n = run.step + 1;

  function practice() {
    store.set(RUN_KEY, null);
    setRun(null);
    navigate("/tour/practice", { state: { resume: { name: run.name, step: run.step + 1 } } });
  }

  return (
    <>
      <div className="p-tour" aria-hidden="true">
        {hole ? <div className="p-tour__hole" style={hole} /> : <div className="p-tour__dim" />}
      </div>
      <div
        className={`p-tour__card${hole ? "" : " is-centre"}`}
        style={pos}
        role="dialog"
        aria-modal="true"
        aria-labelledby="tour-h"
        tabIndex={-1}
        ref={cardRef}
      >
        {steps.length > 1 && <p className="p-tour__n">{n} of {steps.length}</p>}
        <h2 className="p-tour__h" id="tour-h">{step.title}</h2>
        <p className="p-tour__p">{step.body}</p>
        <div className="p-tour__btns">
          {step.practice && <Button size="sm" onClick={practice}>Try a practice round</Button>}
          {run.step > 0 && !step.first && <Button size="sm" variant="line" onClick={() => go(run.step - 1)}>Back</Button>}
          <Button size="sm" variant={step.practice ? "line" : "hl"} onClick={() => go(run.step + 1)}>
            {step.first ? "Show me round" : step.last || n === steps.length ? "Done" : "Next"}
          </Button>
          {!step.last && n < steps.length && (
            <button className="p-tour__skip" type="button" onClick={finish}>Skip the tour</button>
          )}
        </div>
      </div>
    </>
  );
}

// Below the spotlight if there's room, then above, then beside it on the
// left; a tall target on a narrow screen gets the card pinned to the bottom.
function cardPosition(hole) {
  if (!hole) return undefined;
  // the visible width: innerWidth counts any sideways overflow too
  const vw = document.documentElement.clientWidth;
  const vh = window.innerHeight;
  const W = Math.min(340, vw - 24);
  const H = 230;
  const left = Math.max(12, Math.min(hole.left, vw - W - 12));
  const below = hole.top + hole.height + 14;
  if (below + H < vh) return { top: below, left, width: W };
  if (hole.top - 14 - H > 0) return { bottom: vh - hole.top + 14, left, width: W };
  if (hole.left - 14 - W > 0) return { top: Math.max(12, Math.min(hole.top, vh - H - 12)), left: hole.left - 14 - W, width: W };
  return { bottom: 12, left: (vw - W) / 2, width: W };
}

// The "?" at the bottom left: plays this page's part of the tour.
function HelpButton() {
  const location = useLocation();
  const name = tourForPath(location.pathname);
  if (!name) return null;
  return (
    <button className="p-help" type="button" aria-label="How this page works" title="How this page works" onClick={() => startTour(name)}>
      ?
    </button>
  );
}
