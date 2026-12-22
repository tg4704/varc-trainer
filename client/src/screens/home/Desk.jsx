// / for someone who's logged in: what to do today, where they left off and
// what needs work. The sales page (Home.jsx) is for guests.
//
// What's on it depends on how far along they are. Someone who hasn't
// practised yet sees today's set, one skill to start with and the three
// sections. The weak skill, Keep sharp and the Sprint show up once there's
// something to say about them.
import { Link } from "react-router-dom";
import PageMeta from "../../components/PageMeta.jsx";
import { KeepSharp, Leaf, Ticket } from "../../paper/PaperLayout.jsx";
import { Button, cx } from "../../paper/ui.jsx";
import { TenBoxes } from "../../paper/marks.jsx";
import { startTour } from "../../tour/Tour.jsx";
import { PAPER, sprintPhase, useHabit } from "../habit.js";
import { SECTION_LABEL, useSkills } from "../data.js";
import { Note, goPath, startPath } from "../rooms/cards.jsx";
import { FIRST_SKILL } from "../goals/Goals.jsx";
import { WeekCard, weekSeen } from "../week/WeekPage.jsx";
import { nextNew, weakest } from "./pick.js";

const ABOUT = {
  qa: "Speed with numbers, and the shortcuts past papers reward",
  dilr: "From reading one clue to solving a full set",
  varc: "Reading, para jumbles and vocabulary",
};

export default function Desk({ viewer }) {
  const { data } = useSkills();
  const { today, summary, sprint } = useHabit();
  const skills = data?.skills || [];
  const byId = new Map(skills.map((s) => [s.id, s]));
  const items = today?.items || null;
  const done = items ? items.filter((d) => d.done).length : 0;

  const last = Object.values(data?.resume || {}).filter(Boolean).sort((a, b) => new Date(b.at) - new Date(a.at))[0];
  const lastSkill = last && byId.get(last.skillId);
  const isNew = !!data && !last;
  const weak = weakest(skills, last?.skillId);
  // the section they said needs the most work, if they told us
  const aim = summary?.goals?.weakSection;
  const fresh = !isNew && !weak ? nextNew(skills, last?.skillId, aim) : null;
  const repair = summary?.streak?.repair;
  const phase = sprintPhase(sprint);
  const first = byId.get(FIRST_SKILL[aim]?.id || "qa-squares");
  const mixed = (summary?.keepSharp?.atTop || 0) >= 3;
  const week = summary?.week?.ready && !weekSeen(summary.week.start);

  return (
    <div className="p-desk">
      <PageMeta title="Graspr" description="Today's set, and where you left off." />
      <header className="p-desk__head">
        <h1 className="p-desk__h">{viewer.name ? `Hello, ${viewer.name.split(" ")[0]}` : "Hello"}</h1>
        {data && <p className="p-desk__sub">{line(isNew, done, summary?.streak)}</p>}
      </header>

      <div className="p-desk__top">
        <section className="p-desk__today" aria-label="Today">
          <Leaf viewer={viewer} items={items} n={done} summary={summary} compact />
          {summary?.keepSharp?.due?.length > 0 && (
            <div className="p-desk__card p-desk__card--keep"><KeepSharp keep={summary.keepSharp} /></div>
          )}
        </section>

        <div className="p-desk__side">
          {repair && (
            <div className="p-desk__card p-desk__card--warn">
              <h2 className="p-desk__k">You missed yesterday</h2>
              <p>You can repair your {repair.streak}-day streak for {repair.cost} points before midnight.</p>
              <Button size="sm" variant="ink" to="/shop">Repair it</Button>
            </div>
          )}
          {last && lastSkill && (
            <Note kicker="Pick up where you left off" title={last.name} line={last.line} to={goPath(lastSkill)} />
          )}
          {isNew && first && (
            <Note kicker="Start here" title={first.name} line={first.section === "qa" ? "Ten quick questions, about a minute. You read the method first, and every answer comes with the working." : `${first.desc} You read the method first, and every answer comes with the working.`} to={startPath(first)} cta="Start" />
          )}
          {week && <WeekCard />}
          {weak && !week && (
            <div className="p-desk__card">
              <h2 className="p-desk__k">Needs work</h2>
              <p className="p-desk__name">{weak.name}</p>
              <div className="p-desk__ten"><TenBoxes last={weak.stats.last10} /></div>
              <p>{weak.stats.last10.filter(Boolean).length} of your last {weak.stats.last10.length} right. It's your weakest skill at the moment.</p>
              <Button size="sm" variant="line" to={goPath(weak)}>Work on it</Button>
            </div>
          )}
          {fresh && !week && (
            <div className="p-desk__card">
              <h2 className="p-desk__k">You haven't tried this one</h2>
              <p className="p-desk__name">{fresh.name}</p>
              <p>{fresh.desc}</p>
              <Button size="sm" variant="line" to={startPath(fresh)}>Start</Button>
            </div>
          )}
          {(phase === "open" || phase === "running") && <Ticket viewer={viewer} />}
        </div>
      </div>

      <section className="p-desk__secs" aria-label="Sections">
        {["qa", "dilr", "varc"].map((key) => {
          const list = skills.filter((s) => s.section === key);
          const started = list.filter((s) => s.stats?.state === "progress" || s.stats?.state === "mastered").length;
          const top = list.filter((s) => s.stats?.state === "mastered").length;
          return (
            <Link key={key} to={`/${key}`} className={cx("p-desk__sec", `p-desk__sec--${key}`, PAPER[key])}>
              <span className={cx("p-desk__sec-h", `p-sw--${key}`)}>{SECTION_LABEL[key]}</span>
              <span className="p-desk__sec-p">
                {!list.length ? "\u00a0" : started ? `${started} of ${list.length} skills started${top ? `, ${top} mastered` : ""}` : ABOUT[key]}
              </span>
              {started > 0 && (
                <span className="p-desk__bar" aria-hidden="true">
                  <span style={{ width: `${(started / list.length) * 100}%` }} />
                  <span className="is-top" style={{ width: `${(top / list.length) * 100}%` }} />
                </span>
              )}
            </Link>
          );
        })}
      </section>

      {mixed && (
        <section className="p-desk__mix" aria-labelledby="desk-mix">
          <div>
            <h2 className="p-desk__name" id="desk-mix">Mixed sets</h2>
            <p>Ten questions from the {summary.keepSharp.atTop} skills you've mastered, shuffled, against one clock. Each step you clear gives you less time.</p>
          </div>
          <Button size="sm" variant="ink" to="/mixed">Try one</Button>
        </section>
      )}

      <footer className="p-desk__foot">
        <Button size="sm" variant="line" onClick={() => startTour("home")}>How this page works</Button>
        <span className="p-desk__legal">
          <Link to="/privacy">Privacy</Link>
          <Link to="/terms">Terms</Link>
          <Link to="/cookies">Cookies</Link>
        </span>
      </footer>
    </div>
  );
}

// One sentence about today, under the name.
function line(isNew, done, streak) {
  const run = streak?.current || 0;
  if (streak?.repair) return `Your ${streak.repair.streak}-day streak stopped yesterday. You can still get it back today.`;
  if (isNew && !done) return "Today's three questions are a good way in. Or start with a skill.";
  if (done === 3) return run > 1 ? `Today's set is done. That's ${run} days in a row.` : "Today's set is done.";
  if (done > 0) return `${3 - done} of today's questions left.`;
  if (run > 0) return `You're on a ${run}-day streak. Today's set keeps it going.`;
  return "Today's set is three questions, one from each section.";
}

