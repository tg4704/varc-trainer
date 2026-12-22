// /drill/:skillId/result : the answer sheet, marked (MVP_PLAN.md §3.4,
// §3.18 "Drill result"). A pen tick or red cross in the margin for each
// answer, the score in red pen, progress towards the next level, a stats
// strip, then "5 more".
//
// The round comes from sessionStorage (saved by DrillPage), the progress
// from the server. A guest sees the answers on the first skill they try and
// right or wrong only after that (D5). After the login
// wall the guest's reps belong to the account, so the answers and the
// working are fetched then (GET /api/drill/reveal).
import PointsIntro from "../points/PointsIntro.jsx";
import { refreshHabit } from "../habit.js";
import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import PageMeta from "../../components/PageMeta.jsx";
import { BackButton, Button, Icon, Stamp, cx } from "../../paper/ui.jsx";
import { Tick, Cross, Ring, TenBoxes } from "../../paper/marks.jsx";
import { Note } from "../rooms/cards.jsx";
import * as api from "../../api.js";
import { SECTION_LABEL, fmtPar, fmtTime, loadRound, saveRound, sectionOf, useSkill, useViewer } from "../data.js";
import { Working } from "./DrillPage.jsx";
import { Figure } from "./figures.jsx";
import { answerAsText } from "./sets.jsx";
import { ComebackCard, ReportProblem } from "../feedback/Feedback.jsx";
import { AskGoals } from "../goals/Goals.jsx";
import { roundsDone } from "../visit.js";

const PAPER = { qa: "p-graph", dilr: "p-manila", varc: "p-page" };

function median(xs) {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b);
  return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
}

// What the student put down, as they'd read it.
const theirAnswer = (a) => answerAsText(a.format, a.prompt, a.response);

// Keyed by skill, so going from one skill's result to another's starts clean.
export default function ResultPage() {
  const { skillId } = useParams();
  return <Result key={skillId} skillId={skillId} />;
}

