// / : for guests, the landing page (MVP_PLAN.md §3.17): what Graspr is, one
// question to try on the spot, one torn band per section with some of its
// skill cards, then how a skill works. Phones get a shorter cut of it.
// Someone who's logged in gets their own page instead (Desk.jsx).
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Flame from "../../paper/Flame.jsx";
import PageMeta from "../../components/PageMeta.jsx";
import { useToday } from "../../paper/PaperLayout.jsx";
import { Band, Button, Icon, Stamp, Torn, cx } from "../../paper/ui.jsx";
import { Tick, Ring } from "../../paper/marks.jsx";
import * as api from "../../api.js";
import { useSkills, useViewer } from "../data.js";
import { TitleBlock, PuzzleCard, CatalogueCard, goPath } from "../rooms/cards.jsx";
import Desk from "./Desk.jsx";

// The cards shown in each band: the playable ones first.
const BAND = {
  qa: ["qa-squares", "qa-primes", "qa-trick-mul"],
  dilr: ["dilr-translate", "dilr-grid"],
  varc: ["varc-main-point", "varc-inference"],
};

// The example card in "Every skill works the same way". It's a drawing of a
// card, not anyone's real progress.
const EXAMPLE = {
  id: "qa-squares",
  name: "Squares and roots",
  group: "Mental Gym",
  kind: "levelled",
  stats: { playable: true, state: "progress", par: 4, unlocked: 2, last10: [1, 1, 0, 1, 1, 1, 0, 1] },
};

const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

export default function Home() {
  const viewer = useViewer();
  // a saved login is nearly always still good, so don't flash the landing
  // page while it's checked
  if (viewer.kind === "user" || (viewer.loading && api.getToken())) return <Desk viewer={viewer} />;
  return <Landing />;
}

