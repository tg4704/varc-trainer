// /progress: the skill map (MVP_PLAN.md §3.14). Every skill by section and
// topic, coloured by where you stand on it; your three biggest leaks; the
// streak calendar; points by week; badges. Guests see their own progress
// too, with a note that it only lives in this browser until they log in.
import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import PageMeta from "../../components/PageMeta.jsx";
import { Button, cx } from "../../paper/ui.jsx";
import { useAuth } from "../../auth.jsx";
import * as api from "../../api.js";
import { PAPER } from "../habit.js";
import { SECTION_LABEL, fmtDay, fmtPar, fmtTime } from "../data.js";
import { BadgeRow, BadgesPage } from "./Badges.jsx";

const STATUS = {
  new: "Not started",
  building: "Building",
  solid: "Solid",
  rusty: "Rusty",
  ready: "Exam-ready",
};
const STATUS_NOTE = {
  building: "tried, not solid yet",
  solid: "level 3, or 7 of your last 10 right",
  rusty: "was exam-ready, no check in a week",
  ready: "level 5, or mastered",
};

// /progress/badges: every badge, with the same data as this page
export function ProgressBadges() {
  const { data, error } = useProgress();
  if (error) return <div className="p-pg"><p className="p-pg__err" role="alert">Your badges didn't load. Reload the page to try again.</p></div>;
  return <BadgesPage badges={data?.badges} />;
}

function useProgress() {
  const { user, loading } = useAuth();
  const [state, setState] = useState({ data: null, error: null });
  const key = loading ? null : user?.id || "guest";
  useEffect(() => {
    if (!key) return undefined;
    let live = true;
    setState({ data: null, error: null });
    api.getProgress().then(
      (data) => live && setState({ data, error: null }),
      (error) => live && setState({ data: null, error })
    );
    return () => { live = false; };
  }, [key]);
  return state;
}

