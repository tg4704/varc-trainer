// The written question bank (MVP_PLAN.md §3.3): QA Shortcuts, DILR Set
// selection and the VARC skills. Find a question, read it with its answer,
// see how students do on it, and switch it off or on. Made-up questions
// (Mental Gym and the like) aren't here: they come from generators.
import { useEffect, useState } from "react";
import { admin } from "../../api.js";
import { Card, CardContent } from "../../components/ui/card.jsx";
import { Button } from "../../components/ui/button.jsx";
import { Input } from "../../components/ui/input.jsx";
import { Select } from "../../components/ui/select.jsx";
import { Flashcards, Pager, QuestionBlock, SECTION, Tabs, ViewSwitch, fmtMs, fmtWhen, pct } from "./gymShared.jsx";

export default function AdminItems() {
  const [skills, setSkills] = useState([]);
  const [skill, setSkill] = useState("");
  const [status, setStatus] = useState("all");
  const [q, setQ] = useState("");
  const [typed, setTyped] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [openId, setOpenId] = useState(null);
  const [view, setView] = useState("cards");
  const [idx, setIdx] = useState(0);
  const [toLast, setToLast] = useState(false); // stepped back past a page's start

  useEffect(() => {
    admin.itemSkills().then((r) => setSkills(r.skills), (e) => setError(e.message));
  }, []);
  function load() {
    setError(null);
    admin.listItems({ skill, q, status, page }).then(setData, (e) => setError(e.message));
  }
  useEffect(load, [skill, q, status, page]); // eslint-disable-line react-hooks/exhaustive-deps
  // a new page: start at its first card, or its last when stepping back
  useEffect(() => {
    if (!data) return;
    setIdx(toLast ? Math.max(0, data.rows.length - 1) : (i) => Math.min(i, Math.max(0, data.rows.length - 1)));
    setToLast(false);
  }, [data]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { setIdx(0); }, [skill, q, status]);

  const pages = data ? Math.max(1, Math.ceil(data.total / data.per)) : 1;
  const options = [
    { value: "", label: "Every skill" },
    ...skills.map((s) => ({ value: s.id, label: `${SECTION[s.section]}: ${s.name} (${s.active}${s.off ? `, ${s.off} off` : ""})` })),
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-foreground">Items</h1>
        <p className="text-sm text-muted-foreground mt-1">
          The written questions. Switching one off takes it out of drills, dailies and Sprints from the next pick; past
          answers keep it. It stays off across restarts until you switch it back on.
        </p>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <div className="w-80 max-w-full">
          <label className="block text-xs text-muted-foreground mb-1" htmlFor="it-skill">Skill</label>
          <Select id="it-skill" value={skill} onChange={(v) => { setSkill(v); setPage(1); }} options={options} />
        </div>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            setQ(typed.trim());
            setPage(1);
          }}
        >
          <div>
            <label className="block text-xs text-muted-foreground mb-1" htmlFor="it-q">Words or item number</label>
            <Input id="it-q" value={typed} onChange={(e) => setTyped(e.target.value)} className="w-56" />
          </div>
          <Button type="submit" size="sm" className="self-end">Search</Button>
        </form>
        <Tabs
          label="Switched on or off"
          value={status}
          onChange={(v) => { setStatus(v); setPage(1); }}
          options={[["all", "All"], ["active", "On"], ["off", "Off"]]}
        />
        <ViewSwitch value={view} onChange={setView} />
      </div>

      {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
      {!data ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : data.rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">No questions match.</p>
      ) : (
        <>
          <p className="text-xs text-muted-foreground">{data.total} questions</p>
          {view === "cards" ? (
            <Flashcards
              label="Questions"
              caption={`Question ${(page - 1) * data.per + idx + 1} of ${data.total}`}
              index={idx}
              count={data.rows.length}
              setIndex={setIdx}
              onEdge={(d) => {
                if (d > 0 && page < pages) { setPage(page + 1); setIdx(0); }
                if (d < 0 && page > 1) { setToLast(true); setPage(page - 1); }
              }}
            >
              {data.rows[idx] && (
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                    <span className="font-mono">#{data.rows[idx].id}</span>
                    <span className="font-semibold text-foreground">{data.rows[idx].skillName}</span>
                    <span>{data.rows[idx].difficulty}</span>
                    {data.rows[idx].pyqRef && <span>{data.rows[idx].pyqRef}</span>}
                    {data.rows[idx].flags > 0 && <span className="font-semibold text-amber-400">{data.rows[idx].flags} open reports</span>}
                    {!data.rows[idx].active && <span className="text-destructive font-semibold">Off</span>}
                  </div>
                  <ItemDetail key={data.rows[idx].id} id={data.rows[idx].id} onChanged={load} />
                </div>
              )}
            </Flashcards>
          ) : (
          <div className="space-y-2">
            {data.rows.map((r) => (
              <Card key={r.id} className={r.active ? "" : "opacity-70"}>
                <CardContent className="py-3 space-y-2">
                  <div className="flex flex-wrap items-start gap-x-4 gap-y-1">
                    <span className="text-xs font-mono text-muted-foreground pt-0.5">#{r.id}</span>
                    <p className="flex-1 min-w-[16rem] text-sm text-foreground line-clamp-2">{r.text || <em>No text</em>}</p>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                      <span>{r.skillName}</span>
                      <span>{r.difficulty}</span>
                      <span>{r.reps ? `${r.reps} answers, ${pct(r.right, r.reps)} right` : "Not answered yet"}</span>
                      {r.flags > 0 && <span className="font-semibold text-amber-400">{r.flags} open reports</span>}
                      {r.pyqRef && <span>{r.pyqRef}</span>}
                      {!r.active && <span className="text-destructive font-semibold">Off</span>}
                    </div>
                    <Button size="sm" variant="outline" onClick={() => setOpenId(openId === r.id ? null : r.id)} aria-expanded={openId === r.id}>
                      {openId === r.id ? "Close" : "Open"}
                    </Button>
                  </div>
                  {openId === r.id && <ItemDetail id={r.id} onChanged={load} />}
                </CardContent>
              </Card>
            ))}
          </div>
          )}
        </>
      )}
      <Pager page={page} pages={pages} setPage={setPage} />
    </div>
  );
}

