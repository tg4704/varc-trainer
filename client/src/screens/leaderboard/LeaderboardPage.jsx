// /leaderboard (MVP_PLAN.md §3.10): this week's points, all-time points and
// current streaks. Top 50 and your own rank. Usernames only. Anyone can
// look; to be on it you log in, and Profile has a switch to hide yourself.
import { useEffect, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import PageMeta from "../../components/PageMeta.jsx";
import { Button, cx } from "../../paper/ui.jsx";
import { useAuth } from "../../auth.jsx";
import * as api from "../../api.js";

const TABS = [
  { key: "week", label: "This week", unit: "points", note: "Points earned since Monday. A new week starts every Monday at 00:00 IST." },
  { key: "all", label: "All time", unit: "points", note: "Every point earned. Spending points on a freeze or a repair doesn't move you down." },
  { key: "streak", label: "Streaks", unit: "days", note: "Current streaks: days in a row with the Daily Three done." },
];

function useBoard(tab) {
  const { user, loading } = useAuth();
  const [state, setState] = useState({ tab: null, data: null, error: null });
  const who = loading ? null : user?.id || "guest";
  useEffect(() => {
    if (!who) return undefined;
    let live = true;
    setState((s) => ({ ...s, error: null }));
    api.getLeaderboard(tab).then(
      (data) => live && setState({ tab, data, error: null }),
      (error) => live && setState({ tab, data: null, error })
    );
    return () => { live = false; };
  }, [tab, who]);
  return state.tab === tab ? state : { tab, data: null, error: null };
}

export default function LeaderboardPage() {
  const [params, setParams] = useSearchParams();
  const tab = TABS.some((t) => t.key === params.get("tab")) ? params.get("tab") : "week";
  const t = TABS.find((x) => x.key === tab);
  const { data, error } = useBoard(tab);
  const location = useLocation();
  return (
    <div className="p-pg p-board">
      <PageMeta title="Leaderboard · Graspr" description="The Graspr leaderboard: points this week, all time, and the longest running streaks." />
      <header className="p-pg__head">
        <h1 className="p-pg__t">Leaderboard</h1>
        <p className="p-pg__sub">The top 50, and where you stand.</p>
      </header>

      <div className="p-board__tabs" role="tablist" aria-label="Leaderboards">
        {TABS.map((x) => (
          <button
            key={x.key}
            role="tab"
            type="button"
            id={`tab-${x.key}`}
            aria-selected={tab === x.key}
            aria-controls="board-panel"
            className="p-board__tab"
            onClick={() => setParams(x.key === "week" ? {} : { tab: x.key }, { replace: true })}
          >
            {x.label}
          </button>
        ))}
      </div>

      <div className="p-board__panel" id="board-panel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
        <p className="p-pg__lede">{t.note}</p>
        <Me data={data} unit={t.unit} from={location.pathname + location.search} />
        {error && <p className="p-pg__err" role="alert">The leaderboard didn't load. Check your connection and reload the page.</p>}
        {!data && !error && <p className="p-pg__loading" aria-busy="true">Loading…</p>}
        {data && (data.rows.length ? (
          <Rows rows={data.rows} unit={t.unit} />
        ) : (
          <p className="p-pg__empty">
            {tab === "streak" ? "Nobody has a streak running right now. Finish today's Daily Three to start one." : "The week has just started and nobody's on it yet. One right answer puts you first."}
          </p>
        ))}
        {data?.lastWeek && (
          <section className="p-board__last" aria-labelledby="last-h">
            <h2 className="p-pg__h2" id="last-h">Last week</h2>
            <Rows rows={data.lastWeek} unit={t.unit} />
          </section>
        )}
        {data && data.total > data.rows.length && (
          <p className="p-board__more">Showing the top {data.rows.length} of {data.total}.</p>
        )}
      </div>
    </div>
  );
}

function Rows({ rows, unit }) {
  return (
    <ol className="p-board__list">
      {rows.map((r) => (
        <li key={`${r.rank}-${r.username}`} className={cx("p-board__row", r.me && "is-me", r.rank <= 3 && `is-top is-top${r.rank}`)}>
          <span className="p-board__rank">{r.rank}</span>
          <span className="p-board__name">{r.username}{r.me && <span className="p-board__you">you</span>}</span>
          <span className="p-board__val">{r.value} <span>{r.value === 1 ? unit.slice(0, -1) : unit}</span></span>
        </li>
      ))}
    </ol>
  );
}

// Where the viewer stands, above the list.
function Me({ data, unit, from }) {
  if (!data) return null;
  if (data.viewer !== "user") {
    return (
      <div className="p-board__me is-guest">
        <p>Log in to be on the leaderboard. The points and streak you've earned as a guest come with you.</p>
        <Button size="sm" to="/login" state={{ from }}>Log in or sign up</Button>
      </div>
    );
  }
  const me = data.me;
  if (me?.hidden) {
    return (
      <div className="p-board__me">
        <p>You're hidden from the leaderboards. You can show yourself again from your profile. <Link className="p-minibtn" to="/profile">Open Profile</Link></p>
      </div>
    );
  }
  if (!me?.rank) {
    return (
      <div className="p-board__me">
        <p>{unit === "days" ? "You're not on this one yet. Finish today's Daily Three to start a streak." : "You're not on this one yet. Answer a question to earn your first point."}</p>
      </div>
    );
  }
  return (
    <div className="p-board__me">
      <p>
        You're <strong>{ordinal(me.rank)}</strong> of {data.total}, with {me.value} {me.value === 1 ? unit.slice(0, -1) : unit}.
      </p>
    </div>
  );
}

function ordinal(n) {
  const s = n % 100 >= 11 && n % 100 <= 13 ? "th" : { 1: "st", 2: "nd", 3: "rd" }[n % 10] || "th";
  return `${n}${s}`;
}
