// /updates : every update, newest first. New features, changes and fixes,
// as the admin posts them. Opening the page marks them all read, which
// takes the dot off the menu.
import { useEffect } from "react";
import PageMeta from "../../components/PageMeta.jsx";
import { BackButton } from "../../paper/ui.jsx";
import { fmtDay } from "../data.js";
import { markAllRead, useUpdates } from "./updates.js";

export default function UpdatesPage() {
  const { items } = useUpdates();
  useEffect(() => {
    if (items) markAllRead(items);
  }, [items]);

  return (
    <section className="p-graph" aria-labelledby="upd-h" style={{ minHeight: "calc(100vh - 68px)" }}>
      <PageMeta title="Updates · Graspr" description="What's new on Graspr: new skills, changes and fixes." />
      <div className="p-drillbar">
        <BackButton to="/" lead="Back to the">home page</BackButton>
      </div>
      <div className="p-drill p-drill--solo">
        <div className="p-qsheet p-upd">
          <h1 className="p-res__h" id="upd-h">Updates</h1>
          <p className="p-qhint p-upd__lede">New skills, changes and fixes, newest first.</p>
          {!items ? (
            <p className="p-qhint">Loading…</p>
          ) : !items.length ? (
            <p className="p-qhint">Nothing here yet. New features and changes will show up on this page.</p>
          ) : (
            <ol className="p-upd__list">
              {items.map((b) => (
                <li key={b.id} className="p-upd__item">
                  <time className="p-upd__date" dateTime={b.created_at}>{fmtDay(b.created_at)}</time>
                  <div>
                    <h2 className="p-upd__t">{b.title}</h2>
                    {b.body && <p className="p-upd__b">{b.body}</p>}
                  </div>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </section>
  );
}
