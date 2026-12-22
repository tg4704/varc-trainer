// /practice/:skillId : the skill page (MVP_PLAN.md §3.17). The technique
// card, level by level, each with a worked example; where you stand; Start.
// Open to guests: the method is a lesson, not an answer (§1).
//
// The worked examples are real items from the skill's generator, sent by
// GET /api/skills/:id, so the working here matches what a drill shows. A QA
// Shortcut has a trick card instead: how to spot it, the method in 3 steps
// and 3 worked examples whose answers stay folded until you open them.
import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import PageMeta from "../../components/PageMeta.jsx";
import { BackButton, Button, Icon, cx } from "../../paper/ui.jsx";
import { Tick, TenBoxes } from "../../paper/marks.jsx";
import { SECTION_LABEL, fmtPar, sectionOf, useSkill, useViewer } from "../data.js";
import { Working } from "../drill/DrillPage.jsx";
import { Figure } from "../drill/figures.jsx";

const PAPER = { qa: "p-graph", dilr: "p-manila", varc: "p-page" };

// Keep short bracketed terms like "(n + 1)" or "(25 − x)" on one line.
const together = (text) => text.replace(/\([^()]{1,16}\)/g, (m) => m.replace(/ /g, "\u00a0"));

export default function SkillPage() {
  const { skillId } = useParams();
  const section = sectionOf(skillId);
  const { data, error } = useSkill(skillId);
  const viewer = useViewer();
  const name = data?.skill?.name;

  let body;
  if (error?.status === 404) body = <Missing section={section} />;
  else if (error) body = <Missing section={section} failed />;
  else if (!data || viewer.loading) body = <Bar section={section} />;
  else body = <Sheet key={skillId} data={data} section={section} guest={viewer.kind === "guest"} />;

  return (
    <section className={PAPER[section]} aria-labelledby="skill-h" style={{ minHeight: "calc(100vh - 68px)" }}>
      <PageMeta
        title={`${name ? `${name}: how to do it` : "Skill"} · Graspr`}
        description={data?.skill?.desc || "How to do this skill fast, with worked examples."}
      />
      {body}
    </section>
  );
}

function Bar({ section }) {
  return (
    <div className="p-drillbar">
      <BackButton to={`/${section}`} lead="Back to">{SECTION_LABEL[section]}</BackButton>
    </div>
  );
}

function Sheet({ data, section, guest }) {
  const { skill, stats, technique } = data;
  const levelled = skill.kind === "levelled";
  const here = levelled ? stats.unlocked : null;
  const outOfReps = guest && data.guest && data.guest.left <= 0;
  const drill = `/drill/${skill.id}`;
  const start = !stats.playable ? null : outOfReps ? (
    <Button to={`/login?why=limit&then=${encodeURIComponent(drill)}`}>Log in to keep practising</Button>
  ) : (
    <Button to={drill}>{levelled ? `${stats.reps ? "Carry on at" : "Start"} level ${here}` : stats.reps ? "Carry on" : "Start"}</Button>
  );

  return (
    <>
      <Bar section={section} />
      <div className="p-drill p-skill">
        <article className="p-qsheet p-tech">
          <h1 className="p-res__h" id="skill-h">{skill.name}</h1>
          <p className="p-tech__intro">{together(technique ? technique.intro : skill.desc)}</p>
          {start && <div className="p-tech__top">{start}</div>}

          {technique?.kind === "trick" ? (
            <TrickCard t={technique} />
          ) : technique?.kind === "guide" ? (
            <GuideCard t={technique} />
          ) : technique ? (
            <>
              {levelled && stats.unlocked === 1 && <HowLevels rule={data.rule} />}
              <ol className="p-tech__lvls">
                {technique.levels.map((l) => (
                  <Level key={l.level} l={l} here={here} drill={levelled && stats.playable && !outOfReps ? drill : null} rule={data.rule} />
                ))}
              </ol>
            </>
          ) : (
            <p className="p-qhint p-tech__none">The write-up for this skill isn't ready yet. The questions still have the working after each answer.</p>
          )}

          {start && <div className="p-tech__end">{start}</div>}
        </article>

        <aside className="p-tech__side" aria-label="Where you stand">
          <Standing skill={skill} stats={stats} rule={data.rule} start={start} />
        </aside>
      </div>
    </>
  );
}

