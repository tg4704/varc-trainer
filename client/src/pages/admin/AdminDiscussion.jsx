// Moderation for the discussion under each daily (MVP_PLAN.md §3.11).
// "Reported" is the queue: anything with a report that isn't deleted.
// Delete keeps the text so it can be restored; restore also clears the
// post's reports. A post its author deleted can't be restored.
import { useEffect, useState } from "react";
import { admin } from "../../api.js";
import { Card, CardContent } from "../../components/ui/card.jsx";
import { Button } from "../../components/ui/button.jsx";

const FILTERS = [
  ["reported", "Reported"],
  ["hidden", "Hidden"],
  ["deleted", "Deleted"],
  ["all", "All"],
];
const REASON = { rude: "Rude or abusive", spam: "Spam or ads", off: "Off topic", other: "Something else" };
const SLOT = ["QA", "DILR", "VARC"];

function fmtDateTime(iso) {
  if (!iso) return null;
  const d = new Date(iso);
  return d.toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
}

export default function AdminDiscussion() {
  const [filter, setFilter] = useState("reported");
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [busyId, setBusyId] = useState(null);

  function load(f = filter, p = page) {
    setError(null);
    admin.listDiscussion(f, p).then(setData, (e) => setError(e.message));
  }
  useEffect(() => { load(filter, page); }, [filter, page]); // eslint-disable-line react-hooks/exhaustive-deps

  async function act(post, kind) {
    setBusyId(post.id);
    setError(null);
    try {
      if (kind === "delete") await admin.deleteDiscussionPost(post.id);
      else await admin.restoreDiscussionPost(post.id);
      load();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusyId(null);
    }
  }

  const pages = data ? Math.max(1, Math.ceil((data.counts[filter] || 0) / data.per)) : 1;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-foreground">Discussion</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Posts under each day's Daily Three. Three reports hide a post until you look at it. Restore shows it again and clears its
          reports; delete keeps the text so you can undo it.
        </p>
      </div>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Which posts">
        {FILTERS.map(([k, label]) => (
          <Button key={k} size="sm" variant={filter === k ? "default" : "outline"} role="tab" aria-selected={filter === k}
            onClick={() => { setFilter(k); setPage(1); }}>
            {label}{data ? ` (${data.counts[k]})` : ""}
          </Button>
        ))}
      </div>

      {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
      {!data ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : data.posts.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          {filter === "reported" ? "Nothing reported. The queue is empty." : "No posts here."}
        </p>
      ) : (
        <div className="space-y-3">
          {data.posts.map((p) => {
            const state = p.deleted_at
              ? p.deleted_by === "author" ? "Deleted by the author" : "Deleted by an admin"
              : p.hidden_at ? "Hidden after reports" : "Showing";
            return (
              <Card key={p.id}>
                <CardContent className="pt-4 space-y-2">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                    <span className="font-semibold text-foreground">{p.username}</span>
                    <a className="underline" href={p.kind === "sprint" ? `/discuss/sprint/${p.date}` : `/daily/${p.date}/discuss`} target="_blank" rel="noreferrer">
                      {p.kind === "sprint" ? `Sprint on ${p.date}` : `Set for ${p.date}`}
                    </a>
                    {p.parent_id ? <span>Reply to post {p.parent_id}</span> : p.slot !== null && <span>About the {SLOT[p.slot]} question</span>}
                    <span>{fmtDateTime(p.created_at)}</span>
                    <span className={p.deleted_at || p.hidden_at ? "text-destructive font-semibold" : ""}>{state}</span>
                    <span>Post {p.id}</span>
                  </div>
                  <p className="text-sm text-foreground whitespace-pre-wrap break-words">
                    {p.body || <em className="text-muted-foreground">The author emptied this post when they deleted it.</em>}
                  </p>
                  {p.reports.length > 0 && (
                    <ul className="text-xs text-muted-foreground space-y-0.5">
                      {p.reports.map((r, i) => (
                        <li key={i}>
                          Reported by {r.by || "a deleted account"}: {REASON[r.reason] || r.reason}, {fmtDateTime(r.at)}
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="flex gap-2 pt-1">
                    {!p.deleted_at && (
                      <Button size="sm" variant="destructive" disabled={busyId === p.id} onClick={() => act(p, "delete")}>
                        Delete
                      </Button>
                    )}
                    {(p.hidden_at || p.deleted_by === "admin" || (!p.deleted_at && p.reports.length > 0)) && (
                      <Button size="sm" variant="outline" disabled={busyId === p.id} onClick={() => act(p, "restore")}>
                        {p.deleted_at || p.hidden_at ? "Restore" : "Keep it, clear reports"}
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {pages > 1 && (
        <div className="flex items-center gap-3 text-sm">
          <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>Newer</Button>
          <span className="text-muted-foreground">Page {page} of {pages}</span>
          <Button size="sm" variant="outline" disabled={page >= pages} onClick={() => setPage(page + 1)}>Older</Button>
        </div>
      )}
    </div>
  );
}
