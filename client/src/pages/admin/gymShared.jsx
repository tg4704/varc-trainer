// Bits shared by the skill gym admin pages (M13): dates, paging, and a
// question shown with its answer.
import { useEffect } from "react";
import { Button } from "../../components/ui/button.jsx";

export const SECTION = { qa: "QA", dilr: "DILR", varc: "VARC" };

export function fmtWhen(iso) {
  if (!iso) return "";
  return new Date(iso).toLocaleString(undefined, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

// "2026-12-14" as "Mon 14 Dec"
export function fmtDay(date) {
  const d = new Date(`${date}T00:00:00Z`);
  return d.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
}

export function fmtMs(ms) {
  if (ms == null) return "";
  const s = ms / 1000;
  return s < 60 ? `${Math.round(s)}s` : `${Math.floor(s / 60)}m ${Math.round(s % 60)}s`;
}

export const pct = (a, b) => (b ? `${Math.round((a / b) * 100)}%` : "");

// The working is a list of strings and { hl } highlights.
export function workingText(parts) {
  if (!parts) return "";
  if (typeof parts === "string") return parts;
  return parts.map((p) => (typeof p === "string" ? p : p?.hl || p?.text || "")).join("");
}

export function Pager({ page, pages, setPage }) {
  if (pages <= 1) return null;
  return (
    <div className="flex items-center gap-3 text-sm">
      <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>Newer</Button>
      <span className="text-muted-foreground">Page {page} of {pages}</span>
      <Button size="sm" variant="outline" disabled={page >= pages} onClick={() => setPage(page + 1)}>Older</Button>
    </div>
  );
}

export function Tabs({ value, onChange, options, label }) {
  return (
    <div className="flex flex-wrap gap-2" role="tablist" aria-label={label}>
      {options.map(([k, text]) => (
        <Button key={k} size="sm" variant={value === k ? "default" : "outline"} role="tab" aria-selected={value === k} onClick={() => onChange(k)}>
          {text}
        </Button>
      ))}
    </div>
  );
}

// A question with its answer and working, for checking it by eye.
export function QuestionBlock({ q, open = false }) {
  if (!q || q.missing) return <p className="text-sm text-destructive">This question can't be rebuilt any more.</p>;
  return (
    <div className="space-y-1.5 text-sm">
      <p className="text-foreground whitespace-pre-wrap break-words">{q.text || <em className="text-muted-foreground">No text (a figure or set)</em>}</p>
      {Array.isArray(q.options) && (
        <ol className="list-[upper-alpha] pl-6 text-muted-foreground">
          {q.options.map((o, i) => <li key={i}>{String(o)}</li>)}
        </ol>
      )}
      <p className="text-emerald-400">Answer: <span className="font-semibold">{q.answerText || "(not shown for this format)"}</span></p>
      {q.explanation && (
        <details open={open} className="text-muted-foreground">
          <summary className="cursor-pointer w-fit">The working</summary>
          <p className="mt-1 whitespace-pre-wrap">{workingText(q.explanation)}</p>
        </details>
      )}
    </div>
  );
}

// One question at a time, like flashcards (R0, MVP_PLAN.md §13 item 15).
// Step with the buttons or the arrow keys (up/left back, down/right on, or
// k and j). At either end, onEdge(-1 | 1) can load the next page instead.
export function Flashcards({ index, count, setIndex, onEdge, label, caption, children }) {
  const go = (d) => {
    const next = index + d;
    if (next < 0 || next >= count) {
      if (onEdge) onEdge(d);
      return;
    }
    setIndex(next);
  };
  useEffect(() => {
    const onKey = (e) => {
      const t = e.target;
      if (t && (t.closest?.("input, textarea, select, [contenteditable='true']") || e.metaKey || e.ctrlKey || e.altKey)) return;
      if (["ArrowDown", "ArrowRight", "j"].includes(e.key)) { e.preventDefault(); go(1); }
      else if (["ArrowUp", "ArrowLeft", "k"].includes(e.key)) { e.preventDefault(); go(-1); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  if (!count) return null;
  return (
    <section aria-label={label} className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <Button size="sm" variant="outline" onClick={() => go(-1)} disabled={index === 0 && !onEdge} aria-label="Previous question">↑ Previous</Button>
        <span className="text-sm text-muted-foreground tabular-nums" aria-live="polite">{caption || `${label} ${index + 1} of ${count}`}</span>
        <Button size="sm" variant="outline" onClick={() => go(1)} disabled={index === count - 1 && !onEdge} aria-label="Next question">Next ↓</Button>
        <span className="text-xs text-muted-foreground">Arrow keys or j and k work too.</span>
      </div>
      <div className="rounded-xl border-2 border-border bg-card p-5 sm:p-6 min-h-[18rem] text-base">{children}</div>
    </section>
  );
}

// "Cards" or "List", for the pages that have both.
export function ViewSwitch({ value, onChange }) {
  return <Tabs label="How to show them" value={value} onChange={onChange} options={[["cards", "Cards"], ["list", "List"]]} />;
}
