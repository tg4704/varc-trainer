// /drill/:skillId/result : the answer sheet, marked (MVP_PLAN.md §3.18
// "Drill result"). A pen tick or red cross in the margin for each answer,
// the score in red pen, progress towards the next level, a stats strip,
// then "5 more". Guests see "Log in to see the answer" on wrong answers.
import { Link, useLocation, useParams } from "react-router-dom";
import PageMeta from "../../components/PageMeta.jsx";
import { BackButton, Button, Icon, Stamp, cx } from "../../paper/ui.jsx";
import { Tick, Cross, Ring, TenBoxes } from "../../paper/marks.jsx";
import { Note } from "../rooms/cards.jsx";
import { BEFORE_ROUND, DRILLS, GUEST_REPS, SAMPLE_ANSWERS, SECTIONS, findSkill, useDemo, useViewer } from "../demo.js";

const PAPER = { qa: "p-graph", dilr: "p-manila", varc: "p-page" };

function fmtT(sec) {
  const t = Math.round(sec);
  return t < 60 ? `${t}s` : `${Math.floor(t / 60)}m ${t % 60}s`;
}
function median(xs) {
  const s = [...xs].sort((a, b) => a - b);
  return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
}

export default function ResultPage() {
  const { skillId } = useParams();
  const { search, state: navState } = useLocation();
  const viewer = useViewer();
  const { run } = useDemo();
  const guest = viewer.kind === "guest";
  const skill = findSkill(skillId) || findSkill("percent-multipliers");
  const drill = DRILLS[skillId] || DRILLS["percent-multipliers"];
  const section = skill.section;
  const justIn = navState?.justIn || new URLSearchParams(search).has("justin");

  // the round just played in this tab, or a sample one if the page was opened directly
  const played = run.skillId === skillId && run.answers.length ? run.answers : null;
  const answers = played || (guest ? SAMPLE_ANSWERS.slice(0, GUEST_REPS) : SAMPLE_ANSWERS);
  const right = answers.filter((a) => a.ok).length;
  const med = median(answers.map((a) => a.sec));
  const window10 = guest ? answers.map((a) => (a.ok ? 1 : 0)) : [...BEFORE_ROUND, ...answers.map((a) => (a.ok ? 1 : 0))].slice(-10);
  const inWindow = window10.filter(Boolean).length;
  const here = `/drill/${skillId}/result`;

  return (
    <section className={PAPER[section]} aria-labelledby="res-h" style={{ minHeight: "calc(100vh - 68px)" }}>
      <PageMeta title={`Your answers · ${skill.name} · Graspr`} description="Your answers for this round." />
      <div className="p-drillbar">
        <BackButton to={`/${section}`} lead="Back to">{SECTIONS[section].label}</BackButton>
        <span className="p-drillbar__name">{skill.name}</span>
        <span className="p-drillbar__n">{answers.length} of {answers.length}<span className="p-hide-sm"> done</span></span>
      </div>
      <div className="p-drill p-res">
        {justIn && <p className="p-pencil p-res__done">You're in. Your answers, points and streak are saved to your account now.</p>}
        <div className="p-qsheet p-res__sheet">
          <div className="p-res__top">
            <h1 className="p-res__h" id="res-h">Your answers</h1>
            <div className="p-grade" role="img" aria-label={`${right} right out of ${answers.length}`}>
              {right}/{answers.length}
              <Ring fresh />
            </div>
          </div>

          <ol className="p-ans">
            {answers.map((a, n) => {
              const q = drill.questions[a.i];
              return (
                <li key={a.i} className={cx("p-ans__row", a.ok ? "is-ok" : "is-no")}>
                  <span className="p-ans__mark">
                    {a.ok ? <Tick fresh /> : <Cross fresh />}
                    <span className="sr-only">{a.ok ? "Right" : "Wrong"}</span>
                  </span>
                  <span className="p-ans__n">{n + 1}</span>
                  <p className="p-ans__q">{q.q}</p>
                  <span className="p-ans__t">
                    {fmtT(a.sec)}
                    {a.sec > drill.par && <small>over par</small>}
                  </span>
                  <p className="p-ans__meta">
                    <span>You: <b>{q.options[a.picked]}</b></span>
                    {!a.ok && (guest ? (
                      <Link className="p-ans__lock" to={`/login?why=answers&then=${encodeURIComponent(here)}`}>
                        <Icon name="lock" />Log in to see the answer
                      </Link>
                    ) : (
                      <span className="p-ans__key">Answer: <b>{q.options[q.right]}</b></span>
                    ))}
                  </p>
                  {!a.ok && !guest && (
                    <details className="p-ans__work">
                      <summary>The working</summary>
                      <p>{q.work.join("")}</p>
                    </details>
                  )}
                </li>
              );
            })}
          </ol>

          <div className="p-lvlup">
            <h2 className="p-lvlup__t">Towards level {drill.level + 1}</h2>
            <TenBoxes last={window10} />
            <p>You need 8 of your last 10 right, with a median under {drill.par}s. You're on {inWindow}.</p>
          </div>

          <div className="p-rtb">
            <div><span className="p-tl">Median time</span><span className="p-tv">{fmtT(med)}</span></div>
            <div><span className="p-tl">Par</span><span className="p-tv">{drill.par}s</span></div>
            <div><span className="p-tl">Points</span><span className="p-tv">+{right}</span></div>
            <div><span className="p-tl">Level</span><span className="p-tv">{drill.level}/5</span></div>
            <div className="p-rtb__stamp">{med <= drill.par && <Stamp tone="green" fresh>Under par</Stamp>}</div>
          </div>

          <div className="p-res__act">
            {guest ? (
              <Button to={`/login?why=limit&then=${encodeURIComponent(here)}`}>Log in to keep practising</Button>
            ) : (
              <Button to={`/drill/${skillId}`}>5 more</Button>
            )}
            <Button variant="line" to={`/${section}`}>Try another skill</Button>
          </div>
        </div>

        <aside className="p-res__side">
          <Note kicker="Try next" title={drill.next.skill} line={drill.next.line} to={drill.next.to} cta="Open it" />
        </aside>
      </div>
    </section>
  );
}
