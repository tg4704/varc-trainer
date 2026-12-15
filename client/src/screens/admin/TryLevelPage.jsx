// /admin/try : for admins, questions made by code at any skill and level,
// shown exactly as students see them (the drill's own question parts).
// Answer one to check it, or show the answer and the working straight away.
// Nothing here is saved: no reps, points or progress (routes/adminGym.js).
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import PageMeta from "../../components/PageMeta.jsx";
import { BackButton, Button, cx } from "../../paper/ui.jsx";
import { admin } from "../../api.js";
import { fmtPar, SECTION_LABEL } from "../data.js";
import { QHead, Mcq, Tita, YesNo, Working } from "../drill/DrillPage.jsx";
import { Multi, Buckets, Pick, Tap, Sequence } from "../drill/sets.jsx";

const PAPER = { qa: "p-graph", dilr: "p-manila", varc: "p-page" };
const COUNTS = [1, 5, 10];

export default function TryLevelPage() {
  const [params, setParams] = useSearchParams();
  const [skills, setSkills] = useState(null);
  const [error, setError] = useState(null);
  const [batch, setBatch] = useState(null);
  const [busy, setBusy] = useState(false);
  const [run, setRun] = useState(0); // keys the cards, so a new batch starts blank

  // a skill in the address that isn't one made by code falls back to the first
  const asked = params.get("skill");
  const skillId = (skills?.some((s) => s.id === asked) ? asked : skills?.[0]?.id) || "";
  const level = Math.min(5, Math.max(1, Number(params.get("level")) || 1));
  const count = COUNTS.includes(Number(params.get("n"))) ? Number(params.get("n")) : 5;
  const skill = skills?.find((s) => s.id === skillId);
  const section = skill?.section || "qa";

  useEffect(() => {
    admin.generatedSkills().then((r) => setSkills(r.skills), (e) => setError(e.message));
  }, []);

  const set = (k, v) => {
    const next = new URLSearchParams(params);
    next.set(k, String(v));
    if (!next.get("skill") && skillId) next.set("skill", skillId);
    setParams(next, { replace: true });
  };

  async function make() {
    if (!skillId) return;
    setBusy(true);
    setError(null);
    try {
      setBatch(await admin.generate(skillId, level, count));
      setRun((r) => r + 1);
    } catch (e) {
      setError(e.message || "The questions didn't load.");
    } finally {
      setBusy(false);
    }
  }
  // a new skill, level or count: a fresh batch
  useEffect(() => { if (skillId) make(); }, [skillId, level, count]); // eslint-disable-line react-hooks/exhaustive-deps

  const bySection = ["qa", "dilr", "varc"].map((sec) => [sec, (skills || []).filter((s) => s.section === sec)]);

  return (
    <section className={PAPER[section]} aria-labelledby="try-h" style={{ minHeight: "calc(100vh - 68px)" }}>
      <PageMeta title="Try a level · Admin · Graspr" description="Questions made by code, as students see them." />
      <div className="p-drillbar">
        <BackButton to="/admin" lead="Back to">Admin</BackButton>
        <span className="p-drillbar__name" id="try-h">Try a level</span>
      </div>
      <div className="p-drill p-drill--solo">
        <div className="p-qsheet p-try__ctl">
          <p className="p-qhint" style={{ marginTop: 0 }}>
            Questions made by code, shown the way students see them. Answer one to check it, or show its answer. Nothing
            here is saved.
          </p>
          <div className="p-try__row">
            <label className="p-try__lbl" htmlFor="try-skill">Skill</label>
            <select id="try-skill" className="p-try__sel" value={skillId} onChange={(e) => set("skill", e.target.value)} disabled={!skills}>
              {bySection.map(([sec, list]) =>
                list.length ? (
                  <optgroup key={sec} label={SECTION_LABEL[sec]}>
                    {list.map((s) => <option key={s.id} value={s.id}>{s.group && s.group !== SECTION_LABEL[sec] ? `${s.group}: ` : ""}{s.name}</option>)}
                  </optgroup>
                ) : null
              )}
            </select>
          </div>
          <div className="p-try__row" role="group" aria-label="Level">
            <span className="p-try__lbl">Level</span>
            {[1, 2, 3, 4, 5].map((l) => (
              <button key={l} type="button" className="p-chip" aria-pressed={level === l} onClick={() => set("level", l)}>
                {l}{skill ? <span className="p-try__par"> · par {fmtPar(skill.pars[l - 1])}</span> : null}
              </button>
            ))}
          </div>
          {skill?.written && (
            <p className="p-qhint">
              Written sets, not made by code. This level has {skill.writtenCounts[level - 1]} of them, all shown below.
            </p>
          )}
          {!skill?.written && <div className="p-try__row" role="group" aria-label="How many">
            <span className="p-try__lbl">How many</span>
            {COUNTS.map((c) => (
              <button key={c} type="button" className="p-chip" aria-pressed={count === c} onClick={() => set("n", c)}>{c}</button>
            ))}
            <Button size="sm" onClick={make} disabled={busy || !skillId}>{busy ? "Making…" : "Make new ones"}</Button>
          </div>}
          {error && <p className="p-err" role="alert">{error}</p>}
        </div>

        {batch?.items.map((it, i) => (
          <Card key={`${run}:${it.seed ?? it.key}`} n={i + 1} of={batch.items.length} item={it} batch={batch} />
        ))}
      </div>
    </section>
  );
}

