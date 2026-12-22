// Two questions about someone's CAT: the year, and the section that needs the
// most work. AskGoals puts them on the result page once, after a first round,
// when there's something to go on and nothing else is asking for attention.
// The same questions are on the Profile page for good.
//
// Each tap saves by itself. The answers decide where "Start here" points on
// the home page and which exam the countdown counts to.
import { useState } from "react";
import { Button, cx } from "../../paper/ui.jsx";
import * as api from "../../api.js";
import { track } from "../../analytics.js";
import { habit, useHabit } from "../habit.js";

const SKIPPED = "graspr_goals_skipped";
const skipped = () => {
  try { return localStorage.getItem(SKIPPED) === "1"; } catch { return false; }
};

// Where each section begins (server/skills/goals.js has the same list).
export const FIRST_SKILL = {
  qa: { id: "qa-squares", name: "Squares and roots" },
  dilr: { id: "dilr-translate", name: "Translate the clue" },
  varc: { id: "varc-main-point", name: "Main point of a paragraph" },
};

const WEAK = [["qa", "QA"], ["dilr", "DILR"], ["varc", "VARC"], ["all", "All about the same"]];

function Choice({ legend, options, value, onPick, busy }) {
  return (
    <fieldset className="p-goal">
      <legend>{legend}</legend>
      <div className="p-goal__opts">
        {options.map(([v, label]) => (
          <button key={v} type="button" className="p-chip" aria-pressed={value === v} disabled={busy} onClick={() => onPick(v)}>
            {label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function useGoals() {
  const { summary } = useHabit();
  const goals = summary?.goals || null;
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  async function save(patch) {
    setBusy(true);
    setErr(null);
    try {
      const r = await api.saveGoals(patch);
      habit.setGoals(r.goals);
      track("goals_saved", patch);
    } catch (e) {
      setErr(e.message || "That didn't save. Try again.");
    } finally {
      setBusy(false);
    }
  }
  return { goals, busy, err, save };
}

function Questions({ goals, busy, save }) {
  return (
    <>
      <Choice
        legend="Which CAT are you taking?"
        options={[...goals.years.map((y) => [y, String(y)]), [0, "Not sure yet"]]}
        value={goals.catYear}
        onPick={(catYear) => save({ catYear })}
        busy={busy}
      />
      <Choice
        legend="Which section needs the most work?"
        options={WEAK}
        value={goals.weakSection}
        onPick={(weakSection) => save({ weakSection })}
        busy={busy}
      />
    </>
  );
}

// `here` is the section of the round just played.
export function AskGoals({ here }) {
  const { goals, busy, err, save } = useGoals();
  // decided when the page opens, so answering doesn't make the card vanish
  const [open, setOpen] = useState(null);
  if (open === null && goals) {
    const asked = goals.catYear !== null && goals.weakSection !== null;
    setOpen(!asked && !skipped());
  }
  if (!open || !goals) return null;
  const done = goals.catYear !== null && goals.weakSection !== null;
  const first = FIRST_SKILL[goals.weakSection];
  function skip() {
    try { localStorage.setItem(SKIPPED, "1"); } catch { /* private mode */ }
    setOpen(false);
  }
  return (
    <section className="p-ask" aria-labelledby="ask-h">
      <h2 className="p-ask__h" id="ask-h">Two quick questions</h2>
      <p className="p-ask__p">They decide what Graspr suggests to you. You can change them on your profile.</p>
      <Questions goals={goals} busy={busy} save={save} />
      {err && <p className="p-err" role="alert">{err}</p>}
      <div className="p-ask__end" role="status">
        {done ? (
          first && goals.weakSection !== here ? (
            <>
              <p>Saved. {first.name} is where {goals.weakSection.toUpperCase()} starts.</p>
              <Button size="sm" variant="ink" to={`/practice/${first.id}`}>Start it</Button>
            </>
          ) : (
            <p>Saved. Your home page will go by this.</p>
          )
        ) : (
          <Button size="sm" variant="line" onClick={skip}>Not now</Button>
        )}
      </div>
    </section>
  );
}

// On the Profile page.
export function GoalsSection() {
  const { goals, busy, err, save } = useGoals();
  return (
    <section className="p-prof__sec" aria-labelledby="g-h">
      <h2 className="p-pg__h2" id="g-h">Your CAT</h2>
      <p className="p-pg__lede">The countdown and the skills we suggest go by these.</p>
      {goals && <div className={cx("p-goals", busy && "is-busy")}><Questions goals={goals} busy={busy} save={save} /></div>}
      {err && <p className="p-prof__msg is-bad" role="alert">{err}</p>}
    </section>
  );
}
