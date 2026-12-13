// Stand-in for pages the app links to before their milestone lands
// (MVP_PLAN.md §8). Each says what the page will do and offers somewhere
// to go meanwhile. Removed page by page as the real ones are built.
import PageMeta from "../components/PageMeta.jsx";
import { BackButton } from "../paper/ui.jsx";

const PAGES = {
  sprint: {
    title: "Weekly Sprint",
    body: "Every Sunday, everyone gets the same 12 questions and 20 minutes to do them, marked like CAT. Results, solutions and the leaderboard open at midnight, when the Sprint closes. This page will show this week's Sprint and the past ones.",
  },
  mocks: {
    title: "Mock Doctor",
    body: "After a mock, log the questions you lost and why: didn't know the method, misread, a slip, fell for a trap, ran out of time. Mock Doctor turns that into a report on where the marks went and which skills to practise. It's being built now.",
  },
};

export default function Placeholder({ page }) {
  const p = PAGES[page];
  return (
    <div className="p-placeholder">
      <PageMeta title={`${p.title} · Graspr`} />
      <h1 className="p-h-display p-f-h">{p.title}</h1>
      <p style={{ margin: "24px 0 32px", fontSize: 18, lineHeight: 1.6, color: "var(--ink-2)" }}>{p.body}</p>
      <BackButton to="/" lead="Back to">the home page</BackButton>
    </div>
  );
}