// A write-up without levels or worked examples (Set selection, M7).
function GuideCard({ t }) {
  const [all, setAll] = useState(false);
  return (
    <div className="p-trick">
      {all ? (
        <>
          {t.sections.map((sec) => {
            const List = sec.ordered ? "ol" : "ul";
            return (
              <section key={sec.h}>
                <h2 className="p-trick__h">{sec.h}</h2>
                <List className={sec.ordered ? "p-trick__how" : "p-trick__spot"}>
                  {sec.items.map((s) => (
                    <li key={s}>{together(s)}</li>
                  ))}
                </List>
              </section>
            );
          })}
          <Button size="sm" variant="line" onClick={() => setAll(false)}>Back to the cards</Button>
        </>
      ) : (
        <Flashcards sections={t.sections} onAll={() => setAll(true)} />
      )}
      {t.note && <p className="p-qhint p-trick__note">{t.note}</p>}
    </div>
  );
}

// The write-up as a deck: one point per card, so there's one thing to take
// in at a time. Click the card (or Next, or the right arrow key) to go on.
// "Read it all on one page" shows the whole write-up as a list instead.
function Flashcards({ sections, onAll }) {
  const cards = sections.flatMap((sec) =>
    sec.items.map((text, i) => {
      // "Grammar: the blank may need a noun" → a short lead in bold
      const m = /^([^:]{2,26}):\s(.+)$/.exec(text);
      const rest = m ? m[2].charAt(0).toUpperCase() + m[2].slice(1) : text;
      return { h: sec.h, ordered: sec.ordered, i, of: sec.items.length, lead: m ? m[1] : null, text: rest };
    })
  );
  const [at, setAt] = useState(0);
  const [dir, setDir] = useState(1);
  const deck = useRef(null);
  const go = (to) => {
    if (to < 0 || to >= cards.length) return;
    setDir(to > at ? 1 : -1);
    setAt(to);
  };
  useEffect(() => {
    const el = deck.current;
    if (!el) return;
    const onKey = (e) => {
      if (e.key === "ArrowRight") { e.preventDefault(); go(at + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); go(at - 1); }
    };
    el.addEventListener("keydown", onKey);
    return () => el.removeEventListener("keydown", onKey);
  });
  const c = cards[at];
  const last = at === cards.length - 1;
  return (
    <div className="p-fc" ref={deck}>
      <div className="p-fc__stack">
        <span className="p-fc__under p-fc__under--2" aria-hidden="true" />
        <span className="p-fc__under" aria-hidden="true" />
        <button
          key={at}
          type="button"
          className={cx("p-fc__card", dir > 0 ? "is-fwd" : "is-back")}
          onClick={() => (last ? onAll() : go(at + 1))}
          aria-label={`Card ${at + 1} of ${cards.length}. ${last ? "Show it all on one page" : "Next card"}`}
        >
          <span className="p-fc__h">{c.h}{c.of > 1 ? <span className="p-fc__n">{c.ordered ? ` · step ${c.i + 1} of ${c.of}` : ` · ${c.i + 1} of ${c.of}`}</span> : null}</span>
          <span className="p-fc__text">
            {c.lead && <b className="p-fc__lead">{c.lead}</b>}
            {together(c.text)}
          </span>
          <span className="p-fc__hint" aria-hidden="true">{last ? "That's all of it. Click to read it on one page" : "Click for the next card"}</span>
        </button>
      </div>
      <div className="p-fc__bar">
        <Button size="sm" variant="line" onClick={() => go(at - 1)} disabled={at === 0 || undefined}>Back</Button>
        <span className="p-fc__dots" aria-hidden="true">
          {cards.map((_, k) => (
            <span key={k} className={cx("p-fc__dot", k === at && "is-on", k < at && "is-seen")} />
          ))}
        </span>
        <span className="sr-only" aria-live="polite">Card {at + 1} of {cards.length}</span>
        {last ? (
          <Button size="sm" variant="ink" onClick={onAll}>Read it all</Button>
        ) : (
          <Button size="sm" variant="ink" onClick={() => go(at + 1)}>Next</Button>
        )}
      </div>
      {!last && <Button size="sm" variant="line" className="p-fc__all" onClick={onAll}>Read it all on one page</Button>}
    </div>
  );
}

