// Problem reports (MVP_PLAN.md §3.15): "Report a problem" under a question.
// Each shows the question as it was served, its answer and working, and
// what the student put. Dealing with one deals with every open report on
// the same question.
import { useEffect, useState } from "react";
import { admin } from "../../api.js";
import { Card, CardContent } from "../../components/ui/card.jsx";
import { Button } from "../../components/ui/button.jsx";
import { Pager, QuestionBlock, SECTION, Tabs, fmtWhen } from "./gymShared.jsx";

const RESOLUTION = {
  fixed: "Fixed",
  invalid: "Nothing wrong",
  turned_off: "Question switched off",
};
const CONTEXT = { practice: "a drill", daily: "a Daily Three", sprint: "a Sprint" };

export default function AdminReports() {
  const [status, setStatus] = useState("open");
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(null);
  const [note, setNote] = useState(null);

  function load() {
    setError(null);
    admin.listItemFlags(status, page).then(setData, (e) => setError(e.message));
  }
  useEffect(load, [status, page]); // eslint-disable-line react-hooks/exhaustive-deps

  async function act(f, how) {
    setBusy(f.id);
    setError(null);
    setNote(null);
    try {
      if (how === "reopen") await admin.reopenItemFlag(f.id);
      else {
        const r = await admin.resolveItemFlag(f.id, how);
        if (r.resolved > 1) setNote(`That dealt with ${r.resolved} reports on the same question.`);
      }
      load();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(null);
    }
  }

  const total = data ? data.counts[status] : 0;
  const pages = data ? Math.max(1, Math.ceil(total / data.per)) : 1;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-foreground">Problem reports</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Students flag a question they answered: a wrong answer key, a confusing question, a typo. A bank question can be
          switched off from here. A made-up question (built from a seed) can't be switched off on its own: fix its generator,
          then mark it fixed.
        </p>
      </div>

      <Tabs
        label="Which reports"
        value={status}
        onChange={(v) => { setStatus(v); setPage(1); }}
        options={[
          ["open", `Open${data ? ` (${data.counts.open})` : ""}`],
          ["resolved", `Dealt with${data ? ` (${data.counts.resolved})` : ""}`],
          ["all", `All${data ? ` (${data.counts.all})` : ""}`],
        ]}
      />

      {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
      {note && <p className="text-sm text-emerald-400" role="status">{note}</p>}
      {!data ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : data.rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">{status === "open" ? "No open reports." : "Nothing here."}</p>
      ) : (
        <div className="space-y-3">
          {data.rows.map((f) => (
            <Card key={f.id}>
              <CardContent className="pt-4 space-y-3">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                  <span className="font-semibold text-foreground">{f.reasonLabel}</span>
                  <span>
                    {SECTION[f.section] ? `${SECTION[f.section]}: ` : ""}{f.skillName}
                    {f.level ? `, level ${f.level}` : ""}
                    {f.itemId ? `, item ${f.itemId}` : ""}
                  </span>
                  <span>In {CONTEXT[f.context] || f.context}</span>
                  <span>{f.from}, {fmtWhen(f.createdAt)}</span>
                  {f.others > 0 && <span className="font-semibold text-amber-400">{f.others} more on this question</span>}
                  {f.itemId && f.itemActive === false && <span className="text-destructive">Switched off</span>}
                </div>
                {f.note && <p className="text-sm text-foreground whitespace-pre-wrap break-words border-l-2 border-amber-400 pl-3">{f.note}</p>}
                <div className="rounded-md border border-border p-3">
                  <QuestionBlock q={f.question} />
                  {f.theirAnswer != null && (
                    <p className="text-sm mt-1.5 text-muted-foreground">
                      They put <span className="font-semibold text-foreground">{f.theirAnswer || "(blank)"}</span>, marked{" "}
                      {f.theyWereRight ? "right" : "wrong"}.
                    </p>
                  )}
                </div>
                {f.status === "open" ? (
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" disabled={busy === f.id} onClick={() => act(f, "fixed")}>I fixed it</Button>
                    <Button size="sm" variant="outline" disabled={busy === f.id} onClick={() => act(f, "invalid")}>Nothing wrong</Button>
                    {f.itemId && (
                      <Button size="sm" variant="destructive" disabled={busy === f.id} onClick={() => act(f, "turned_off")}>
                        Switch the question off
                      </Button>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-3 text-sm">
                    <span className="text-muted-foreground">
                      {RESOLUTION[f.resolution] || f.resolution}
                      {f.resolvedBy ? ` by ${f.resolvedBy}` : ""}, {fmtWhen(f.resolvedAt)}
                    </span>
                    <Button size="sm" variant="outline" disabled={busy === f.id} onClick={() => act(f, "reopen")}>Open it again</Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
      <Pager page={page} pages={pages} setPage={setPage} />
    </div>
  );
}
