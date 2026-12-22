// Mixed sets (server/skills/mixed.js): ten questions from the skills someone
// has mastered, against one clock, with a tighter clock at each step.
//   /mixed       the steps, Start, and past sets
//   /mixed/:id   the set while it runs, then the marked set
import { useCallback, useEffect, useState } from "react";
import { Link, Navigate, useLocation, useNavigate, useParams } from "react-router-dom";
import PageMeta from "../../components/PageMeta.jsx";
import { BackButton, Button, Icon, Stamp, cx } from "../../paper/ui.jsx";
import { Tick } from "../../paper/marks.jsx";
import * as api from "../../api.js";
import { track } from "../../analytics.js";
import { SECTION_LABEL, fmtDay, fmtTime, useViewer } from "../data.js";
import { refreshHabit } from "../habit.js";
import { QuestionRow, Runner } from "../sprint/SprintPage.jsx";

// 1.2 -> "20% more than par"
function paceText(p) {
  const d = Math.round((p - 1) * 100);
  return d === 0 ? "Par time" : d > 0 ? `Par plus ${d}%` : `Par minus ${-d}%`;
}

export function MixedLobby() {
  const viewer = useViewer();
  const location = useLocation();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [err, setErr] = useState(null);
  const [step, setStep] = useState(null);
  const [busy, setBusy] = useState(false);
  const user = viewer.kind === "user";

  const load = useCallback(() => {
    setErr(null);
    api.getMixed().then(setData, setErr);
  }, []);
  useEffect(() => {
    if (user) load();
  }, [user, load]);

  if (!viewer.loading && !user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;

  const at = step || data?.open;
  async function start() {
    setBusy(true);
    setErr(null);
    try {
      const { id } = await api.mixedStart(at);
      track("mixed_started", { step: at });
      navigate(`/mixed/${id}`);
    } catch (e) {
      setErr(e);
      setBusy(false);
    }
  }
  const short = data && data.skills.length < data.minSkills;

  return (
    <div className="p-pg p-mix">
      <PageMeta title="Mixed sets · Graspr" description="Ten questions from the skills you've mastered, against one clock." />
      <header className="p-pg__head">
        <h1 className="p-pg__t">Mixed sets</h1>
        <p className="p-pg__sub">Ten questions from the skills you've mastered, shuffled, against one clock.</p>
      </header>
      {err && !data && <p className="p-pg__err" role="alert">This didn't load. <Button size="sm" variant="line" onClick={load}>Try again</Button></p>}
      {!data && !err && <p className="p-pg__loading" aria-busy="true">Loading…</p>}

      {data && short && (
        <div className="p-spr__card">
          <p className="p-spr__big">{data.skills.length} of {data.minSkills} skills mastered</p>
          <p className="p-spr__r">Mixed sets open when you've mastered {data.minSkills}. That's level 5 on a skill with levels, or the mastered stamp on the others.</p>
          <Button to="/progress">See where your skills stand</Button>
        </div>
      )}

      {data && !short && (
        <>
          <ol className="p-steps" aria-label="Steps">
            {data.pace.map((p, i) => {
              const n = i + 1;
              const open = n <= data.open;
              return (
                <li key={n}>
                  <button type="button" className="p-step" disabled={!open || !!data.running} aria-pressed={at === n && !data.running} onClick={() => setStep(n)}>
                    <span className="p-step__n">{n}</span>
                    <span className="p-step__p">{paceText(p)}</span>
                    {n <= data.cleared ? <span className="p-step__t"><Tick label="Cleared" /></span> : !open ? <Icon name="lock" className="p-step__l" /> : null}
                  </button>
                </li>
              );
            })}
          </ol>
          <div className="p-mix__go">
            {data.running ? (
              <>
                <p>You have a set running on step {data.running.step}, with {data.running.answered} of {data.size} answered. The clock hasn't stopped.</p>
                <Button to={`/mixed/${data.running.id}`}>Carry on</Button>
              </>
            ) : (
              <>
                <p>
                  Get {data.need} of {data.size} right in time to clear step {at}
                  {at > data.cleared ? `, for ${data.points} points${at < data.pace.length ? ` and a tighter clock on step ${at + 1}` : ""}` : ". You've cleared this one before"}.
                  The clock starts as soon as you press Start, and it keeps running if you leave.
                </p>
                <Button onClick={start} disabled={busy}>{busy ? "Starting…" : `Start step ${at}`}</Button>
              </>
            )}
            {err && <p className="p-err" role="alert">{err.message || "That didn't start. Try again."}</p>}
          </div>

          <details className="p-mix__from">
            <summary>The {data.skills.length} skills your questions come from</summary>
            <ul>
              {data.skills.map((k) => <li key={k.id}><span className={cx("p-spr-run__sec", `is-${k.section}`)}>{SECTION_LABEL[k.section]}</span>{k.name}</li>)}
            </ul>
          </details>

          {data.past.length > 0 && (
            <section aria-labelledby="mix-past">
              <h2 className="p-pg__h2" id="mix-past">Your last sets</h2>
              <ol className="p-spr__list">
                {data.past.map((r) => (
                  <li key={r.id}>
                    <Link to={`/mixed/${r.id}`} className="p-spr__pl">
                      <span className="p-spr__pd">Step {r.step}, {fmtDay(istDay(r.at))}</span>
                      <span className="p-spr__pn">{r.correct} of {data.size} right in {fmtTime(r.timeMs)}</span>
                      <span className="p-spr__pm">{r.passed ? "Cleared" : "Not cleared"}</span>
                      <Icon name="arrow" className="p-spr__pa" />
                    </Link>
                  </li>
                ))}
              </ol>
            </section>
          )}
        </>
      )}
    </div>
  );
}

const istDay = (at) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date(at));

export function MixedRoom() {
  const { id } = useParams();
  const viewer = useViewer();
  const location = useLocation();
  const [set, setSet] = useState(null);
  const [err, setErr] = useState(null);
  const [timeUp, setTimeUp] = useState(false);
  const user = viewer.kind === "user";
  const load = useCallback(() => {
    setErr(null);
    return api.getMixedSet(id).then(setSet, setErr);
  }, [id]);
  useEffect(() => {
    if (user) load();
  }, [user, load]);
  if (!viewer.loading && !user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;

  if (set?.state === "running") {
    return (
      <Runner
        key={set.id}
        paper={set}
        title={`Mixed set, step ${set.step}`}
        leaveTo="/mixed"
        penalty={false}
        save={(i, response) => api.mixedAnswer(set.id, i, response)}
        submit={() => api.mixedSubmit(set.id)}
        onDone={async (r) => {
          setTimeUp(!!r.time);
          setSet(null);
          await load();
          refreshHabit();
        }}
      />
    );
  }
  return (
    <div className="p-pg p-mix">
      <PageMeta title="Mixed set · Graspr" />
      {err && (
        <p className="p-pg__err" role="alert">
          {err.status === 404 ? "There's no set with that number. " : "The set didn't load. "}
          {err.status === 404 ? <Button size="sm" variant="line" to="/mixed">Mixed sets</Button> : <Button size="sm" variant="line" onClick={load}>Try again</Button>}
        </p>
      )}
      {!set && !err && <p className="p-pg__loading" aria-busy="true">Marking…</p>}
      {set && <Marked d={set} timeUp={timeUp} />}
    </div>
  );
}

const rowLabel = (m) => (!m?.answered ? { t: "Blank", c: "is-skip" } : m.correct ? { t: "Right", c: "is-ok" } : { t: "Wrong", c: "is-no" });

function Marked({ d, timeUp }) {
  const nextStep = d.passed && d.step < d.steps ? d.step + 1 : null;
  const short = d.need - d.correct;
  return (
    <>
      <BackButton to="/mixed" lead="Back to">Mixed sets</BackButton>
      <header className="p-pg__head p-mix__head">
        <h1 className="p-pg__t">{d.passed ? `Step ${d.step} cleared` : timeUp ? "Time's up" : `Step ${d.step}, not yet`}</h1>
        <p className="p-pg__sub">
          {d.correct} right, {d.wrong} wrong, {d.skipped} left blank. You used {fmtTime(d.timeMs)} of {fmtTime(d.clockMs)}.
        </p>
      </header>
      <div className="p-spr__card p-spr__mine">
        <div>
          <p className="p-spr__r">
            {d.passed
              ? nextStep ? `Step ${nextStep} is open. Same kind of questions, less time.` : "That was the last step. You can run it again whenever you like; the questions change."
              : `You needed ${d.need} right, so you were ${short} short. ${d.skipped > d.wrong ? "Most of what you lost was left blank: skip the slow ones early and come back." : "Look at the wrong ones below before you go again."}`}
          </p>
          <p className="p-spr__btns">
            <Button to="/mixed">{nextStep ? `Go to step ${nextStep}` : "Try another set"}</Button>
            <Button variant="line" to="/">Home</Button>
          </p>
        </div>
        {d.points > 0 && <Stamp tone="green" small="points">+{d.points}</Stamp>}
      </div>
      <section className="p-spr__qs" aria-labelledby="mix-qs">
        <h2 className="p-pg__h2" id="mix-qs">The questions</h2>
        <ol className="p-spr__ql">
          {d.items.map((it) => <QuestionRow key={it.i} it={it} mine={it.mine} user label={rowLabel} />)}
        </ol>
      </section>
    </>
  );
}