function TrickCard({ t }) {
  const years = t.years.length > 1 ? `${t.years[0]} to ${t.years[t.years.length - 1]}` : t.years[0];
  return (
    <div className="p-trick">
      <h2 className="p-trick__h">How to spot it</h2>
      <ul className="p-trick__spot">
        {t.spot.map((s) => (
          <li key={s}>{together(s)}</li>
        ))}
      </ul>

      <h2 className="p-trick__h">How to do it</h2>
      <ol className="p-trick__how">
        {t.how.map((s) => (
          <li key={s}>{together(s)}</li>
        ))}
      </ol>

      <h2 className="p-trick__h">Worked examples</h2>
      <p className="p-qhint p-trick__note">Try each one first, then open the answer.</p>
      {t.examples.map((e, i) => (
        <div className="p-tech__ex" key={i}>
          <p className="p-trick__lvl">{e.level}</p>
          <p className="p-tech__q">{e.text}</p>
          {e.options ? (
            <ol className="p-trick__opts">
              {e.options.map((o, j) => (
                <li key={j}><span className="p-trick__l">{j + 1}</span>{o}</li>
              ))}
            </ol>
          ) : (
            <p className="p-tech__a">Type the answer as a number.</p>
          )}
          <details className="p-trick__ans">
            <summary>Show the answer</summary>
            <p className="p-tech__a">Answer: <b>{e.answer}</b></p>
            <p className="p-tech__work"><Working parts={e.working} /></p>
          </details>
        </div>
      ))}

      <p className="p-qhint p-trick__note">
        The practice set has {t.pyqs} questions from CAT {years} papers, reworded, plus questions written for this trick.
      </p>
    </div>
  );
}

