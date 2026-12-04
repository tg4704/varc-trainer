// The paper app shell (MVP_PLAN.md §3.17): top bar with Today · Practice ·
// Sprint · Mocks and a profile chip (or "Log in"); on phones the four links
// move to a bottom bar. Used as a layout route; `bare` drops the nav for
// full-screen pages (the drill runner, sign-in).
import { useLayoutEffect } from "react";
import { NavLink, Outlet, Link } from "react-router-dom";
import { CalendarCheck, Dumbbell, Timer, ClipboardList } from "lucide-react";
import { Wordmark, Button, cx } from "./ui.jsx";
import { useViewer } from "../screens/demo.js";

const LINKS = [
  { to: "/", label: "Today", icon: CalendarCheck, end: true },
  { to: "/practice", label: "Practice", icon: Dumbbell },
  { to: "/sprint", label: "Sprint", icon: Timer },
  { to: "/mocks", label: "Mocks", icon: ClipboardList },
];

// While a paper route is mounted, switch the page itself (body background,
// colour scheme, selection colour) to paper. theme.jsx still forces the old
// dark scheme for the legacy screens, so restore it on the way out.
function usePaperRoot() {
  useLayoutEffect(() => {
    const root = document.documentElement;
    const prevScheme = root.style.colorScheme;
    root.classList.add("paper-ui");
    root.style.colorScheme = "light";
    return () => {
      root.classList.remove("paper-ui");
      root.style.colorScheme = prevScheme;
    };
  }, []);
}

export default function PaperLayout({ bare = false }) {
  usePaperRoot();
  return (
    <div className="min-h-screen bg-paper font-sans text-ink">
      {!bare && <TopBar />}
      <main className={bare ? undefined : "pb-24 md:pb-0"}>
        <Outlet />
      </main>
      {!bare && <BottomBar />}
    </div>
  );
}

function TopBar() {
  const viewer = useViewer();
  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-paper">
      <div className="mx-auto flex h-16 max-w-[1080px] items-center gap-10 px-5 sm:px-8">
        <Wordmark />
        <nav aria-label="Main" className="hidden items-center gap-8 md:flex">
          {LINKS.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                cx(
                  "relative py-2 text-[15px] no-underline transition-colors",
                  isActive
                    ? "font-medium text-ink after:absolute after:inset-x-0 after:-bottom-[13px] after:h-[2px] after:bg-pen"
                    : "text-ink-soft hover:text-ink"
                )
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-5">
          <Tally viewer={viewer} />
          {viewer.kind === "user" ? (
            <Link
              to="/profile"
              aria-label={`Profile (${viewer.name})`}
              className="grid h-9 w-9 place-items-center rounded-full border border-rule-strong bg-sheet font-display text-[17px] text-ink no-underline hover:border-ink-soft"
            >
              {viewer.name.charAt(0).toUpperCase()}
            </Link>
          ) : (
            <Button variant="secondary" to="/login" className="min-h-[38px] px-4 text-[14px]">
              Log in
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}

// Streak and points, kept small in the bar. Hidden until there's something
// to show, so a first-time visitor isn't greeted by two zeros.
function Tally({ viewer }) {
  if (!viewer.streak && !viewer.points) return null;
  return (
    <div className="flex items-center gap-4 text-[14px] text-ink-soft">
      {viewer.streak > 0 && (
        <span title="Days in a row you've finished today's three">
          <span className="font-mono font-medium text-ink">{viewer.streak}</span>
          <span className="hidden sm:inline">-day streak</span>
          <span className="sm:hidden"> days</span>
        </span>
      )}
      <span title="Points: spend them on streak freezes and repairs">
        <span className="font-mono font-medium text-ink">{viewer.points}</span> points
      </span>
    </div>
  );
}

function BottomBar() {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-rule bg-sheet md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <ul className="grid grid-cols-4">
        {LINKS.map(({ to, label, icon: Icon, end }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={end}
              className={({ isActive }) =>
                cx(
                  "relative flex h-[60px] flex-col items-center justify-center gap-1 text-[12px] no-underline",
                  isActive
                    ? "font-medium text-pen before:absolute before:inset-x-5 before:top-0 before:h-[2px] before:bg-pen"
                    : "text-ink-soft"
                )
              }
            >
              <Icon size={21} strokeWidth={1.6} aria-hidden="true" />
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