// One question, playable, with its own answer and working.
function Card({ n, of, item, batch }) {
  const q = { token: String(item.seed ?? item.key), format: item.format, prompt: item.prompt, rapid: batch.rapid };
  const [phase, setPhase] = useState("answering");
  const [res, setRes] = useState(null);
  const [picked, setPicked] = useState(null);
  const [typed, setTyped] = useState("");
  const [said, setSaid] = useState(null);
  const [shown, setShown] = useState(false);
  const [err, setErr] = useState(null);
  const inputRef = useRef(null);
  const checked = phase === "checked";

  async function submit(response) {
    if (phase !== "answering") return;
    setPhase("checking");
    setErr(null);
    try {
      const ref = batch.written ? { key: item.key } : { seed: item.seed };
      setRes(await admin.checkGenerated({ skillId: batch.skillId, level: batch.level, ...ref, response }));
      setPhase("checked");
    } catch (e) {
      setErr(e.message || "That didn't check.");
      setPhase("answering");
    }
  }
  function again() {
    setPhase("answering");
    setRes(null);
    setPicked(null);
    setTyped("");
    setSaid(null);
  }

  return (
    <article className="p-qsheet p-try__card" aria-label={`Question ${n} of ${of}`}>
      <p className="p-try__meta">
        Question {n} of {of} · level {batch.level} · par {fmtPar(batch.par)} · {batch.written ? `written set ${item.key}` : `seed ${item.seed}${item.key ? ` · ${item.key}` : ""}`}
      </p>
      <QHead key={`h${q.token}`} prompt={q.prompt} />
      {q.format === "mcq" && <Mcq q={q} picked={picked} setPicked={setPicked} res={res} phase={phase} guest={false} />}
      {q.format === "pick" && <Pick key={`a${q.token}${phase === "answering"}`} q={q} res={res} phase={phase} guest={false} onSubmit={submit} />}
      {q.format === "multi" && <Multi key={`a${q.token}${phase === "answering"}`} q={q} res={res} phase={phase} guest={false} onSubmit={submit} />}
      {q.format === "buckets" && <Buckets key={`a${q.token}${phase === "answering"}`} q={q} res={res} phase={phase} guest={false} onSubmit={submit} />}
      {q.format === "tap" && <Tap key={`a${q.token}${phase === "answering"}`} q={q} res={res} phase={phase} guest={false} onSubmit={submit} />}
      {q.format === "sequence" && <Sequence key={`a${q.token}${phase === "answering"}`} q={q} res={res} phase={phase} onSubmit={submit} />}
      {q.format === "tita-number" && (
        <Tita q={q} typed={typed} setTyped={setTyped} res={res} phase={phase} inputRef={inputRef} onSubmit={() => submit({ value: typed })} />
      )}
      {q.format === "yes-no" && <YesNo q={q} said={said} res={res} phase={phase} onSay={(v) => { setSaid(v); submit({ yes: v }); }} />}
      {q.format === "mcq" && !checked && (
        <div className="p-qactions">
          <Button disabled={picked === null || phase !== "answering"} onClick={() => submit({ index: picked })}>
            {phase === "checking" ? "Checking…" : "Check"}
          </Button>
        </div>
      )}
      {err && <p className="p-err" role="alert">{err}</p>}

      {checked && (
        <div className="p-feedback" role="status">
          <p className={cx("p-feedback__v", res.correct ? "ok" : "bad")}>{res.correct ? "Right." : "Not quite."}</p>
          <p>
            {!res.correct && res.answerText && <>The answer is <b>{res.answerText}</b>. </>}
            <Working parts={res.explanation} />
          </p>
          <p><Button size="sm" variant="line" onClick={again}>Try it again</Button></p>
        </div>
      )}
      {!checked && (
        <div className="p-try__reveal">
          <Button size="sm" variant="line" onClick={() => setShown((v) => !v)} aria-expanded={shown}>
            {shown ? "Hide the answer" : "Show the answer"}
          </Button>
          {shown && (
            <p className="p-try__ans">
              {item.answerText && <>The answer is <b>{item.answerText}</b>. </>}
              <Working parts={item.explanation} />
            </p>
          )}
        </div>
      )}
    </article>
  );
}
