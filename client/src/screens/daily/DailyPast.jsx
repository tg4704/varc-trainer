// /daily/past: the earlier Daily Three sets, newest first, with how you did
// on each. Each row opens that day's set, where its answers and its
// discussion are.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PageMeta from "../../components/PageMeta.jsx";
import { BackButton, Button, Icon, cx } from "../../paper/ui.jsx";
import * as api from "../../api.js";
import { SECTION_LABEL, useViewer } from "../data.js";
import { SLOT_SECTION } from "../habit.js";

const longDay = (iso) => new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

export default function DailyPast() {
  const viewer = useViewer();
  const [state, setState] = useState({ data: null, error: null });
  const load = () => api.getDailyPast().then((data) => setState({ data, error: null }), (error) => setState({ data: null, error }));
  useEffect(() => {
    if (!viewer.loading) load();
  }, [viewer.loading, viewer.kind]);

  const { data, error } = state;
  return (
    <div className="p-pg p-dpast">
      <PageMeta title="Earlier sets · Graspr" description="Every Daily Three so far, with how you did on each." />
      <BackButton to="/" lead="Back to">Home</BackButton>
      <header className="p-pg__head" style={{ marginTop: 18 }}>
        <h1 className="p-pg__t">Earlier sets</h1>
        <p className="p-pg__sub">Every Daily Three so far. Open a day to see its questions, the answers and its discussion.</p>
      </header>
      {error ? (
        <div className="p-pg__guest">
          <p>The list didn't load. Check your connection, then try again.</p>
          <Button size="sm" onClick={load}>Try again</Button>
        </div>
      ) : !data ? (
        <p className="p-pg__empty" aria-busy="true">Loading…</p>
      ) : (
        <ol className="p-dpast__list">
          {data.days.map((d) => (
            <li key={d.date}>
              <Link className="p-dpast__row" to={d.today ? "/daily/today" : `/daily/${d.date}`}>
                <span className="p-dpast__day">{d.today ? "Today" : longDay(d.date)}</span>
                <span className="p-dpast__items">
                  {d.items.map((it) => (
                    <span key={it.slot} className="p-dpast__it">
                      <span className={`p-disc__tag p-disc__tag--${SLOT_SECTION[it.slot]}`}>{SECTION_LABEL[SLOT_SECTION[it.slot]]}</span>
                      {it.name}
                    </span>
                  ))}
                </span>
                <span className={cx("p-dpast__me", d.done === 3 && "is-all")}>
                  {d.done === 0 ? (d.today ? "Not started" : "Not done") : `${d.right} of ${d.done} right${d.done < 3 ? `, ${d.done} of 3 done` : ""}`}
                </span>
                <Icon name="arrow" className="p-dpast__a" />
              </Link>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
