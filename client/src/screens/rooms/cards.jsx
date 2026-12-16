// Skill cards, one design per section (MVP_PLAN.md §3.18):
// QA = an engineering-drawing title block, DILR = a puzzle cut out of a
// puzzle book, VARC = a library catalogue card. Plus the sticky note that
// says where you left off.
import { Button, Icon, Stamp, cx } from "../../paper/ui.jsx";
import { Tick, TenBoxes } from "../../paper/marks.jsx";
import { fmtDay, fmtPar } from "../data.js";

// Every card gets a skill from GET /api/skills: { id, name, group, desc,
// kind, noLevels, stats }. Skills whose questions aren't written yet say so
// instead of offering a drill that has nothing in it.
const SOON = "Questions coming soon";

// A skill with a technique card starts on its skill page, so the first
// round comes after reading the method. Once you've played, "Continue"
// goes straight into a drill.
export const startPath = (s) => (s.method ? `/practice/${s.id}` : `/drill/${s.id}`);
// Carrying on: a skill with levels opens its level page, where every level
// you've reached has its own button. Others go straight into a round.
export const goPath = (s) => (s.kind === "levelled" && s.method ? `/practice/${s.id}` : `/drill/${s.id}`);

// The skill's name, as plain text: Start opens the skill page.
const SkillName = ({ s }) => s.name;

// A skill at the top (stats.fresh is set) goes rusty 7 days after its last
// check; 5 good answers in one sitting bring it back. Sharp is the mark past
// that (server/skills/sharpness.js).
export const isRusty = (st) => st?.fresh?.state === "rusty";
export function topLine(st, levelled) {
  if (isRusty(st)) return levelled ? "Rusty. 5 good answers at level 5 bring it back" : "Rusty. 5 good answers bring it back";
  if (st?.fresh?.state === "due") return st.fresh.rustyIn === 1 ? "Goes rusty tomorrow" : `Goes rusty in ${st.fresh.rustyIn} days`;
  return null;
}
export function TopStamp({ st, tone }) {
  if (isRusty(st)) return <Stamp tone="rust">Rusty</Stamp>;
  if (st?.sharpAt) return <Stamp tone="pen">Sharp</Stamp>;
  return <Stamp tone={tone}>Mastered</Stamp>;
}

export function TitleBlock({ s }) {
  const st = s.stats || {};
  const done = st.state === "mastered";
  const levelled = s.kind === "levelled";
  const action = !st.playable ? null : st.state === "progress" ? "Continue" : "Start";
  return (
    <article className={cx("p-tb", done && "p-tb--done", !st.playable && "is-soon")}>
      <div className="p-tb__top">
        <h3 className="p-tb__name"><SkillName s={s} /></h3>
        <div className="p-tb__grp"><span className="p-tl">Group</span><span className="p-tv-s">{s.group}</span></div>
      </div>
      <div className="p-tb__row">
        <div className="p-tb__c"><span className="p-tl">Par</span><span className="p-tv">{fmtPar(st.par)}</span></div>
        {levelled ? (
          <div className="p-tb__c"><span className="p-tl">Level</span><span className="p-tv">{st.unlocked || 1}/5</span></div>
        ) : (
          <div className="p-tb__c"><span className="p-tl">Questions</span><span className="p-tv">{st.bank?.total || "–"}</span></div>
        )}
        <div className="p-tb__c"><span className="p-tl">Last 10</span><TenBoxes last={st.last10 || []} /></div>
      </div>
      <div className="p-tb__foot">
        {done ? (
          <>
            {action && <Button variant={isRusty(st) ? "ink" : "line"} size="sm" to={isRusty(st) ? `/drill/${s.id}` : goPath(s)}>{isRusty(st) ? "Check it" : "Practise"}</Button>}
            <p>{topLine(st, levelled) || (levelled ? "Level 5 reached" : st.masteredAt ? `Mastered on ${fmtDay(st.masteredAt)}` : "Mastered")}</p>
          </>
        ) : action ? (
          <>
            <Button variant={action === "Continue" ? "ink" : "line"} size="sm" to={action === "Start" ? startPath(s) : goPath(s)}>{action}</Button>
            <p>
              {action === "Continue"
                ? levelled ? `Level ${st.unlocked} of 5` : `${st.bank.right} of ${st.bank.total} solved`
                : s.group === "Mental Gym" ? "Rounds of ten" : "Past CAT questions"}
            </p>
          </>
        ) : (
          <p>{SOON}</p>
        )}
      </div>
      {done && <TopStamp st={st} tone="green" />}
    </article>
  );
}