// One level of the method. The level you're on is open; the rest fold away
// but stay readable, even the ones you haven't reached. Every level you've
// reached has its own button, so you can go back and practise an easier one;
// a locked level says what opens it.
function Level({ l, here, drill, rule }) {
  const passed = here != null && l.level < here;
  const current = here === l.level;
  const locked = here != null && l.level > here;
  return (
    <li className={cx("p-tech__lv", current && "is-here", passed && "is-done", locked && "is-locked")}>
      <details open={current || here == null}>
        <summary>
          <span className="p-tech__n">Level {l.level}</span>
          <span className="p-tech__t">{l.title}</span>
          <span className="p-tech__par">par {fmtPar(l.par)}</span>
          {passed && <Tick className="p-tech__tick" label="Passed" />}
          {current && <span className="p-tech__you p-pencil">you're here</span>}
          {locked && <Icon name="lock" className="p-tech__lock" />}
        </summary>
        <p className="p-tech__how">{together(l.how)}</p>
        {l.examples.map((e, i) => (
          <Example key={i} e={e} />
        ))}
      </details>
      {drill && (
        <div className="p-tech__go">
          {locked ? (
            <p className="p-tech__opens">
              Opens when you get {rule?.need ?? 8} of your last {rule?.window ?? 10} right at level {l.level - 1}, at par or faster.
            </p>
          ) : (
            <Button size="sm" variant={current ? "ink" : "line"} to={current ? drill : `${drill}?level=${l.level}`}>
              {current ? `Practise level ${l.level}` : `Practise level ${l.level} again`}
            </Button>
          )}
        </div>
      )}
    </li>
  );
}

// How the levels work, said once above the list.
function HowLevels({ rule }) {
  const need = rule?.need ?? 8;
  const of = rule?.window ?? 10;
  return (
    <div className="p-tech__rules">
      <p>
        This skill has five levels, each a bit harder than the one before. You start at level 1. Get {need} of your
        last {of} right at your level, with a median time at par or faster, and the next level opens.
      </p>
      <p>
        Levels you've opened stay open, so you can go back and practise an easier one whenever you like. Practising a
        lower level doesn't move you up or down.
      </p>
    </div>
  );
}

// A worked example: a short sum reads as one line ("17² = 289"), anything
// longer as the question with its answer under it. The working follows.
function Example({ e }) {
  return (
    <div className="p-tech__ex">
      {e.sum ? (
        <p className="p-tech__sum">
          {e.text}{e.format === "yes-no" ? ": " : " = "}<b>{e.answer}</b>
        </p>
      ) : (
        <>
          {e.figure && <Figure fig={e.figure} rough={false} />}
          {e.lead && <p className="p-qlead">{e.lead}</p>}
          <p className="p-tech__q">{e.text}</p>
          {e.parts && (
            <ol className="p-dq__parts">
              {e.parts.map((t, k) => (
                <li key={k}>{t}</li>
              ))}
            </ol>
          )}
          <p className="p-tech__a">Answer: <b>{e.answer}</b></p>
        </>
      )}
      <p className="p-tech__work"><Working parts={e.working} /></p>
    </div>
  );
}

function Standing({ skill, stats, rule, start }) {
  if (!stats.playable) {
    return (
      <div className="p-tb p-tech__card">
        <p className="p-tech__card-p">Questions for this skill are coming soon.</p>
        <Button variant="line" size="sm" to={`/${sectionOf(skill.id)}`}>Pick another skill</Button>
      </div>
    );
  }
  const levelled = skill.kind === "levelled";
  const top = levelled && stats.unlocked >= 5;
  const right = stats.last10.filter((x) => x === 1).length;
  return (
    <div className="p-tb p-tech__card">
      <div className="p-tb__row">
        {levelled ? (
          <div className="p-tb__c"><span className="p-tl">Level</span><span className="p-tv">{stats.unlocked}/5</span></div>
        ) : (
          <div className="p-tb__c"><span className="p-tl">Solved</span><span className="p-tv">{stats.bank?.right || 0}/{stats.bank?.total || 0}</span></div>
        )}
        <div className="p-tb__c"><span className="p-tl">Par</span><span className="p-tv">{fmtPar(stats.par)}</span></div>
      </div>
      <div className="p-tech__last">
        <span className="p-tl">Last 10{levelled ? ` at level ${stats.unlocked}` : ""}</span>
        <TenBoxes last={stats.last10} />
      </div>
      <p className="p-tech__card-p">
        {!stats.reps
          ? levelled
            ? "Everyone starts at level 1. Read level 1 first, then try a round."
            : "Read the method, then try a round."
          : stats.fresh
            ? stats.fresh.state === "rusty"
              ? "It's gone rusty: no check in a week. A round with 4 of 5 right inside par brings it back."
              : `${stats.sharpAt ? "Sharp. " : top ? "You've reached the top level. " : "Mastered. "}It stays fresh for 7 days after each check${stats.fresh.state === "due" ? `, and goes rusty in ${stats.fresh.rustyIn === 1 ? "a day" : `${stats.fresh.rustyIn} days`}` : ""}.${stats.sharpAt ? "" : " Get 9 of 10 right at 70% of par to earn Sharp."}`
            : levelled
              ? `Move up with ${rule.need} of your last ${rule.window} right and a median under ${fmtPar(stats.par)}. You have ${right}.`
              : `Get ${rule.need} of your last ${rule.window} right, with a median under ${fmtPar(stats.par)}, to master it.`}
      </p>
      {start}
    </div>
  );
}

function Missing({ section, failed }) {
  return (
    <>
      <Bar section={section} />
      <div className="p-drill p-drill--solo">
        <div className="p-qsheet">
          <h1 className="p-res__h" id="skill-h">{failed ? "This page didn't load" : "No skill here"}</h1>
          <p className="p-qhint" style={{ margin: "10px 0 22px" }}>
            {failed ? "Check your connection and try again." : "The link may be old. The skills are all in the section rooms."}
          </p>
          <Button to={`/${section}`}>Go to {SECTION_LABEL[section]}</Button>
        </div>
      </div>
    </>
  );
}

