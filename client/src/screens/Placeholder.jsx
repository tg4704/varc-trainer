// Stand-in for pages the nav links to before their milestone lands
// (MVP_PLAN.md §8). Each says what the page will do and offers somewhere
// to go meanwhile. Removed page by page as the real ones are built.
import PageMeta from "../components/PageMeta.jsx";
import { Button } from "../paper/ui.jsx";

const PAGES = {
  practice: {
    title: "Practice",
    body: "Every skill for QA, DILR and VARC will be listed here, with your level in each. The first QA skills are being built now.",
    link: { to: "/drill/qa-trick-mul", label: "Try the Percent multipliers drill" },
  },
  daily: {
    title: "Today's three",
    body: "One QA, one DILR and one VARC question, the same for everyone each day. The daily runner is being built now.",
    link: { to: "/", label: "Back to today" },
  },
  sprint: {
    title: "Weekly Sprint",
    body: "Every Sunday: 12 questions in 20 minutes, marked like CAT, with a leaderboard when the day closes. It starts once all three sections have skills.",
    link: { to: "/", label: "Back to today" },
  },
  mocks: {
    title: "Mock Doctor",
    body: "Log the questions you lost in a mock and why, and get the skills that would have saved them.",
    link: { to: "/", label: "Back to today" },
  },
};

export default function Placeholder({ page }) {
  const p = PAGES[page];
  return (
    <div className="mx-auto max-w-[680px] px-5 pb-16 pt-10 sm:px-8 md:pt-14">
      <PageMeta title={`${p.title} · Graspr`} />
      <h1 className="font-display text-[34px] font-normal leading-tight tracking-[-0.015em] md:text-[44px]">{p.title}</h1>
      <p className="mt-4 max-w-[560px] font-reading text-[18px] leading-[1.6] text-ink-soft">{p.body}</p>
      <Button variant="quiet" to={p.link.to} className="mt-4">{p.link.label}</Button>
    </div>
  );
}