function Landing() {
  const { openToday } = useToday();
  const { data } = useSkills();
  const byId = new Map((data?.skills || []).map((x) => [x.id, x]));
  const pick = (section) => BAND[section].map((id) => byId.get(id)).filter(Boolean);
  const dilrAll = (data?.skills || []).filter((x) => x.section === "dilr");
  // counts come from the skill list, so the copy can't drift from it again
  const count = (section) => (data?.skills || []).filter((x) => x.section === section).length || COUNTS[section];
  // a guest who's already practised gets their skill back as the main button
  const last = Object.values(data?.resume || {}).filter(Boolean).sort((a, b) => new Date(b.at) - new Date(a.at))[0];
  const lastSkill = last && byId.get(last.skillId);
  return (
    <>
      <PageMeta
        title="Graspr · Train the small skills CAT is made of"
        description="Short drills for CAT QA, DILR and VARC. Each one trains a single move until it's automatic. Free, and you can start without an account."
      />
      <section className="p-hero" aria-labelledby="hero-h">
        <div>
          <h1 className="p-hero__h p-f-h" id="hero-h">Train the<br /> small skills<br /> CAT is made of.</h1>
          <p className="p-hero__sub">
            Most CAT questions come down to a few small moves, like turning a percent change into a multiplier or spotting
            the clue that pins down a puzzle. Graspr gives each one a short drill, and you repeat it until it's automatic.
          </p>
          <div className="p-hero__cta">
            {lastSkill ? (
              <Button to={goPath(lastSkill)}>Carry on with {last.name}</Button>
            ) : (
              <Button to="/drill/qa-squares">Try a one-minute round</Button>
            )}
            <Button variant="line" onClick={() => scrollTo("rooms")}>See the skills</Button>
          </div>
          <p className="p-hero__small">
            {lastSkill ? "Log in when you like, and your progress comes with you." : "Ten squares and roots, with the answers. It's free and you don't need an account."}
          </p>
        </div>
        <div className="p-hero__art">
          <Collage />
        </div>
      </section>

      <div id="rooms">
        <Band seed={23} className="p-band p-band--qa p-graph" aria-labelledby="b-qa">
          <div className="p-band__in">
            <div>
              <h2 className="p-rt p-rt--qa" id="b-qa">QA</h2>
              <div className="p-dim"><span>22 questions, 40 minutes</span></div>
              <p className="p-rt-sub p-rt-sub--qa">Quantitative Aptitude</p>
              <p className="p-band__p">
                {count("qa")} skills in two groups. Mental Gym builds speed with numbers, like squaring two-digit numbers in
                your head. Shortcuts covers 17 tricks that past CAT papers reward, practised on past questions.
              </p>
              <Button variant="ink" to="/qa">See all {count("qa")} QA skills</Button>
            </div>
            <div className="p-band__items">
              {pick("qa").map((s) => <TitleBlock key={s.id} s={s} />)}
            </div>
          </div>
        </Band>

        <Band seed={41} className="p-band p-band--dilr p-manila" aria-labelledby="b-dilr">
          <div className="p-band__in">
            <div>
              <h2 className="p-rt p-rt--dilr" id="b-dilr">DILR</h2>
              <p className="p-rt-sub p-rt-sub--dilr">Data Interpretation &amp; Logical Reasoning</p>
              <p className="p-band__p">
                {count("dilr")} skills, meant to be done in order. You start by turning one clue into a rule, and the puzzles
                grow from there to the size of a real CAT set.
              </p>
              <Button variant="ink" to="/dilr">See the {count("dilr")} DILR skills</Button>
            </div>
            <div className="p-band__items">
              <div className="p-grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))" }}>
                {pick("dilr").map((s) => (
                  <PuzzleCard key={s.id} s={s} n={dilrAll.findIndex((x) => x.id === s.id) + 1} of={dilrAll.length} />
                ))}
              </div>
            </div>
          </div>
        </Band>

        <Band seed={57} className="p-band p-band--varc p-page" aria-labelledby="b-varc">
          <div className="p-band__in">
            <div>
              <h2 className="p-rt p-rt--varc" id="b-varc">VARC</h2>
              <p className="p-rt-sub p-rt-sub--varc">Verbal Ability &amp; Reading Comprehension</p>
              <p className="p-band__p">
                {count("varc")} skills, most of them about reading, such as finding a paragraph's main point or spotting the
                trap in an option. Para jumbles and vocabulary have skills of their own.
              </p>
              <Button variant="ink" to="/varc">See the {count("varc")} VARC skills</Button>
            </div>
            <div className="p-band__items">
              <div className="p-grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))" }}>
                {pick("varc").map((s) => <CatalogueCard key={s.id} s={s} />)}
              </div>
            </div>
          </div>
        </Band>

        <Band seed={83} id="how" className="p-how p-recycled" edge="rgba(250, 249, 244, .95)" aria-labelledby="how-h">
          <div className="p-how__in">
            <div>
              <h2 className="p-h-display p-f-h" id="how-h">Every skill works<br /> the same way.</h2>
              <ol className="p-steps">
                {STEPS.map(([h, p], i) => (
                  <li key={h} className="p-step">
                    <span className="p-step__n" aria-hidden="true">
                      {i + 1}
                      <svg viewBox="0 0 100 64" preserveAspectRatio="none"><use href="#i-ring" /></svg>
                    </span>
                    <div><h3>{h}</h3><p>{p}</p></div>
                  </li>
                ))}
              </ol>
            </div>
            <div className="p-drawing" aria-label="An example skill card with notes">
              <p className="p-callout p-co-par">
                the time<br />to beat
                <svg viewBox="0 0 30 100" aria-hidden="true"><path d="M4 2c10 22 14 52 12 88M10 80l6 9 6-8" /></svg>
              </p>
              <p className="p-callout p-co-level">
                five levels, each<br />a bit harder
                <svg viewBox="0 0 30 112" aria-hidden="true"><path d="M6 2c12 26 14 58 10 98M9 92l7 9 6-8" /></svg>
              </p>
              <TitleBlock s={EXAMPLE} />
              <p className="p-callout p-co-last">
                your last ten answers.<br />8 right opens the next level
                <svg viewBox="0 0 40 124" aria-hidden="true"><path d="M36 120C20 104 12 64 14 10M8 18l6-9 7 8" /></svg>
              </p>
            </div>
          </div>
          <div className="p-aside-daily">
            <Flame streak={7} still />
            <p>
              There's also a daily set: one question from each section, the same for everyone. The button with
              the flame at the top opens it. Finish all three on a day and your streak goes up.
            </p>
            <Button className="p-aside-daily__go" data-open-daily onClick={openToday}>Open today's set</Button>
          </div>
        </Band>
      </div>

      <footer className="p-foot p-recycled">
        <button className="p-foot__big p-f-h" type="button" onClick={() => scrollTo("rooms")}><span>Pick a skill</span></button>
        <div className="p-foot__row">
          <span>Graspr, for CAT aspirants</span>
          <Link to="/privacy">Privacy</Link>
          <Link to="/terms">Terms</Link>
          <Link to="/cookies">Cookies</Link>
        </div>
      </footer>
    </>
  );
}

const COUNTS = { qa: 29, dilr: 10, varc: 14 };

const STEPS = [
  ["Learn the move", "A short card shows when to use it and how, with a worked example."],
  ["Drill it against par", "Short rounds, and each question has a time to aim for. Going over costs you nothing. It only holds back your next level."],
  ["Level up", "Get 8 of your last 10 right, at par or faster, and a harder level opens. Most skills have five."],
  ["Master it", "Your progress page shows which skills are done and which still need work."],
];

