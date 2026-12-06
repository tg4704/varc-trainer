// Skill cards, one design per section (MVP_PLAN.md §3.18):
// QA = an engineering-drawing title block, DILR = a puzzle cut out of a
// puzzle book, VARC = a library catalogue card. Plus the sticky note that
// says where you left off.
import { Button, Icon, Stamp, cx } from "../../paper/ui.jsx";
import { Tick, TenBoxes } from "../../paper/marks.jsx";

export function TitleBlock({ s }) {
  const done = s.state === "mastered";
  return (
    <article className={cx("p-tb", done && "p-tb--done")}>
      <div className="p-tb__top">
        <h3 className="p-tb__name">{s.name}</h3>
        <div className="p-tb__grp"><span className="p-tl">Group</span><span className="p-tv-s">{s.group}</span></div>
      </div>
      <div className="p-tb__row">
        <div className="p-tb__c"><span className="p-tl">Par</span><span className="p-tv">{s.par}</span></div>
        {s.level ? (
          <div className="p-tb__c"><span className="p-tl">Level</span><span className="p-tv">{s.level}/5</span></div>
        ) : (
          <div className="p-tb__c"><span className="p-tl">Questions</span><span className="p-tv">{s.qs}</span></div>
        )}
        <div className="p-tb__c"><span className="p-tl">Last 10</span><TenBoxes last={s.last} /></div>
      </div>
      <div className="p-tb__foot">
        {done ? (
          <p>Mastered on {s.masteredOn}.</p>
        ) : s.state === "progress" ? (
          <>
            <Button variant="ink" size="sm" to={`/drill/${s.id}`}>Continue</Button>
            <p>{s.level ? `Level ${s.level} of 5` : "Past CAT questions"}</p>
          </>
        ) : (
          <>
            <Button variant="line" size="sm" to={`/drill/${s.id}`}>Start</Button>
            <p>{s.group === "Mental Gym" ? "Rounds of ten" : "Past CAT questions"}</p>
          </>
        )}
      </div>
      {done && <Stamp tone="green">Mastered</Stamp>}
    </article>
  );
}

export function PuzzleCard({ s, n, of }) {
  const doing = s.state === "doing";
  return (
    <article className={cx("p-pz p-dots p-cutout", `is-${s.state}`, s.here && "is-here")}>
      <Icon name="scissors" className="p-cutout__sc" />
      <span className="p-pz__n"><span className="sr-only">Skill </span>{n}<span className="sr-only"> of {of}</span></span>
      <div className="p-pz__main">
        <div className="p-pz__head">
          <h3 className="p-pz__name"><span>{s.name}</span></h3>
          <span className="p-pz__par">Par {s.par}</span>
        </div>
        <p className="p-pz__note">{s.note}</p>
        {s.noLevels ? (
          <p className="p-pz__na">{s.noLevels}</p>
        ) : (
          <div className="p-pz__lv">
            <span className="p-pz__lvl">Levels</span>
            <span className="p-pz__cells">
              {[1, 2, 3, 4, 5].map((k) => {
                const passed = k <= (s.passed || 0);
                const now = doing && k === (s.passed || 0) + 1;
                return (
                  <span key={k} className={now ? "is-now" : undefined}>
                    {passed && <Tick />}
                    <span className="sr-only">Level {k}{passed ? ", passed" : now ? ", you're on it" : ""}</span>
                  </span>
                );
              })}
            </span>
          </div>
        )}
        <div className="p-pz__foot">
          {s.state === "done" ? (
            <>
              <span className="p-pz__stat">{s.stat}</span>
              <Stamp>Mastered</Stamp>
            </>
          ) : (
            <>
              <Button variant={doing ? "ink" : "line"} size="sm" to={`/drill/${s.id}`}>{doing ? "Continue" : "Start"}</Button>
              {doing && <span className="p-pz__stat">{s.stat}</span>}
            </>
          )}
        </div>
      </div>
    </article>
  );
}

export function CatalogueCard({ s }) {
  const practised = s.dates.length > 0;
  return (
    <article className="p-cc">
      <div className="p-cc__top"><span>{s.group}</span><span>Par {s.par}</span></div>
      <h3 className="p-cc__name">{s.name}</h3>
      <p className="p-cc__desc">{s.desc}</p>
      <div className="p-cc__stamps" aria-label="Days practised">
        {practised ? s.dates.map((d) => <span key={d} className="p-dstamp">{d}</span>) : <span className="p-cc__none">Not practised yet</span>}
      </div>
      <Button variant={practised ? "ink" : "line"} size="sm" className="p-cc__go" to={`/drill/${s.id}`}>
        {practised ? "Practise" : "Start"}
      </Button>
      {s.mastered && <Stamp tone="violet">Mastered</Stamp>}
      <span className="p-cc__hole" aria-hidden="true" />
    </article>
  );
}

// A sticky note. `kicker` is the small line on top.
export function Note({ kicker, title, line, to, cta = "Continue", className }) {
  return (
    <div className={cx("p-note", className)}>
      <p className="p-note__k">{kicker}</p>
      <p className="p-note__s">{title}</p>
      <p className="p-note__r">{line}</p>
      <Button variant="ink" size="sm" to={to}>{cta}</Button>
    </div>
  );
}
