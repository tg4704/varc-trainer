// Every QA skill on one page, like the parts list on an engineering drawing:
// a row each, grouped, with where you stand on it.
import { Link } from "react-router-dom";
import { cx } from "../../paper/ui.jsx";
import { fmtPar } from "../data.js";
import { goPath, isRusty, startPath } from "./cards.jsx";

const GROUPS = [
  { name: "Mental Gym", note: "Speed with numbers, in rounds of ten" },
  { name: "Shortcuts", note: "One trick each, on past CAT questions" },
];

function standing(s) {
  const st = s.stats || {};
  if (!st.playable) return { t: "Coming soon", c: "is-new" };
  if (st.state === "mastered") return isRusty(st) ? { t: "Rusty", c: "is-rust" } : { t: st.sharpAt ? "Sharp" : "Mastered", c: "is-top" };
  if (st.state === "progress") return { t: s.kind === "levelled" ? `Level ${st.unlocked} of 5` : `${st.bank?.right || 0} of ${st.bank?.total || 0} solved`, c: "is-on" };
  return { t: "Not started", c: "is-new" };
}

export function PartsList({ skills }) {
  return (
    <section className="p-parts" aria-labelledby="parts-h">
      <h2 className="p-room__h2" id="parts-h">All skills</h2>
      <div className="p-parts__in">
        {GROUPS.map((g) => {
          const list = skills.filter((s) => s.group === g.name);
          if (!list.length) return null;
          return (
            <div className="p-parts__g" key={g.name}>
              <h3 className="p-parts__h">{g.name}<span>{g.note}</span></h3>
              <ul>
                {list.map((s) => {
                  const now = standing(s);
                  const started = s.stats?.state === "progress" || s.stats?.state === "mastered";
                  const body = (
                    <>
                      <span className="p-parts__n">{s.name}</span>
                      <span className={cx("p-parts__s", now.c)}>{now.t}</span>
                      <span className="p-parts__p"><span className="sr-only">Par </span>{fmtPar(s.stats?.par)}</span>
                    </>
                  );
                  return (
                    <li key={s.id}>
                      {s.stats?.playable ? <Link to={started ? goPath(s) : startPath(s)}>{body}</Link> : <span className="p-parts__off">{body}</span>}
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