// Three pieces of paper dropped onto the desk: a QA sheet you can answer,
// a DILR puzzle cut-out and a page from a book with the turn circled.
// Drawn at 630 x 660 and scaled down to fit narrower columns.
function Collage() {
  const wrap = useRef(null);
  const [scale, setScale] = useState(1);
  // a phone gets just the question, at a size you can tap
  const small = scale < 0.8;
  useLayoutEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const fit = () => el.clientWidth && setScale(Math.min(1, el.clientWidth / 630));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  if (small) {
    return (
      <div className="p-collage-one" ref={wrap}>
        <Torn sides="top,right" amp={9} seed={7} className="p-sheet-a p-graph">
          <MiniDrill />
        </Torn>
      </div>
    );
  }
  return (
    <div className="p-collage-wrap" ref={wrap} style={{ height: Math.ceil(660 * scale) }}>
      <div className="p-collage" style={{ transform: scale < 1 ? `scale(${scale})` : undefined }}>
        <div className="p-piece p-piece--a" style={{ "--r": "-4.5deg", "--d": ".05s" }}>
          <Torn sides="top,right" amp={9} seed={7} className="p-sheet-a p-graph">
            <MiniDrill />
          </Torn>
          <span className="p-tape" style={{ "--tr": "-7deg", left: 118, top: -14 }} />
        </div>

        <div className="p-piece p-piece--b" style={{ "--r": "3.5deg", "--d": ".22s" }}>
          <div className="p-icard p-dots p-cutout">
            <Icon name="scissors" className="p-cutout__sc" />
            <p className="p-icard__head"><span>Clue 3 of 5</span><span>Arrangements</span></p>
            <p className="p-icard__lines">Asha sits at one end.<br />Ben is not next to Asha.<br />Chitra sits in the middle.</p>
            <div className="p-seats" aria-label="Seats one to five: Asha, empty, Chitra, empty, empty">
              {["A", "", "C", "", ""].map((x, i) => <span key={i} className="p-seat">{x}</span>)}
            </div>
            <Stamp>Solved</Stamp>
          </div>
          <svg className="p-clip" style={{ left: 150, top: -22 }} viewBox="0 0 22 62" aria-hidden="true">
            <path d="M7 22V8.5a4 4 0 0 1 8 0V46a6.5 6.5 0 0 1-13 0V14" fill="none" stroke="#7D838B" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M7.6 22V9a3.4 3.4 0 0 1 3.4-3.4" fill="none" stroke="#C9CED4" strokeWidth=".9" strokeLinecap="round" />
          </svg>
        </div>

        <div className="p-piece p-piece--c" style={{ "--r": "-2deg", "--d": ".38s" }}>
          <Torn sides="bottom,left" amp={10} seed={19} className="p-sheet-c p-page">
            <p className="p-folio">47</p>
            <p className="p-book">
              For most of the last century, economists treated attention as if it cost nothing.{" "}
              <span className="p-ring">Yet<svg aria-hidden="true"><use href="#i-ring" /></svg></span> every hour spent on
              one screen is an hour taken from another, and the companies that sell our hours understand this better than
              we do.
            </p>
            <p className="p-pencil p-marg">the<br />turn</p>
          </Torn>
          <span className="p-tape" style={{ "--tr": "6deg", left: -22, top: 20, width: 84 }} />
        </div>
      </div>
    </div>
  );
}

// The hero's QA sheet is a real one-question drill.
function MiniDrill() {
  const [picked, setPicked] = useState(null);
  const answered = picked !== null;
  return (
    <>
      <div className="p-sheet-head"><span className="p-qa-mark">QA</span><span>Prime or not?</span><span className="p-par">par 3s</span></div>
      <p className="p-mini-q"><span className="p-big">91</span>Is it a prime number?</p>
      <div className="p-mini-opts" role="group" aria-label="Your answer">
        {["prime", "not"].map((a) => (
          <button
            key={a}
            className={cx("p-mini-opt", answered && a === "not" && "is-right")}
            type="button"
            disabled={answered}
            onClick={() => setPicked(a)}
          >
            {a === "prime" ? "Prime" : "Not prime"}
            {answered && a === "not" && <Tick fresh className="p-m-tick" />}
            {picked === "prime" && a === "prime" && <Ring fresh />}
          </button>
        ))}
      </div>
      {answered && (
        <p className="p-pencil p-mini-note" role="status">
          91 = 7 × 13<small>It's odd and doesn't end in 5, which is why it looks prime.</small>
        </p>
      )}
    </>
  );
}