export default function ProgressPage() {
  const { data, error } = useProgress();
  const location = useLocation();
  return (
    <div className="p-pg p-prog">
      <PageMeta title="Progress · Graspr" description="Your skill map: where you stand on every CAT skill, your biggest leaks, streak and points." />
      <header className="p-pg__head">
        <h1 className="p-pg__t">Progress</h1>
        <p className="p-pg__sub">Where you stand on every skill, and what to work on next.</p>
        <p className="p-prog__week"><Button size="sm" variant="line" to="/progress/week">Your last week</Button></p>
      </header>

      {data?.viewer === "guest" && (
        <div className="p-pg__guest">
          <p>
            <strong>You're not logged in.</strong> So far your progress is saved in this browser only.
            Log in and it moves to your account.
          </p>
          <Button size="sm" to="/login" state={{ from: location.pathname }}>Log in or sign up</Button>
        </div>
      )}

      {error && <p className="p-pg__err" role="alert">Your progress didn't load. Check your connection and reload the page.</p>}
      {!data && !error && <p className="p-pg__loading" aria-busy="true">Loading your progress…</p>}

      {data && (
        <>
          <Totals data={data} />
          <Calendar today={data.today} activity={data.activity} streak={data.streak} />
          <Leaks leaks={data.leaks} />
          <BadgeRow badges={data.badges} />
          <Points points={data.points} />
          <SkillMap data={data} />
        </>
      )}
    </div>
  );
}

// ── The four numbers at the top ─────────────────────────────────
function Totals({ data }) {
  const playable = data.skills.filter((s) => s.stats.playable);
  const tried = playable.filter((s) => s.status !== "new").length;
  const ready = playable.filter((s) => s.status === "ready").length;
  const week = data.points.weeks.at(-1)?.earned || 0;
  const figs = [
    { n: data.streak.current, l: data.streak.current === 1 ? "day streak" : "day streak", s: `Longest ${data.streak.longest}` },
    { n: data.points.balance, l: "points", s: `${week} this week` },
    { n: tried, l: `of ${playable.length} skills tried`, s: `${ready} exam-ready` },
    { n: data.badges.earned.length, l: data.badges.earned.length === 1 ? "badge" : "badges", s: `${data.badges.toEarn.length} still to earn` },
  ];
  return (
    <dl className="p-prog__totals">
      {figs.map((f) => (
        <div key={f.l} className="p-prog__fig">
          <dt className="sr-only">{f.l}</dt>
          <dd>
            <span className="p-prog__n">{typeof f.n === "number" ? f.n.toLocaleString("en-IN") : f.n}</span>
            <span className="p-prog__l">{f.l}</span>
            <span className="p-prog__s">{f.s}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}

// ── Biggest leaks ───────────────────────────────────────────────
function leakWhy(l) {
  const parts = [`${l.right} of your last ${l.of} right`];
  if (l.slow && l.medianMs != null) parts.push(`a typical answer takes ${fmtTime(l.medianMs)} against a ${fmtPar(l.par)} par`);
  return parts.join(", and ") + ".";
}

function Leaks({ leaks }) {
  return (
    <section className="p-prog__sec" aria-labelledby="leaks-h">
      <h2 className="p-pg__h2" id="leaks-h">Biggest leaks</h2>
      {leaks.length ? (
        <>
          <p className="p-pg__lede">The skills you've tried that are costing you most. A VARC skill counts for a little more, since VARC has 24 of CAT's 68 questions.</p>
          <ol className="p-leaks">
            {leaks.map((l, i) => (
              <li key={l.id} className="p-leak">
                <span className="p-leak__n" aria-hidden="true">{i + 1}</span>
                <span className={cx("p-leak__sw", PAPER[l.section], `p-sw--${l.section}`)}>{SECTION_LABEL[l.section]}</span>
                <span className="p-leak__body">
                  <span className="p-leak__name">{l.name}</span>
                  <span className="p-leak__why">{leakWhy(l)}</span>
                </span>
                <Button size="sm" variant="line" to={`/drill/${l.id}`} aria-label={`Practise ${l.name}`}>Practise</Button>
              </li>
            ))}
          </ol>
        </>
      ) : (
        <p className="p-pg__empty">
          Nothing leaking yet. A skill shows up here once you've answered 3 questions in it and you're getting more than one in five wrong, or running slow.
        </p>
      )}
    </section>
  );
}

// ── The skill map ───────────────────────────────────────────────
function tileLine(s) {
  const st = s.stats;
  if (s.kind === "levelled" && !s.noLevels) return `Level ${st.unlocked} of 5`;
  if (st.bank) return `${st.bank.right} of ${st.bank.total} questions right`;
  return "";
}

function tileStats(s) {
  const st = s.stats;
  if (!st.reps) return null;
  const parts = [];
  if (st.last10.length) parts.push(`${st.last10.reduce((a, b) => a + b, 0)}/${st.last10.length} right`);
  if (st.medianMs != null && st.par) parts.push(`${fmtTime(st.medianMs)} vs ${fmtPar(st.par)} par`);
  return parts.join(" · ") || `${st.reps} answered`;
}

function SkillMap({ data }) {
  const [only, setOnly] = useState("all");
  const counts = Object.fromEntries(Object.keys(STATUS).map((k) => [k, data.skills.filter((s) => s.stats.playable && s.status === k).length]));
  return (
    <details className="p-prog__sec p-mapfold">
      <summary className="p-mapfold__sum">
        <span className="p-pg__h2" id="map-h">Skill map</span>
        <span className="p-mapfold__hint">Every skill and where you stand on it</span>
        <span className="p-mapfold__arrow" aria-hidden="true" />
      </summary>
      <div className="p-prog__legend" role="group" aria-label="Show">
        <button className="p-chip" type="button" aria-pressed={only === "all"} onClick={() => setOnly("all")}>All</button>
        {Object.entries(STATUS).map(([k, label]) => (
          <button key={k} className="p-chip" type="button" aria-pressed={only === k} onClick={() => setOnly(k)}>
            <span className={cx("p-dot", `p-dot--${k}`)} aria-hidden="true" />
            {label} <span className="p-prog__count">{counts[k]}</span>
          </button>
        ))}
      </div>
      <p className="p-pg__lede p-prog__key">
        {Object.entries(STATUS_NOTE).map(([k, note]) => <span key={k}><strong>{STATUS[k]}</strong>: {note}. </span>)}
      </p>
      <div className="p-map">
        {data.sections.map((sec) => {
          const mine = data.skills.filter((s) => s.section === sec.key && s.stats.playable);
          const groups = [...new Set(mine.map((s) => s.group))];
          const shown = mine.filter((s) => only === "all" || s.status === only);
          return (
            <div key={sec.key} className={cx("p-map__sec", `p-map__sec--${sec.key}`)}>
              <h3 className="p-map__h">
                <span>{sec.label}</span>
                <span>{mine.filter((s) => s.status === "ready").length} of {mine.length} exam-ready</span>
              </h3>
              {groups.map((g) => {
                const inGroup = shown.filter((s) => s.group === g);
                if (!inGroup.length) return null;
                return (
                  <div key={g} className="p-map__grp">
                    {g !== sec.label && <h4 className="p-map__g">{g}</h4>}
                    <ul className="p-tiles">
                      {inGroup.map((s) => (
                        <li key={s.id}>
                          <Link className={cx("p-tile", `is-${s.status}`)} to={`/practice/${s.id}`}>
                            <span className="p-tile__name">{s.name}</span>
                            <span className="p-tile__st"><span className={cx("p-dot", `p-dot--${s.status}`)} aria-hidden="true" />{STATUS[s.status]}</span>
                            {s.status !== "new" && <span className="p-tile__line">{tileLine(s)}</span>}
                            {tileStats(s) && <span className="p-tile__line">{tileStats(s)}</span>}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
              {!shown.length && <p className="p-map__none">None {only === "new" ? "left to start" : `${STATUS[only].toLowerCase()} yet`}.</p>}
            </div>
          );
        })}
      </div>
    </details>
  );
}

// ── Activity: 26 weeks, Monday to Sunday ─────────────────────────
// Like GitHub's grid: each square is a day, and the more questions you
// answered that day, the darker it is. The streak has its own flame up top.
const DAY_MS = 864e5;
const toUTC = (iso) => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10));
const isoOf = (t) => new Date(t).toISOString().slice(0, 10);
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
// steps of the grid: 1 to 4 questions, 5 to 9, 10 to 19, 20 or more
const stepOf = (n) => (n >= 20 ? 4 : n >= 10 ? 3 : n >= 5 ? 2 : n >= 1 ? 1 : 0);
const KEY = ["None", "1 to 4", "5 to 9", "10 to 19", "20 or more"];

function Calendar({ today, activity = [], streak }) {
  // on a narrow screen the grid scrolls; start at the recent end
  const scroller = useRef(null);
  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, []);
  const byDate = new Map(activity.map((d) => [d.date, d.n]));
  const t = toUTC(today);
  const dow = (new Date(t).getUTCDay() + 6) % 7; // Monday 0
  const start = t - (dow + 25 * 7) * DAY_MS;
  const weeks = [];
  for (let w = 0; w < 26; w++) {
    const col = [];
    for (let d = 0; d < 7; d++) {
      const at = start + (w * 7 + d) * DAY_MS;
      col.push({ iso: isoOf(at), future: at > t });
    }
    weeks.push(col);
  }
  // a month's name over the week it starts in; the first column only gets
  // one if the next month is at least three weeks away, so names never touch
  const months = weeks.map((col) => {
    const first = col.find((c) => c.iso.endsWith("-01"));
    return first ? MONTHS[+first.iso.slice(5, 7) - 1] : "";
  });
  const firstLabel = months.findIndex(Boolean);
  if (firstLabel === -1 || firstLabel >= 3) months[0] = MONTHS[+weeks[0][0].iso.slice(5, 7) - 1];
  const total = activity.reduce((a, d) => a + d.n, 0);
  const active = activity.filter((d) => d.n > 0).length;
  const best = activity.reduce((m, d) => (d.n > (m?.n || 0) ? d : m), null);
  return (
    <section className="p-prog__sec p-cal" aria-labelledby="cal-h">
      <h2 className="p-pg__h2" id="cal-h">Activity</h2>
      <p className="p-pg__lede">
        {total
          ? `${total} question${total === 1 ? "" : "s"} in the last 26 weeks, on ${active} day${active === 1 ? "" : "s"}.`
          : "Nothing answered in the last 26 weeks yet. Each question you answer darkens that day's square."}
        {best && best.n > 1 ? ` Your busiest day was ${fmtDay(best.date)}, with ${best.n}.` : ""}
        {streak.longest ? ` Your longest streak is ${streak.longest} day${streak.longest === 1 ? "" : "s"}.` : ""}
      </p>
      <div className="p-cal__scroll" ref={scroller}>
        <div className="p-cal__grid" role="img" aria-label={`${total} questions answered on ${active} days in the last 26 weeks`}>
          <div className="p-cal__months" aria-hidden="true">
            {months.map((m, i) => <span key={i}>{m}</span>)}
          </div>
          <div className="p-cal__days" aria-hidden="true">
            {["Mon", "", "Wed", "", "Fri", "", "Sun"].map((d, i) => <span key={i}>{d}</span>)}
          </div>
          <div className="p-cal__cols">
            {weeks.map((col, i) => (
              <div key={i} className="p-cal__col">
                {col.map((c) => {
                  const n = byDate.get(c.iso) || 0;
                  return (
                    <span
                      key={c.iso}
                      className={cx("p-cal__d", `is-s${stepOf(n)}`, c.future && "is-future", c.iso === today && "is-today")}
                      title={c.future ? undefined : `${fmtDay(c.iso)}: ${n ? `${n} question${n === 1 ? "" : "s"}` : "no questions"}`}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="p-cal__key" aria-label="Questions in a day">
        <span>Fewer</span>
        {KEY.map((label, k) => (
          <span key={k} className={cx("p-cal__d", `is-s${k}`)} title={label} aria-hidden="true" />
        ))}
        <span>More</span>
      </div>
    </section>
  );
}

// ── Points by week, and where they came from ────────────────────
function Points({ points }) {
  const max = Math.max(1, ...points.weeks.map((w) => w.earned));
  const top = points.weeks.reduce((m, w, i) => (w.earned > (points.weeks[m]?.earned ?? -1) ? i : m), 0);
  const last = points.weeks.length - 1;
  const from = [
    ["Practice", points.from.practice],
    ["Daily Three", points.from.daily],
    ["Streak milestones", points.from.streaks],
    ["Levels, mastery and Keep sharp", points.from.levels],
    ["Weekly Sprints", points.from.sprints || 0],
    ["Mock Doctor", points.from.mocks || 0],
  ];
  return (
    <section className="p-prog__sec p-pts" aria-labelledby="pts-h">
      <h2 className="p-pg__h2" id="pts-h">Points</h2>
      <p className="p-pg__lede">
        {points.balance} to spend. {points.earned} earned in all{points.spent ? `, ${points.spent} spent on freezes and repairs` : ""}.
      </p>
      {points.weeks.some((w) => w.earned > 0) && (
        <>
          <div className="p-bars" aria-hidden="true">
            {points.weeks.map((w, i) => (
              <div key={w.start} className="p-bars__col" data-tip={`Week of ${fmtDay(w.start)}: ${w.earned} points`}>
                <span className="p-bars__v">{(i === last || (i === top && w.earned > 0)) && w.earned ? w.earned : ""}</span>
                <span className="p-bars__bar" style={{ height: `${Math.max(w.earned ? 4 : 0, (w.earned / max) * 100)}%` }} />
                <span className="p-bars__x">{i === last ? "This week" : i === 0 || i === Math.floor(last / 2) ? fmtDay(w.start) : ""}</span>
              </div>
            ))}
          </div>
          <table className="sr-only">
            <caption>Points earned each week</caption>
            <thead><tr><th>Week of</th><th>Points</th></tr></thead>
            <tbody>{points.weeks.map((w) => <tr key={w.start}><td>{fmtDay(w.start)}</td><td>{w.earned}</td></tr>)}</tbody>
          </table>
        </>
      )}
      <dl className="p-pts__from">
        {from.map(([l, n]) => (
          <div key={l}><dt>{l}</dt><dd>{n}</dd></div>
        ))}
      </dl>
    </section>
  );
}