// DILR cards are numbered: the skills go in order (§3.17).
export function PuzzleCard({ s, n, of, here }) {
  const st = s.stats || {};
  const state = st.state === "mastered" ? "done" : st.state === "progress" ? "doing" : "new";
  const doing = state === "doing";
  const passed = Math.max(0, (st.unlocked || 1) - 1);
  const right = (st.last10 || []).filter(Boolean).length;
  const stat = st.last10?.length ? `${right} of the last ${st.last10.length} right` : `Level ${st.unlocked || 1}`;
  return (
    <article className={cx("p-pz p-dots p-cutout", `is-${state}`, here && "is-here", !st.playable && "is-soon")}>
      <Icon name="scissors" className="p-cutout__sc" />
      <span className="p-pz__n"><span className="sr-only">Skill </span>{n}<span className="sr-only"> of {of}</span></span>
      <div className="p-pz__main">
        <div className="p-pz__head">
          <h3 className="p-pz__name"><span><SkillName s={s} /></span></h3>
          <span className="p-pz__par">Par {fmtPar(st.par)}</span>
        </div>
        <p className="p-pz__note">{s.desc}</p>
        {s.noLevels ? (
          <p className="p-pz__na">24 practice sets, no levels</p>
        ) : (
          <div className="p-pz__lv">
            <span className="p-pz__lvl">Levels</span>
            <span className="p-pz__cells">
              {[1, 2, 3, 4, 5].map((k) => {
                const ok = k <= passed;
                const now = doing && k === passed + 1;
                return (
                  <span key={k} className={now ? "is-now" : undefined}>
                    {ok && <Tick />}
                    <span className="sr-only">Level {k}{ok ? ", passed" : now ? ", you're on it" : ""}</span>
                  </span>
                );
              })}
            </span>
          </div>
        )}
        <div className="p-pz__foot">
          {state === "done" ? (
            <>
              {isRusty(st) && st.playable && <Button variant="ink" size="sm" to={`/drill/${s.id}`}>Check it</Button>}
              <span className="p-pz__stat">{topLine(st, !s.noLevels) || stat}</span>
              <TopStamp st={st} />
            </>
          ) : st.playable ? (
            <>
              <Button variant={doing ? "ink" : "line"} size="sm" to={doing ? goPath(s) : startPath(s)}>{doing ? "Continue" : "Start"}</Button>
              {doing && <span className="p-pz__stat">{stat}</span>}
            </>
          ) : (
            <span className="p-pz__stat">{SOON}</span>
          )}
        </div>
      </div>
    </article>
  );
}

export function CatalogueCard({ s }) {
  const st = s.stats || {};
  const days = st.days || [];
  const practised = days.length > 0;
  return (
    <article className={cx("p-cc", !st.playable && "is-soon")}>
      <div className="p-cc__top"><span>{s.group}</span><span>Par {fmtPar(st.par)}</span></div>
      <h3 className="p-cc__name"><SkillName s={s} /></h3>
      <p className="p-cc__desc">{s.desc}</p>
      <div className="p-cc__stamps" aria-label="Days practised">
        {practised ? days.map((d) => <span key={d} className="p-dstamp">{fmtDay(d)}</span>) : <span className="p-cc__none">{st.playable ? "Not practised yet" : SOON}</span>}
      </div>
      {topLine(st, false) && <p className="p-cc__rust">{topLine(st, false)}</p>}
      {st.playable && (
        <Button variant={practised ? "ink" : "line"} size="sm" className="p-cc__go" to={practised ? `/drill/${s.id}` : startPath(s)}>
          {isRusty(st) ? "Check it" : practised ? "Practise" : "Start"}
        </Button>
      )}
      {st.state === "mastered" && <TopStamp st={st} tone="violet" />}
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
