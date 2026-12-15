// The feedback inbox (MVP_PLAN.md §3.15): the tab on every page and the
// one-time "come back tomorrow" question. Unread first; marking read just
// files it.
import { useEffect, useState } from "react";
import { admin } from "../../api.js";
import { Card, CardContent } from "../../components/ui/card.jsx";
import { Button } from "../../components/ui/button.jsx";
import { Pager, Tabs, fmtWhen } from "./gymShared.jsx";

const KINDS = [
  ["", "Everything"],
  ["general", "Feedback tab"],
  ["comeback", "Come back tomorrow"],
  ["topic", "Missing mock topics"],
];

export default function AdminFeedback() {
  const [status, setStatus] = useState("unread");
  const [kind, setKind] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(null);

  function load() {
    setError(null);
    admin.listFeedback({ kind, status, page }).then(setData, (e) => setError(e.message));
  }
  useEffect(load, [kind, status, page]); // eslint-disable-line react-hooks/exhaustive-deps

  async function mark(row, read) {
    setBusy(row.id);
    try {
      await admin.markFeedback(row.id, read);
      load();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(null);
    }
  }

  const pages = data ? Math.max(1, Math.ceil(data.total / data.per)) : 1;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-foreground">Feedback</h1>
        <p className="text-sm text-muted-foreground mt-1">
          From the Feedback tab on every page and the one-time question after a student's third drill. Each note
          comes with the page it was sent from.
        </p>
      </div>

      <div className="flex flex-wrap gap-4">
        <Tabs
          label="Read or not"
          value={status}
          onChange={(v) => { setStatus(v); setPage(1); }}
          options={[["unread", `Unread${data ? ` (${data.counts.unread})` : ""}`], ["all", `All${data ? ` (${data.counts.all})` : ""}`]]}
        />
        <Tabs label="Where from" value={kind} onChange={(v) => { setKind(v); setPage(1); }} options={KINDS} />
      </div>

      {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
      {!data ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : data.rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">{status === "unread" ? "Nothing unread. You're up to date." : "No feedback yet."}</p>
      ) : (
        <div className="space-y-3">
          {data.rows.map((f) => (
            <Card key={f.id} className={f.readAt ? "opacity-75" : ""}>
              <CardContent className="pt-4 space-y-2">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                  <span className="font-semibold text-foreground">{f.from}</span>
                  <span>{fmtWhen(f.createdAt)}</span>
                  <span>{f.kind === "comeback" ? "Come back tomorrow" : f.kind === "topic" ? "Mock Doctor: missing topic" : "Feedback tab"}</span>
                  <a className="underline" href={f.route} target="_blank" rel="noreferrer">{f.route}</a>
                  {f.skillName && <span>Skill: {f.skillName}</span>}
                  {!f.readAt && <span className="font-semibold text-amber-400">Unread</span>}
                </div>
                {f.rating != null && (
                  <p className="text-sm">
                    <span className="font-semibold text-foreground">{f.rating} out of 5</span>
                  </p>
                )}
                {f.body ? (
                  <p className="text-sm text-foreground whitespace-pre-wrap break-words">{f.body}</p>
                ) : (
                  <p className="text-sm text-muted-foreground italic">A rating with no words.</p>
                )}
                {f.contact && (
                  <p className="text-sm">
                    Reply to: <span className="font-mono text-foreground">{f.contact}</span>
                  </p>
                )}
                <div className="pt-1">
                  <Button size="sm" variant="outline" disabled={busy === f.id} onClick={() => mark(f, !f.readAt)}>
                    {f.readAt ? "Mark unread" : "Mark read"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
      <Pager page={page} pages={pages} setPage={setPage} />
    </div>
  );
}