function Result({ skillId }) {
  const section = sectionOf(skillId);
  const { state: navState } = useLocation();
  const viewer = useViewer();
  const { data } = useSkill(skillId);
  const [round] = useState(() => loadRound(skillId));
  const [answers, setAnswers] = useState(() => round?.answers || []);
  const [reveal, setReveal] = useState("idle"); // idle | loading | failed
  // on a phone the side column sits below every answer, too far down to ask in
  const [narrow] = useState(() => window.matchMedia("(max-width: 980px)").matches);
  const guest = viewer.kind === "guest";
  const justIn = !!navState?.justIn;
  const name = round?.name || data?.skill?.name || "Drill";
  const here = `/drill/${skillId}/result`;

  // Signed in, but the round was played as a guest: fetch what was held back.
  const missing = !guest && !viewer.loading ? answers.filter((a) => a.answerText == null).map((a) => a.repId) : [];
  const missingKey = missing.join(",");
  function fetchReveal() {
    if (!missingKey) return () => {};
    let live = true;
    setReveal("loading");
    api
      .drillReveal(missingKey.split(",").map(Number))
      .then(({ reps }) => {
        if (!live) return;
        const by = new Map(reps.map((r) => [r.repId, r]));
        setAnswers((list) => {
          const next = list.map((a) => {
            const r = by.get(a.repId);
            return r ? { ...a, answerText: r.answerText, explanation: r.explanation } : a;
          });
          if (round) saveRound({ ...round, guest: false, answers: next });
          return next;
        });
        setReveal("idle");
      })
      .catch(() => live && setReveal("failed"));
    return () => { live = false; };
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(fetchReveal, [missingKey]);
  // the round earned points: bring the top bar's points chip up to date
  const earnedAny = answers.some((a) => a.points > 0);
  useEffect(() => {
    if (earnedAny) refreshHabit();
  }, [earnedAny]);

  if (!round || !answers.length) return <NothingYet skillId={skillId} section={section} name={data?.skill?.name} />;

  const right = answers.filter((a) => a.correct).length;
  const med = median(answers.map((a) => a.timeMs));
  const par = answers[0].par;
  const pts = answers.reduce((n, a) => n + (a.points || 0), 0);
  const stats = data?.stats;
  const levelled = data?.skill?.kind === "levelled";
  const outOfReps = guest && (round.gated || (data?.guest && data.guest.left <= 0));
  const more = data ? (guest && data.guest ? Math.min(data.drillSize, data.guest.left) : data.drillSize) : null;
  const stamp = round.sharp ? (
    <Stamp tone="pen" fresh>Sharp</Stamp>
  ) : round.kept ? (
    <Stamp tone="green" fresh small={round.kept.was === "rusty" ? "no longer rusty" : "for another week"}>Checked</Stamp>
  ) : round.levelUp ? (
    <Stamp tone="green" fresh>Level {round.levelUp.to}</Stamp>
  ) : med <= par * 1000 && right > answers.length / 2 ? (
    <Stamp tone="green" fresh>Under par</Stamp>
  ) : null;

  return (
    <section className={PAPER[section]} aria-labelledby="res-h" style={{ minHeight: "calc(100vh - 68px)" }}>
      <PageMeta title={`Your answers · ${name} · Graspr`} description="Your answers for this round." />
      <div className="p-drillbar">
        <BackButton to={`/${section}`} lead="Back to">{SECTION_LABEL[section]}</BackButton>
        <span className="p-drillbar__name">{name}</span>
        <span className="p-drillbar__n">{answers.length} answered</span>
      </div>
      <div className="p-drill p-res">
        {justIn && <p className="p-pencil p-res__done">You're in. This round and your progress are on your account now.</p>}
        <div className="p-qsheet p-res__sheet">
          <div className="p-res__top">
            <h1 className="p-res__h" id="res-h">Your answers</h1>
            <div className="p-grade" role="img" aria-label={`${right} right out of ${answers.length}`}>
              {right}/{answers.length}
              <Ring fresh />
            </div>
          </div>

          {reveal === "failed" && (
            <p className="p-err" role="alert">
              The answers didn't load.{" "}
              <button type="button" className="p-linkbtn" onClick={fetchReveal}>Try again</button>
            </p>
          )}

          <ol className="p-ans">
            {answers.map((a, n) => {
              const slow = a.timeMs > a.par * 1000;
              return (
                <li key={a.repId || n} className={cx("p-ans__row", a.correct ? "is-ok" : "is-no")}>
                  <span className="p-ans__mark">
                    {a.correct ? <Tick fresh /> : <Cross fresh />}
                    <span className="sr-only">{a.correct ? "Right" : "Wrong"}</span>
                  </span>
                  <span className="p-ans__n">{n + 1}</span>
                  <p className="p-ans__q">{a.prompt.text}</p>
                  <span className="p-ans__t">
                    {fmtTime(a.timeMs)}
                    {slow && <small>over par</small>}
                  </span>
                  <p className="p-ans__meta">
                    <span>You: <b>{theirAnswer(a)}</b></span>
                    {!a.correct &&
                      (guest && a.answerText == null ? (
                        <Link className="p-ans__lock" to={`/login?why=answers&then=${encodeURIComponent(here)}`}>
                          <Icon name="lock" />Log in to see the answer
                        </Link>
                      ) : (
                        <span className="p-ans__key">
                          Answer: <b>{a.answerText ?? (reveal === "loading" ? "…" : "")}</b>
                        </span>
                      ))}
                  </p>
                  {!a.correct && a.explanation && (
                    <details className="p-ans__work">
                      <summary>The working</summary>
                      {a.prompt.figure && <Figure fig={a.prompt.figure} rough={false} />}
                      {a.format === "tap" && (
                        <ol className="p-dq__parts">
                          {a.prompt.sentences.map((t, k) => <li key={k}>{t}</li>)}
                        </ol>
                      )}
                      <p><Working parts={a.explanation} /></p>
                    </details>
                  )}
                  <ReportProblem repId={a.repId} className="p-ans__rep" />
                </li>
              );
            })}
          </ol>

          <div className="p-res__sum">
          {stats && <Progress levelled={levelled} stats={stats} rule={data.rule} levelUp={round.levelUp} kept={round.kept} sharp={round.sharp} />}

          <div className="p-rtb">
            <div><span className="p-tl">Median time</span><span className="p-tv">{fmtTime(med)}</span></div>
            <div><span className="p-tl">Par</span><span className="p-tv">{fmtPar(par)}</span></div>
            <div><span className="p-tl">Points</span><span className="p-tv">+{pts}</span></div>
            {levelled && stats && <div><span className="p-tl">Level</span><span className="p-tv">{stats.unlocked}/5</span></div>}
            {!levelled && stats?.bank && (
              <div><span className="p-tl">Questions right</span><span className="p-tv">{stats.bank.right}/{stats.bank.total}</span></div>
            )}
            {stamp && <div className="p-rtb__stamp">{stamp}</div>}
          </div>
          {/* one new thing at a time: points wait for the second round */}
          {roundsDone() > 1 && <PointsIntro earned={pts} guest={guest} />}

          {outOfReps && (
            <p className="p-res__free">
              That's the free round for {name}. Log in and {round.levelUp ? `level ${round.levelUp.to} is yours to try` : "you can play it as often as you like"}.
              It's free, and this round comes with you.
            </p>
          )}
          <div className="p-res__act">
            {outOfReps ? (
              <Button to={`/${section}`}>Try another skill</Button>
            ) : (
              <Button to={`/drill/${skillId}${round?.practiceLevel ? `?level=${round.practiceLevel}` : ""}`}>{more ? `${more} more` : "Play again"}</Button>
            )}
            {outOfReps ? (
              <Button variant="line" to={`/login?why=limit&then=${encodeURIComponent(here)}`}>Log in to carry on with this one</Button>
            ) : (
              <Button variant="line" to={`/${section}`}>Try another skill</Button>
            )}
            {data?.technique && <Button variant="line" to={`/practice/${skillId}`}>How to do it</Button>}
          </div>
          {narrow && <AskGoals here={section} />}
          </div>
        </div>

        <aside className="p-res__side">
          {!narrow && <AskGoals here={section} />}
          <ComebackCard />
          {data?.next && (
            <Note kicker="Try next" title={data.next.name} line={data.next.desc} to={data.next.method ? `/practice/${data.next.id}` : `/drill/${data.next.id}`} cta="Start" />
          )}
        </aside>
      </div>
    </section>
  );
}

// Where the skill stands after this round: the last 10 at the level being
// worked on, and what it takes to move up (or to master a bank skill).
// What a skill at the top needs next: a check if it's due or rusty, then
// the Sharp mark (server/skills/sharpness.js).
const sharpPace = (par) => (par * 0.7 >= 10 ? Math.floor(par * 0.7) : Math.round(par * 7) / 10);
function keepLine(stats, kept, sharp) {
  const parts = [];
  if (sharp) parts.push("You earned Sharp: 9 of 10 right at 70% of par or faster.");
  if (kept) parts.push(`${kept.was === "rusty" ? "That round brought it back from rusty" : "That round was its check"}, and it counts towards today's streak.`);
  else if (stats.fresh?.state === "rusty") parts.push("It's rusty. A round with 4 of 5 right inside par brings it back.");
  else if (stats.fresh?.state === "due") parts.push(`It goes rusty in ${stats.fresh.rustyIn === 1 ? "a day" : `${stats.fresh.rustyIn} days`} unless you check it.`);
  else parts.push("It stays fresh for a week. After that it needs a quick check.");
  if (!stats.sharpAt && !sharp) parts.push(`Get 9 of 10 right in ${fmtPar(sharpPace(stats.par))} or less each to earn Sharp.`);
  return parts.join(" ");
}

function Progress({ levelled, stats, rule, levelUp, kept, sharp }) {
  const onWindow = stats.last10.filter((x) => x === 1).length;
  if (levelled) {
    const top = stats.unlocked >= 5;
    return (
      <div className="p-lvlup">
        <h2 className="p-lvlup__t">{top ? "Top level" : levelUp ? `Level ${stats.unlocked} is open` : `You're on level ${stats.unlocked}`}</h2>
        <TenBoxes last={stats.last10} />
        <p>
          {levelUp && `You passed level ${levelUp.from}. `}
          {top
            ? `This is the last level. ${keepLine(stats, kept, sharp)}`
            : `Level ${stats.unlocked + 1} stays locked until you get ${rule.need} of your last ${rule.window} right at level ${stats.unlocked}, with a median under ${fmtPar(stats.par)}. You have ${onWindow} so far.`}
        </p>
      </div>
    );
  }
  return (
    <div className="p-lvlup">
      <h2 className="p-lvlup__t">{stats.masteredAt ? "Mastered" : "Towards mastering it"}</h2>
      <TenBoxes last={stats.last10} />
      <p>
        {stats.masteredAt
          ? `You've mastered this one. ${keepLine(stats, kept, sharp)}`
          : `Get ${rule.need} of your last ${rule.window} right to master it.`}
        {stats.bank && ` You've got ${stats.bank.right} of its ${stats.bank.total} questions right so far.`}
      </p>
    </div>
  );
}

function NothingYet({ skillId, section, name }) {
  return (
    <section className={PAPER[section]} aria-labelledby="res-h" style={{ minHeight: "calc(100vh - 68px)" }}>
      <PageMeta title="Your answers · Graspr" description="Your answers for this round." />
      <div className="p-drillbar">
        <BackButton to={`/${section}`} lead="Back to">{SECTION_LABEL[section]}</BackButton>
        {name && <span className="p-drillbar__name">{name}</span>}
      </div>
      <div className="p-drill p-drill--solo">
        <div className="p-qsheet">
          <h1 className="p-res__h" id="res-h">Nothing to mark yet</h1>
          <p className="p-qhint" style={{ margin: "10px 0 22px" }}>
            Play a round{name ? ` of ${name}` : ""} and your answers show up here.
          </p>
          <Button to={`/drill/${skillId}`}>Start</Button>
        </div>
      </div>
    </section>
  );
}
