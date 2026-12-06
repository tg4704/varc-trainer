// /qa, /dilr, /varc: a section's skills on its own paper (MVP_PLAN.md §3.17).
// QA and VARC have filter chips; DILR skills are shown in order because
// each one builds on the last.
import { useState } from "react";
import PageMeta from "../../components/PageMeta.jsx";
import { Art, cx } from "../../paper/ui.jsx";
import { QA, DILR, VARC, NOTES } from "../demo.js";
import { TitleBlock, PuzzleCard, CatalogueCard, Note } from "./cards.jsx";

const ROOMS = {
  qa: {
    paper: "p-graph",
    title: "QA",
    sub: "Quantitative Aptitude",
    dim: "22 questions, 40 minutes",
    p: "Mental Gym skills build speed with numbers and come in rounds of ten. Shortcuts teach one trick each, and you practise it on real past CAT questions.",
    art: "watch",
    filters: ["Mental Gym", "Shortcuts"],
    meta: "QA skills on Graspr: mental maths drills and the shortcuts past CAT papers reward.",
  },
  dilr: {
    paper: "p-manila",
    title: "DILR",
    sub: "Data Interpretation & Logical Reasoning",
    p: "Work through these in order. Each skill builds on the one before it, and the puzzles grow from a handful of clues to the size of a real CAT set.",
    art: "lens",
    meta: "DILR skills on Graspr: from reading a single clue to solving full CAT-sized sets.",
  },
  varc: {
    paper: "p-page",
    title: "VARC",
    sub: "Verbal Ability & Reading Comprehension",
    p: "Fourteen skills, each on its own card. The stamps on a card are the days you practised it.",
    art: "book",
    filters: ["Reading", "Jumbles", "Vocabulary"],
    meta: "VARC skills on Graspr: reading moves, para jumbles and vocabulary, one drill each.",
  },
};

export default function Room({ section }) {
  const r = ROOMS[section];
  const note = NOTES[section];
  const [filter, setFilter] = useState("all");
  const headingId = `room-${section}`;
  return (
    <section className={cx("p-room", `p-room--${section}`, r.paper)} aria-labelledby={headingId}>
      <PageMeta title={`${r.title} skills · Graspr`} description={r.meta} />
      <div className="p-room__in">
        <div className="p-room__head">
          <div>
            <h1 className={cx("p-rt", `p-rt--${section}`)} id={headingId}>{r.title}</h1>
            {r.dim && <div className="p-dim"><span>{r.dim}</span></div>}
            <p className={cx("p-rt-sub", `p-rt-sub--${section}`)}>{r.sub}</p>
            <p className="p-room__p">{r.p}</p>
          </div>
          <Art name={r.art} className={cx("p-room__art", `p-room__art--${section}`)} />
          <div>
            <Note kicker="Pick up where you left off" title={note.skill} line={note.line} to={note.to} />
          </div>
        </div>

        {r.filters && (
          <div className="p-room__tools" role="group" aria-label="Show">
            {["all", ...r.filters].map((f) => (
              <button key={f} className="p-chip" type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}>
                {f === "all" ? "All" : f}
              </button>
            ))}
          </div>
        )}

        <div className="p-grid">
          {section === "qa" &&
            QA.filter((s) => filter === "all" || s.group === filter).map((s) => <TitleBlock key={s.id} s={s} />)}
          {section === "dilr" && DILR.map((s, i) => <PuzzleCard key={s.id} s={s} n={i + 1} of={DILR.length} />)}
          {section === "varc" &&
            VARC.filter((s) => filter === "all" || s.group === filter).map((s) => <CatalogueCard key={s.id} s={s} />)}
        </div>
      </div>
    </section>
  );
}
