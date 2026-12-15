// /qa/formulas: the QA formula sheet (MVP_PLAN.md §4.2). Every shortcut on
// one page with what gives it away and what to do, then the formulas worth
// knowing by heart and the usual traps. Open to everyone.
import { useEffect, useState } from "react";
import PageMeta from "../../components/PageMeta.jsx";
import { BackButton, Button } from "../../paper/ui.jsx";
import * as api from "../../api.js";

let cached = null;

const joinRefs = (refs) => (refs.length < 2 ? refs[0] : `${refs.slice(0, -1).join(", ")} and ${refs[refs.length - 1]}`);

export default function FormulasPage() {
  const [data, setData] = useState(cached);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (cached) return;
    let live = true;
    api
      .getFormulas()
      .then((d) => {
        cached = d;
        if (live) setData(d);
      })
      .catch(() => live && setFailed(true));
    return () => { live = false; };
  }, []);

  return (
    <section className="p-graph" aria-labelledby="fs-h" style={{ minHeight: "calc(100vh - 68px)" }}>
      <PageMeta
        title="QA formula sheet · Graspr"
        description="The 17 QA shortcuts on one page, with the formulas to know by heart and the traps that cost marks in CAT."
      />
      <div className="p-drillbar">
        <BackButton to="/qa" lead="Back to">QA</BackButton>
      </div>
      <div className="p-drill p-drill--solo">
        <article className="p-qsheet p-tech p-fs">
          <h1 className="p-res__h" id="fs-h">The QA formula sheet</h1>
          <p className="p-tech__intro">
            All 17 shortcuts on one page: what gives each one away and what to do. Below them are the formulas worth knowing by heart and the mistakes that cost people marks.
          </p>

          {failed ? (
            <div role="alert">
              <p className="p-qhint" style={{ marginBottom: 16 }}>The sheet didn't load. Check your connection and try again.</p>
              <Button onClick={() => window.location.reload()}>Try again</Button>
            </div>
          ) : !data ? (
            <p className="p-qhint" aria-busy="true">Loading the sheet…</p>
          ) : (
            <>
              <h2 className="p-trick__h">The tricks</h2>
              <ul className="p-fs__tricks">
                {data.tricks.map((t) => (
                  <li key={t.skillId}>
                    <h3 className="p-fs__name">{t.name}</h3>
                    <p><span className="p-fs__k">Spot it</span>{t.see}</p>
                    <p><span className="p-fs__k">Do this</span>{t.rule}</p>
                    <p className="p-fs__pyq">Came up in {joinRefs(t.pyqs)}.</p>
                    <Button size="sm" variant="line" to={`/practice/${t.skillId}`}>Practise this trick</Button>
                  </li>
                ))}
              </ul>

              <h2 className="p-trick__h">Formulas to know by heart</h2>
              <dl className="p-fs__formulas">
                {data.formulas.map((f) => (
                  <div key={f.name}>
                    <dt>{f.name}</dt>
                    {f.lines.map((l) => (
                      <dd key={l}>{l}</dd>
                    ))}
                  </div>
                ))}
              </dl>

              <h2 className="p-trick__h">Traps</h2>
              <ul className="p-trick__spot">
                {data.traps.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </>
          )}
        </article>
      </div>
    </section>
  );
}
