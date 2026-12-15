// The Daily Three, past and coming (MVP_PLAN.md §3.6): the last 7 days with
// how students did, today, and the next 7 days as they'll be made. Any of
// the coming days can be changed one place at a time; a changed day is
// saved as it is and can go back to automatic.
import { useEffect, useState } from "react";
import { admin } from "../../api.js";
import { Card, CardContent } from "../../components/ui/card.jsx";
import { Button } from "../../components/ui/button.jsx";
import { Select } from "../../components/ui/select.jsx";
import { Flashcards, QuestionBlock, SECTION, ViewSwitch, fmtDay, fmtMs, pct } from "./gymShared.jsx";

const PLACE = ["QA", "DILR", "VARC"];

export default function AdminDaily() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [editing, setEditing] = useState(null); // "date:slot"
  const [showPast, setShowPast] = useState(false);
  const [view, setView] = useState("cards");
  const [idx, setIdx] = useState(0);

  function load() {
    setError(null);
    admin.dailySchedule().then(setData, (e) => setError(e.message));
  }
  useEffect(load, []);

  async function reset(date) {
    setError(null);
    try {
      setData(await admin.resetDailyDay(date));
    } catch (e) {
      setError(e.message);
    }
  }

  const days = data ? data.days.filter((d) => showPast || d.when !== "past") : [];
  // every place of every shown day, in order, for the cards
  const cards = days.flatMap((d) => d.items.map((it) => ({ d, it })));
  const at = cards[Math.min(idx, cards.length - 1)];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-foreground">Daily schedule</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Each day's three questions are made on the day, rotating through the skills. The coming days below are what
          would be made if nothing changes; changing one place saves that day as it is. Today's set is already out, so it
          can't change.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" onClick={() => setShowPast((v) => !v)} aria-pressed={showPast}>
          {showPast ? "Hide the last 7 days" : "Show the last 7 days"}
        </Button>
        <ViewSwitch value={view} onChange={setView} />
      </div>

      {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
      {!data ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : view === "cards" ? (
        <Flashcards label="Question" index={Math.min(idx, cards.length - 1)} count={cards.length} setIndex={setIdx}>
          {at && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <h2 className="text-lg font-semibold text-foreground">{fmtDay(at.d.date)}</h2>
                <span className="text-xs text-muted-foreground">
                  {at.d.when === "today" ? "Today" : at.d.when === "past" ? "Past" : at.d.changed ? "Changed by an admin" : at.d.saved ? "Saved" : "Planned"}
                  {at.d.when !== "future" && `, ${at.d.completed} finished all three`}
                </span>
                {at.d.when === "future" && at.d.changed && (
                  <Button size="sm" variant="outline" onClick={() => reset(at.d.date)}>Back to automatic</Button>
                )}
              </div>
              <SlotBox big d={at.d} it={at.it} choices={data.choices[at.it.slot]} editing={editing} setEditing={setEditing} setData={setData} />
            </div>
          )}
        </Flashcards>
      ) : (
        <div className="space-y-4">
          {days.map((d) => (
            <Card key={d.date} className={d.when === "today" ? "border-primary" : ""}>
              <CardContent className="pt-4 space-y-3">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <h2 className="font-semibold text-foreground">{fmtDay(d.date)}</h2>
                  <span className="text-xs text-muted-foreground">
                    {d.when === "today" ? "Today" : d.when === "past" ? "Past" : d.changed ? "Changed by an admin" : d.saved ? "Saved" : "Planned"}
                    {d.when !== "future" && `, ${d.completed} finished all three`}
                  </span>
                  {d.when === "future" && d.changed && (
                    <Button size="sm" variant="outline" onClick={() => reset(d.date)}>Back to automatic</Button>
                  )}
                </div>
                <div className="grid lg:grid-cols-3 gap-3">
                  {d.items.map((it) => (
                    <SlotBox key={`${d.date}:${it.slot}`} d={d} it={it} choices={data.choices[it.slot]} editing={editing} setEditing={setEditing} setData={setData} />
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// One place in a day: the question, and Change for a coming day.
function SlotBox({ d, it, choices, editing, setEditing, setData, big }) {
  const key = `${d.date}:${it.slot}`;
  return (
    <div className={big ? "space-y-3" : "rounded-md border border-border p-3 space-y-2"}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="text-xs font-semibold text-muted-foreground">
          {PLACE[it.slot]}{SECTION[it.section] !== PLACE[it.slot] ? ` (a ${SECTION[it.section]} skill)` : ""}
        </span>
        {d.when === "future" && (
          <Button size="sm" variant="ghost" onClick={() => setEditing(editing === key ? null : key)} aria-expanded={editing === key}>
            {editing === key ? "Cancel" : "Change"}
          </Button>
        )}
      </div>
      <p className={big ? "text-lg font-semibold text-foreground" : "text-sm font-semibold text-foreground"}>
        {it.name}
        <span className="font-normal text-muted-foreground">
          {it.level ? `, level ${it.level}` : it.itemId ? `, item ${it.itemId}` : ""}
        </span>
      </p>
      {editing === key ? (
        <ChangeSlot
          date={d.date}
          slot={it.slot}
          current={it}
          choices={choices}
          taken={d.items.filter((x) => x.slot !== it.slot).map((x) => x.skillId)}
          onDone={(next) => {
            setData(next);
            setEditing(null);
          }}
        />
      ) : (
        <QuestionBlock q={it} open={big} />
      )}
      {it.stats && (
        <p className="text-xs text-muted-foreground">
          {it.stats.answered} answered, {pct(it.stats.right, it.stats.answered)} right, median {fmtMs(it.stats.medianMs)}
        </p>
      )}
    </div>
  );
}

function ChangeSlot({ date, slot, current, choices, taken, onDone }) {
  const [skillId, setSkillId] = useState(current.skillId);
  const skill = choices.find((c) => c.id === skillId);
  const [level, setLevel] = useState(current.level || skill?.levels?.[1] || skill?.levels?.[0] || null);
  const [items, setItems] = useState(null);
  const [itemId, setItemId] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    setItems(null);
    setItemId("");
    if (skill?.kind === "bank") {
      admin.listItems({ skill: skill.id, status: "active" }).then((r) => setItems(r.rows), () => setItems([]));
    }
    if (skill?.kind === "levelled" && !skill.levels.includes(level)) setLevel(skill.levels[Math.min(1, skill.levels.length - 1)]);
  }, [skillId]); // eslint-disable-line react-hooks/exhaustive-deps

  async function save() {
    setBusy(true);
    setError(null);
    try {
      const body = { skillId };
      if (skill.kind === "levelled") body.level = level;
      else if (itemId) body.itemId = Number(itemId);
      onDone(await admin.setDailySlot(date, slot, body));
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }

  return (
    <div className="space-y-2">
      <Select
        value={skillId}
        onChange={setSkillId}
        options={choices.map((c) => ({
          value: c.id,
          label: `${c.name}${taken.includes(c.id) ? " (already in this day)" : ""}${c.kind === "bank" ? ` (${c.items} questions)` : ""}`,
        }))}
      />
      {skill?.kind === "levelled" && (
        <Select value={level} onChange={setLevel} options={skill.levels.map((l) => ({ value: l, label: `Level ${l}` }))} />
      )}
      {skill?.kind === "bank" && (
        <Select
          value={itemId}
          onChange={setItemId}
          options={[
            { value: "", label: "Any question from the bank" },
            ...(items || []).map((r) => ({ value: String(r.id), label: `#${r.id} ${r.difficulty}: ${r.text.slice(0, 70)}` })),
          ]}
        />
      )}
      <p className="text-xs text-muted-foreground">
        {skill?.kind === "levelled" ? "A new question is made at this level." : "Only the first 25 questions are listed; leave it on any to pick one at random."}
      </p>
      {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
      <Button size="sm" disabled={busy || !skill} onClick={save}>{busy ? "Saving…" : "Save this day"}</Button>
    </div>
  );
}
