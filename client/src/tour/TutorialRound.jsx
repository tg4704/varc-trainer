// /tour/practice: the practice round in the walkthrough (R0, MVP_PLAN.md §13
// item 2). Five QA questions that need a moment's thought, played like a
// drill, checked here in the browser and never saved: no reps, no points, no
// streak. At the end it hands back to the tour.
import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import PageMeta from "../components/PageMeta.jsx";
import { Button, cx } from "../paper/ui.jsx";
import { Mcq, Tita } from "../screens/drill/DrillPage.jsx";
import { startTour } from "./Tour.jsx";

const PAR = 45;

const QUESTIONS = [
  {
    format: "mcq",
    text: "A price goes up by 20%, then down by 20%. Where does it end up?",
    options: ["Back where it started", "4% lower", "4% higher", "2% lower"],
    answer: 1,
    working: "Write each change as a multiplier: 1.2 × 0.8 = 0.96. So it ends 4% lower.",
  },
  {
    format: "tita-number",
    text: "What is 47²?",
    answer: 2209,
    working: "47 is 50 − 3, so 47² = 2500 − 2 × 50 × 3 + 9 = 2500 − 300 + 9 = 2209.",
  },
  {
    format: "mcq",
    text: "Which is bigger, 3/7 or 5/12?",
    options: ["3/7", "5/12", "They're equal", "Can't tell without a calculator"],
    answer: 0,
    working: "Cross-multiply: 3 × 12 = 36 and 5 × 7 = 35. 36 is bigger, so 3/7 is bigger.",
  },
  {
    format: "tita-number",
    text: "A number goes up by 25%. By what percent must it come down to get back to where it started?",
    suffix: "%",
    answer: 20,
    working: "Going up 25% is × 5/4. To undo it, × 4/5, which is a 20% cut.",
  },
  {
    format: "mcq",
    text: "Is 221 a prime number?",
    options: ["Yes", "No"],
    answer: 1,
    working: "221 = 225 − 4 = 15² − 2² = 13 × 17. So it isn't prime.",
  },
];

const fmtClock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export default function TutorialRound() {
  const navigate = useNavigate();
  const location = useLocation();
  const resume = location.state?.resume || { name: "full", step: 0 };
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState(null);
  const [typed, setTyped] = useState("");
  const [res, setRes] = useState(null);
  const [score, setScore] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [done, setDone] = useState(false);
  const inputRef = useRef(null);
  const started = useRef(performance.now());
  const item = QUESTIONS[idx];
  const checked = !!res;

  useEffect(() => {
    if (checked || done) return;
    started.current = performance.now();
    setElapsed(0);
    const t = setInterval(() => setElapsed((performance.now() - started.current) / 1000), 500);
    return () => clearInterval(t);
  }, [idx, checked, done]);

  const q = {
    token: `tour-${idx}`,
    format: item.format,
    prompt: { text: item.text, options: item.options, suffix: item.suffix },
  };

  function check(answer) {
    const correct = item.format === "mcq" ? answer === item.answer : Number(String(answer).replace(/,/g, "")) === item.answer;
    if (correct) setScore((n) => n + 1);
    setRes({ correct, answer: { index: item.answer }, answerText: String(item.answer) });
  }

  function next() {
    if (idx + 1 >= QUESTIONS.length) return setDone(true);
    setIdx(idx + 1);
    setPicked(null);
    setTyped("");
    setRes(null);
  }

  function backToTour() {
    startTour(resume.name, resume.step);
  }

  if (done) {
    return (
      <div className="p-drill p-drill--solo p-tutor">
        <PageMeta title="Practice round · Graspr" />
        <div className="p-qsheet">
          <p className="p-tutor__k">Practice round</p>
          <h1 className="p-qtext">{score} of {QUESTIONS.length} right.</h1>
          <p>
            That's how every round works: a question, your answer, then the working. A real round has 10 questions, and
            doing well opens the next level of the skill. This one was only practice, so nothing was saved.
          </p>
          <p style={{ marginTop: 20 }}>
            <Button onClick={backToTour}>Carry on with the tour</Button>{" "}
            <Button variant="line" onClick={() => navigate("/qa")}>Stop here</Button>
          </p>
        </div>
      </div>
    );
  }

  const ok = res?.correct;
  return (
    <>
      <PageMeta title="Practice round · Graspr" />
      <div className="p-drillbar">
        <span className="p-drillbar__name">Practice round</span>
        <span className="p-drillbar__lv">Doesn't count</span>
        <span className="p-drillbar__n"><span className="p-hide-sm">Question </span>{idx + 1} of {QUESTIONS.length}</span>
      </div>
      <div className="p-parline" aria-label={`${fmtClock(elapsed)} on this question. Par is ${PAR} seconds.`}>
        <span aria-hidden="true">{fmtClock(elapsed)}</span>
        <div className="p-parline__track" aria-hidden="true">
          <div className="p-parline__fill" style={{ width: `${Math.min(100, (elapsed / PAR) * 75)}%` }} />
          <div className="p-parline__par" />
        </div>
        <span aria-hidden="true">par 0:45</span>
      </div>
      {idx === 0 && !checked && (
        <p className="p-tutor__tip">The line above fills as you think. The mark on it is par, the time to aim for. Take as long as you need here.</p>
      )}
      <div className="p-drill p-drill--solo">
        <div className="p-qsheet">
          {item.format === "mcq" ? (
            <>
              <Mcq q={q} picked={picked} setPicked={setPicked} res={res} phase={checked ? "checked" : "answering"} guest={false} />
              {!checked && (
                <div className="p-qactions">
                  <Button disabled={picked === null} onClick={() => check(picked)}>Check</Button>
                </div>
              )}
            </>
          ) : (
            <Tita q={q} typed={typed} setTyped={setTyped} res={res} phase={checked ? "checked" : "answering"} inputRef={inputRef} onSubmit={() => check(typed)} />
          )}
          {checked && (
            <div className="p-feedback" role="status">
              <p className={cx("p-feedback__v", ok ? "ok" : "bad")}>{ok ? "Right." : "Not quite."}</p>
              <p>
                {item.format === "tita-number" && !ok && <>The answer is <b>{item.answer}</b>. </>}
                {item.working}
              </p>
              <p style={{ marginTop: 20 }}>
                <Button onClick={next}>{idx + 1 === QUESTIONS.length ? "See how you did" : "Next question"}</Button>
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