function ItemDetail({ id, onChanged }) {
  const [d, setD] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  function load() {
    admin.getItem(id).then(setD, (e) => setError(e.message));
  }
  useEffect(load, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  async function toggle() {
    setBusy(true);
    setError(null);
    try {
      await admin.setItemActive(id, !d.item.active);
      load();
      onChanged();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  if (error) return <p className="text-sm text-destructive">{error}</p>;
  if (!d) return <p className="text-sm text-muted-foreground">Loading…</p>;
  const { item, stats, flags } = d;
  const p = item.prompt || {};
  return (
    <div className="border-t border-border pt-3 space-y-3">
      {Array.isArray(p.sentences) && (
        <ol className="list-decimal pl-6 text-sm text-foreground space-y-0.5">
          {p.sentences.map((t, i) => <li key={i}>{t}</li>)}
        </ol>
      )}
      {p.passage && <p className="text-sm text-muted-foreground whitespace-pre-wrap">{p.passage}</p>}
      <QuestionBlock q={{ text: item.text, options: p.options, answerText: item.answerText, explanation: item.explanation }} open />
      <p className="text-xs text-muted-foreground">
        {item.format} question, {item.source.replace("_", " ")}
        {item.seedKey ? `, loaded from the code as ${item.seedKey}` : ""}.{" "}
        {stats.reps ? `${stats.reps} answers, ${pct(stats.right, stats.reps)} right, median ${fmtMs(stats.medianMs)}.` : "Nobody has answered it yet."}
        {!item.active && item.turnedOffAt && ` Switched off ${fmtWhen(item.turnedOffAt)}${item.turnedOffBy ? ` by ${item.turnedOffBy}` : ""}.`}
      </p>
      {flags.length > 0 && (
        <div className="space-y-1">
          <h3 className="text-sm font-semibold text-foreground">Reports</h3>
          <ul className="text-sm text-muted-foreground space-y-1">
            {flags.map((f) => (
              <li key={f.id}>
                {f.reason}{f.note ? `: "${f.note}"` : ""} ({f.from}, {fmtWhen(f.createdAt)}, {f.status === "open" ? "open" : f.resolution || "dealt with"})
              </li>
            ))}
          </ul>
        </div>
      )}
      <Button size="sm" variant={item.active ? "destructive" : "default"} disabled={busy} onClick={toggle}>
        {item.active ? "Switch it off" : "Switch it back on"}
      </Button>
    </div>
  );
}
