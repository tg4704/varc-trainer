// /progress/week : last week in numbers, what got faster, what slipped, and
// one thing to work on (server/skills/week.js). The home page points here
// until it's been opened.
import { useEffect, useState } from "react";
import PageMeta from "../../components/PageMeta.jsx";
import { BackButton, Button, cx } from "../../paper/ui.jsx";
import { useAuth } from "../../auth.jsx";
import * as api from "../../api.js";
import { PAPER } from "../habit.js";
import { SECTION_LABEL, fmtDay, fmtTime } from "../data.js";

const SEEN = "graspr_week_seen";
export const weekSeen = (start) => {
  try { return localStorage.getItem(SEEN) === start; } catch { return false; }
};
const markSeen = (start) => {
  try { localStorage.setItem(SEEN, start); } catch { /* private mode */ }
};

const pct = (x) => `${Math.round(x * 100)}%`;
const share = (t) => t.correct / t.answered;

function Skill({ l, children }) {
  return (
    <li className="p-wkrow">
      <span className={cx("p-lrow__sw", PAPER[l.section], `p-sw--${l.section}`)} aria-hidden="true">{SECTION_LABEL[l.section]}</span>
      <span className="p-wkrow__txt">
        <span className="p-wkrow__n">{l.name}</span>
        <span className="p-wkrow__w">{children}</span>
      </span>
    </li>
  );
}

function List({ title, children }) {
  return (
    <section className="p-wksec">
      <h2 className="p-pg__h2">{title}</h2>
      <ul className="p-wklist">{children}</ul>
    </section>
  );
}

const atLevel = (l) => (l.level ? ` at level ${l.level}` : "");

export default function WeekPage() {
  const { user, loading } = useAuth();
  const [data, setData] = useState(null);
  const [err, setErr] = useState(false);
  const [tries, setTries] = useState(0);
  const who = loading ? null : user?.id || "guest";
  useEffect(() => {
    if (!who) return undefined;
    let live = true;
    setErr(false);
    api.getWeek().then(
      (d) => {
        if (!live) return;
        setData(d);
        if (d.ready) markSeen(d.start);
      },
      () => live && setErr(true)
    );
    return () => { live = false; };
  }, [who, tries]);

  return (
    <div className="p-pg p-wkpg">
      <PageMeta title="Your week · Graspr" description="What got faster last week, what slipped, and one thing to work on." />
      <BackButton to="/progress" lead="Back to">Progress</BackButton>
      <header className="p-pg__head">
        <h1 className="p-pg__t">Your week</h1>
        {data?.ready && <p className="p-pg__sub">Monday {fmtDay(data.start)} to Sunday {fmtDay(data.end)}</p>}
      </header>
      {err && !data && (
        <p className="p-pg__err" role="alert">
          Your week didn't load. <Button size="sm" variant="line" onClick={() => setTries((n) => n + 1)}>Try again</Button>
        </p>
      )}
      {!data && !err && <p className="p-pg__loading" aria-busy="true">Loading your week…</p>}
      {data && !data.ready && (
        <div className="p-pg__empty">
          <p>You didn't practise last week, so there's nothing to sum up.{data.next && ` This week's summary will be here on Monday ${fmtDay(data.next)}.`}</p>
          <Button size="sm" to="/">Go to today's set</Button>
        </div>
      )}
      {data?.ready && <Summary d={data} />}
    </div>
  );
}

function Summary({ d }) {
  const { now, before, moved, faster, slipped, focus } = d;
  const vs = (a, b, unit = "") => (before ? (a === b ? "Same as the week before" : `${b}${unit} the week before`) : "Your first week");
  return (
    <>
      <dl className="p-wkfigs">
        <div><dt>Questions</dt><dd>{now.answered}</dd><p>{vs(now.answered, before?.answered)}</p></div>
        <div><dt>Right</dt><dd>{pct(share(now))}</dd><p>{before ? vs(pct(share(now)), pct(share(before))) : `${now.correct} of ${now.answered}`}</p></div>
        <div><dt>Days practised</dt><dd>{now.days}</dd><p>{before ? vs(now.days, before.days) : "Out of 7"}</p></div>
      </dl>

      {focus && (
        <section className="p-wkfocus" aria-labelledby="wk-focus">
          <h2 id="wk-focus">One thing to work on</h2>
          <p className="p-wkfocus__n">{focus.name}</p>
          <p>{focus.why}</p>
          <Button to={`/practice/${focus.id}`}>Work on it</Button>
        </section>
      )}

      {moved.length > 0 && (
        <List title="Moved up">
          {moved.map((l) => <Skill key={l.skillId} l={l}>{l.level ? `Reached level ${l.level}` : "Mastered"}</Skill>)}
        </List>
      )}
      {faster.length > 0 && (
        <List title="Got faster">
          {faster.map((l) => <Skill key={l.skillId} l={l}>{fmtTime(l.ms)} a question{atLevel(l)}. It was {fmtTime(l.msBefore)}.</Skill>)}
        </List>
      )}
      {slipped.length > 0 && (
        <List title="Slipped">
          {slipped.map((l) => (
            <Skill key={l.skillId} l={l}>
              {l.by === "accuracy"
                ? `${pct(l.acc)} right${atLevel(l)}. It was ${pct(l.accBefore)}.`
                : `${fmtTime(l.ms)} a question${atLevel(l)}. It was ${fmtTime(l.msBefore)}.`}
            </Skill>
          ))}
        </List>
      )}
      {!faster.length && !slipped.length && (
        <p className="p-wknone">
          {before
            ? "Nothing got clearly faster or slower. A skill shows up here once you've answered 5 questions in it last week and 5 in the month before."
            : "From next week this page will also show which skills got faster and which slipped."}
        </p>
      )}
      <p className="p-wknone">Your next summary comes on Monday {fmtDay(d.next)}.</p>
    </>
  );
}

// On the home page, until it's opened.
export function WeekCard() {
  return (
    <div className="p-desk__card">
      <h2 className="p-desk__k">Your week</h2>
      <p>Last week is in: what got faster, what slipped, and one thing to work on.</p>
      <Button size="sm" variant="line" to="/progress/week">See your week</Button>
    </div>
  );
}
