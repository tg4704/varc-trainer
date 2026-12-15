// The Weekly Sprints (MVP_PLAN.md §3.12): the coming Sunday's 12 questions,
// which can be swapped one at a time until it opens, and every past Sprint
// with its questions, answers and the people who sat it.
import { useEffect, useState } from "react";
import { admin } from "../../api.js";
import { Card, CardContent } from "../../components/ui/card.jsx";
import { Button } from "../../components/ui/button.jsx";
import { Flashcards, QuestionBlock, SECTION, ViewSwitch, fmtDay, fmtMs, fmtWhen, pct } from "./gymShared.jsx";

const STATE = { upcoming: "Not open yet", open: "Open now", closed: "Closed" };

export default function AdminSprints() {
  const [list, setList] = useState(null);
  const [error, setError] = useState(null);
  const [openId, setOpenId] = useState(null);

  function load() {
    setError(null);
    admin.listSprints().then(setList, (e) => setError(e.message));
  }
  useEffect(load, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-foreground">Sprints</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Every Sunday, 12 questions for everyone. A Sprint's set is made the first time it's needed. Until it opens you
          can swap any question for another from the same skill; swapping saves the set as it stands.
        </p>
      </div>
      {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
      {!list ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : (
        <>
          {list.upcoming && (
            <Card>
              <CardContent className="pt-4 space-y-3">
                <div className="flex flex-wrap items-baseline gap-3">
                  <h2 className="font-semibold text-foreground">{fmtDay(list.upcoming.date)}</h2>
                  <span className="text-xs text-muted-foreground">Planned, not saved yet</span>
                </div>
                <ol className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-1 text-sm">
                  {list.upcoming.items.map((it) => (
                    <li key={it.i} className="text-foreground">
                      <span className="text-muted-foreground tabular-nums">{it.i + 1}.</span> {SECTION[it.section]}: {it.name}
                    </li>
                  ))}
                </ol>
                <SwapFirst date={list.upcoming.date} onSaved={(d) => { load(); setOpenId(d.sprint.id); }} />
              </CardContent>
            </Card>
          )}
          {list.list.length === 0 && !list.upcoming && <p className="text-sm text-muted-foreground">No Sprints yet.</p>}
          <div className="space-y-3">
            {list.list.map((s) => (
              <Card key={s.id}>
                <CardContent className="pt-4 space-y-3">
                  <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                    <h2 className="font-semibold text-foreground">{fmtDay(s.date)}</h2>
                    <span className={`text-xs ${s.state === "open" ? "font-semibold text-emerald-400" : "text-muted-foreground"}`}>{STATE[s.state]}</span>
                    <span className="text-xs text-muted-foreground">
                      {s.entries} started, {s.submitted} handed in
                      {s.avgScore != null ? `, average ${s.avgScore}, top ${s.topScore}` : ""}
                    </span>
                    <Button size="sm" variant="outline" onClick={() => setOpenId(openId === s.id ? null : s.id)} aria-expanded={openId === s.id}>
                      {openId === s.id ? "Hide the questions" : s.state === "upcoming" ? "See the 12 questions (you can still swap them)" : "See the 12 questions"}
                    </Button>
                  </div>
                  {openId === s.id && <SprintDetail id={s.id} date={s.date} onChanged={load} />}
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// The coming Sunday's set before it's saved: swapping a place saves the
// set with the new question in it, and then it opens like any other.
function SwapFirst({ date, onSaved }) {
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState(null);
  const [show, setShow] = useState(false);
  if (!show) {
    return <Button size="sm" variant="outline" onClick={() => setShow(true)}>Swap a question</Button>;
  }
  return (
    <div className="space-y-2">
      <p className="text-xs text-muted-foreground">Pick the place to swap. This saves the Sunday's set with the new question in it.</p>
      <div className="flex flex-wrap gap-2">
        {Array.from({ length: 12 }, (_, i) => (
          <Button
            key={i}
            size="sm"
            variant="outline"
            disabled={busy !== null}
            onClick={async () => {
              setBusy(i);
              setError(null);
              try {
                onSaved(await admin.swapSprintItem(date, i));
              } catch (e) {
                setError(e.message);
                setBusy(null);
              }
            }}
          >
            {i + 1}
          </Button>
        ))}
      </div>
      {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
    </div>
  );
}

function SprintDetail({ id, date, onChanged }) {
  const [d, setD] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(null);
  const [view, setView] = useState("cards");
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    admin.getSprint(id).then(setD, (e) => setError(e.message));
  }, [id]);

  async function swap(i) {
    setBusy(i);
    setError(null);
    try {
      setD(await admin.swapSprintItem(date, i));
      onChanged();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(null);
    }
  }

  if (error && !d) return <p className="text-sm text-destructive">{error}</p>;
  if (!d) return <p className="text-sm text-muted-foreground">Loading…</p>;
  const upcoming = d.sprint.state === "upcoming";
  const closed = d.sprint.state === "closed";
  return (
    <div className="border-t border-border pt-3 space-y-4">
      {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
      <ViewSwitch value={view} onChange={setView} />
      {view === "cards" ? (
        <Flashcards label="Question" index={idx} count={d.items.length} setIndex={setIdx}>
          <SprintItem it={d.items[idx]} big upcoming={upcoming} closed={closed} busy={busy} swap={swap} />
        </Flashcards>
      ) : (
        <div className="grid lg:grid-cols-2 gap-3">
          {d.items.map((it) => (
            <div key={it.i} className="rounded-md border border-border p-3">
              <SprintItem it={it} upcoming={upcoming} closed={closed} busy={busy} swap={swap} />
            </div>
          ))}
        </div>
      )}
      {d.entries.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[560px]">
            <thead>
              <tr className="text-left text-xs text-muted-foreground">
                <th className="py-1.5 font-medium">Rank</th>
                <th className="py-1.5 font-medium">Who</th>
                <th className="py-1.5 font-medium text-right">Score</th>
                <th className="py-1.5 font-medium text-right">Right</th>
                <th className="py-1.5 font-medium text-right">Wrong</th>
                <th className="py-1.5 font-medium text-right">Time</th>
                <th className="py-1.5 font-medium">Handed in</th>
              </tr>
            </thead>
            <tbody>
              {d.entries.map((e, n) => (
                <tr key={n} className="border-t border-border">
                  <td className="py-1.5 tabular-nums">{e.rank ?? ""}</td>
                  <td className="py-1.5">{e.username}</td>
                  <td className="py-1.5 text-right tabular-nums">{e.score ?? ""}</td>
                  <td className="py-1.5 text-right tabular-nums">{e.correct ?? ""}</td>
                  <td className="py-1.5 text-right tabular-nums">{e.wrong ?? ""}</td>
                  <td className="py-1.5 text-right tabular-nums">{fmtMs(e.timeMs)}</td>
                  <td className="py-1.5">{e.submittedAt ? fmtWhen(e.submittedAt) : "Still going"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// One of the 12: its skill, the question with its answer, and Swap until it opens.
function SprintItem({ it, big, upcoming, closed, busy, swap }) {
  if (!it) return null;
  return (
    <div className={big ? "space-y-3" : "space-y-2"}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className={big ? "text-lg font-semibold text-foreground" : "text-sm font-semibold text-foreground"}>
          {it.i + 1}. {SECTION[it.section]}: {it.name}
          <span className="font-normal text-muted-foreground">{it.level ? `, level ${it.level}` : it.itemId ? `, item ${it.itemId}` : ""}</span>
        </span>
        {upcoming && (
          <Button size="sm" variant="outline" disabled={busy !== null} onClick={() => swap(it.i)}>
            {busy === it.i ? "Swapping…" : "Swap"}
          </Button>
        )}
      </div>
      <QuestionBlock q={it} open={big} />
      {closed && (
        <p className="text-xs text-muted-foreground">
          {it.stats.answered} answered, {pct(it.stats.right, it.stats.answered) || "0%"} of them right
        </p>
      )}
    </div>
  );
}
