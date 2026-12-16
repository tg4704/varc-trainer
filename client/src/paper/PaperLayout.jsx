// The paper app shell (MVP_PLAN.md §3.17, §3.12): wordmark, the three
// section tabs in the centre, then the CAT countdown, the Today button and
// the profile chip (or "Log in"). The Today button opens today's set and the
// Weekly Sprint ticket. On phones the tabs move to a bottom bar.
import Tour from "../tour/Tour.jsx";
import LogoMark from "./LogoMark.jsx";
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import Sprite from "./Sprite.jsx";
import { installPaperTextures } from "./textures.js";
import { Button, Icon, Stamp, Art, cx } from "./ui.jsx";
import { Tick, Cross } from "./marks.jsx";
import Flame from "./Flame.jsx";
import { markDropped, useUpdates } from "../screens/updates/updates.js";
import { SECTION_LABEL, fmtTime, sectionOf, useViewer } from "../screens/data.js";
import { PAPER, SLOT_SECTION, habit, refreshHabit, sprintPhase, useHabit } from "../screens/habit.js";
import * as api from "../api.js";
import { useAuth } from "../auth.jsx";
import { FeedbackTab, openFeedback } from "../screens/feedback/Feedback.jsx";

const TZ = "Asia/Kolkata";

// While a paper route is mounted, switch the page itself (body background,
// colour scheme, selection colour) to paper. theme.jsx still forces the old
// dark scheme for the legacy screens, so restore it on the way out.
function usePaperRoot() {
  useLayoutEffect(() => {
    installPaperTextures();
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

const TodayContext = createContext({ openToday: () => {} });
// Anything on a page can open the Today panel ("Open today's set").
export const useToday = () => useContext(TodayContext);

// A section opens out of the tab that was clicked, the way a Mac window
// grows out of its Dock icon: the tab notes where it is, and the page
// scales up from that point. Only for a click on a section tab, and never
// with reduced motion.
let tabOrigin = null;
function noteTabOrigin(e) {
  const r = e.currentTarget.getBoundingClientRect();
  tabOrigin = { x: r.left + r.width / 2, y: r.top + r.height / 2, at: performance.now() };
}
function useOpenFromTab(ref) {
  const { pathname } = useLocation();
  useLayoutEffect(() => {
    const o = tabOrigin;
    tabOrigin = null;
    const el = ref.current;
    if (!o || !el || !el.animate || performance.now() - o.at > 1500) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();
    const origin = `${o.x - r.left}px ${o.y - r.top}px`;
    el.animate(
      [
        { transformOrigin: origin, transform: "scale(.04, .015)", opacity: 0, borderRadius: "40px" },
        { transformOrigin: origin, transform: "scale(.55, .3)", opacity: 1, borderRadius: "24px", offset: 0.4 },
        { transformOrigin: origin, transform: "none", opacity: 1, borderRadius: "0px" },
      ],
      { duration: 460, easing: "cubic-bezier(.25, .8, .25, 1)" }
    );
  }, [pathname, ref]);
}

export default function PaperLayout() {
  usePaperRoot();
  const mainRef = useRef(null);
  useOpenFromTab(mainRef);
  const [open, setOpen] = useState(false);
  const openToday = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setOpen(true);
  }, []);
  return (
    <TodayContext.Provider value={{ openToday }}>
      <Sprite />
      <TopBar open={open} setOpen={setOpen} />
      <main ref={mainRef} className="p-main">
        <Outlet />
      </main>
      <BottomBar />
      <FeedbackTab />
      <Tour />
    </TodayContext.Provider>
  );
}

// Which tab is current: the room, or the room a drill belongs to.
function useSection() {
  const { pathname } = useLocation();
  const m = pathname.match(/^\/(qa|dilr|varc)\b/);
  if (m) return m[1];
  const d = pathname.match(/^\/(?:drill|practice)\/([^/]+)/);
  return d ? sectionOf(d[1]) : pathname === "/" ? "home" : null;
}

const TABS = [
  { key: "qa", label: "QA", paper: "p-graph" },
  { key: "dilr", label: "DILR", paper: "p-manila" },
  { key: "varc", label: "VARC", paper: "p-page" },
];

// The Sprint pop-out shows once per Sprint per browser tab, not on every
// page or reload.
const popKey = (id) => `graspr_sprint_pop_${id}`;
const popped = (id) => {
  try {
    return sessionStorage.getItem(popKey(id)) === "1";
  } catch {
    return false;
  }
};
const markPopped = (id) => {
  try {
    sessionStorage.setItem(popKey(id), "1");
  } catch { /* private mode: it may show again, which is fine */ }
};

function TopBar({ open, setOpen }) {
  const viewer = useViewer();
  const { today, summary, sprint } = useHabit();
  const location = useLocation();
  const section = useSection();
  const navRef = useRef(null);
  // on, and you haven't started it (guests included: it's how they hear of it)
  const sprintOpen = sprintPhase(sprint) === "open";
  const onSprintPage = location.pathname.startsWith("/sprint");

  // ── the pop-out that points at the Today button while a Sprint is open
  const [pop, setPop] = useState("hidden"); // hidden | shown | out
  const [stickerPop, setStickerPop] = useState(false);
  const [nudge, setNudge] = useState(false);
  const popTimer = useRef();
  const hidePop = useCallback(() => {
    clearTimeout(popTimer.current);
    setPop((p) => (p === "shown" ? "out" : p));
  }, []);
  useEffect(() => {
    if (pop !== "out") return;
    const t = setTimeout(() => setPop("hidden"), 230);
    return () => clearTimeout(t);
  }, [pop]);
  const openId = sprint?.open?.id;
  useEffect(() => {
    if (!sprintOpen || !openId || onSprintPage || popped(openId)) return;
    markPopped(openId);
    setStickerPop(true);
    setNudge(true);
    setPop("shown");
    const t = setTimeout(() => setNudge(false), 4000);
    popTimer.current = setTimeout(hidePop, 9000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sprintOpen, openId]);
  useEffect(() => { if (!sprintOpen) hidePop(); }, [sprintOpen, hidePop]);

  // ── the Today panel, on its Today side or its Weekly Sprint side
  const [side, setSide] = useState("today");
  const toggle = (want, onSide) => {
    const next = want ?? !open;
    if (next) setSide(onSide || (sprintPhase(sprint) === "running" ? "sprint" : "today"));
    setOpen(next);
  };
  useEffect(() => { if (open) hidePop(); }, [open, hidePop]);
  useEffect(() => {
    if (!open) habit.settle();
  }, [open]);
  useEffect(() => { setOpen(false); }, [location.pathname, setOpen]);
  // Back from logging in to enter the Sprint: open the panel on the ticket.
  useEffect(() => {
    if (location.state?.openToday) setOpen(true);
  }, [location.state, setOpen]);
  useEffect(() => {
    if (!open) return;
    // composedPath, not target.closest: clicking Start swaps the button out
    // before this runs, and a detached button has no ancestors left to find
    const onClick = (e) => {
      const inside = e.composedPath().some((el) => el.matches?.(".p-leaf-pop, .p-daily, [data-open-daily]"));
      if (!inside) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        navRef.current?.querySelector(".p-daily")?.focus();
      }
    };
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, setOpen]);

  const items = today?.items || null;
  const n = items ? items.filter((d) => d.done).length : 0;
  const streak = summary?.streak?.current || 0;

  return (
    <header className="p-nav" ref={navRef}>
      <div className="p-nav__bar">
        {/* left: the brand and the exam clock. right: your day and your account.
            The two sides weigh about the same, so the tabs can sit dead centre. */}
        <div className="p-nav__left">
          <Link className="p-wordmark" to="/"><LogoMark className="p-wordmark__mark" />Graspr</Link>
          <Countdown />
        </div>
        <nav className="p-tabs" aria-label="Sections">
          {TABS.map((t) => (
            <Link
              key={t.key}
              to={`/${t.key}`}
              className={cx("p-tab", `p-tab--${t.key}`, t.paper)}
              aria-current={section === t.key ? "page" : undefined}
              onClick={section === t.key ? undefined : noteTabOrigin}
            >
              {t.label}
            </Link>
          ))}
        </nav>
        <div className="p-nav__right">
          <div className="p-daily-wrap">
            <TodayButton
              open={open}
              onClick={(e) => { e.stopPropagation(); toggle(); }}
              items={items}
              n={n}
              streak={streak}
              sprintOpen={sprintOpen}
              stickerPop={stickerPop}
              nudge={nudge}
            />
            {pop !== "hidden" && (
              <div className={cx("p-sprint-pop", pop === "out" && "is-out")} role="status">
                <button className="p-sprint-pop__body" type="button" onClick={(e) => { e.stopPropagation(); toggle(true, "sprint"); }}>
                  <span className="p-sprint-pop__ic" aria-hidden="true"><Icon name="bolt" /></span>
                  <span>
                    <span className="p-sprint-pop__t">The Weekly Sprint is on today</span>
                    <span className="p-sprint-pop__r">12 questions in 20 minutes. It's open till midnight.</span>
                  </span>
                </button>
                <button className="p-sprint-pop__x" type="button" aria-label="Dismiss" onClick={hidePop}>
                  <Icon name="x" />
                </button>
              </div>
            )}
          </div>
          {viewer.kind !== "user" && (
            <Button className="p-nav__login" variant="line" size="sm" to="/login" state={{ from: location.pathname }}>Log in</Button>
          )}
          <MeMenu viewer={viewer} points={summary?.points?.balance} />
        </div>
      </div>
      {open && <TodayPanel viewer={viewer} items={items} n={n} summary={summary} side={side} setSide={setSide} />}
      <UpdateDrop />
    </header>
  );
}

// ── The profile chip and its menu (decided 2026-12-12) ──────────
// Progress, the leaderboard, Mock Doctor, Profile, Admin (admins only),
// Send feedback and Log out, on every screen size. Guests get it too, with "Log in or sign up" at the top; on
// phones that's their only way to the login page from the bar.
// 1240 → "1,240", 12400 → "12.4k", so it fits the chip
const fmtPts = (n) => (n >= 10000 ? `${Math.round(n / 100) / 10}k` : n.toLocaleString("en-IN"));
// narrow phones get the short form from 1,000 up, so the top bar fits at 360px
const fmtPtsShort = (n) => (n >= 1000 ? `${Math.floor(n / 100) / 10}k` : String(n));

const MENU = [
  { to: "/progress", label: "Progress", note: "Your skill map, streak and badges" },
  { to: "/shop", label: "Points shop", note: "Streak freezes and repairs, and how points work" },
  { to: "/leaderboard", label: "Leaderboard", note: "This week, all time and streaks" },
  { to: "/mocks", label: "Mock Doctor", note: "Log a mock and see where the marks went" },
];

function MeMenu({ viewer, points }) {
  const [open, setOpen] = useState(false);
  const { unread } = useUpdates();
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const wrap = useRef(null);
  const user_ = viewer.kind === "user";
  const showPts = user_ && typeof points === "number";
  useEffect(() => { setOpen(false); }, [location.pathname]);
  useEffect(() => {
    if (!open) return;
    const onClick = (e) => { if (!wrap.current?.contains(e.target)) setOpen(false); };
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        wrap.current?.querySelector(".p-me")?.focus();
      }
    };
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);
  function logOut() {
    setOpen(false);
    logout();
    navigate("/");
  }
  return (
    <div className="p-me-wrap" ref={wrap}>
      <button
        className={cx("p-me", !user_ && "is-guest", showPts && "has-pts")}
        type="button"
        aria-expanded={open}
        aria-controls="me-menu"
        aria-label={`${user_ ? `Your menu (${viewer.name}${showPts ? `, ${points} points` : ""})` : "Menu"}${unread ? `. ${unread} new update${unread === 1 ? "" : "s"}` : ""}`}
        onClick={() => setOpen((o) => !o)}
      >
        {unread > 0 && <span className="p-me__dot" aria-hidden="true" />}
        {/* Your points show by default; hovering (or opening the menu) turns
            it back into your initial. */}
        {user_ && showPts ? (
          <>
            <span className="p-me__pts" aria-hidden="true">
              <b className="p-me__full">{fmtPts(points)}</b>
              <b className="p-me__short">{fmtPtsShort(points)}</b>
              <span>pts</span>
            </span>
            <span className="p-me__face" aria-hidden="true">{viewer.name.charAt(0).toUpperCase()}</span>
          </>
        ) : user_ ? viewer.name.charAt(0).toUpperCase() : (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
            <circle cx="12" cy="8.5" r="3.6" />
            <path d="M4.8 20c.9-3.6 3.7-5.6 7.2-5.6s6.3 2 7.2 5.6" />
          </svg>
        )}
      </button>
      {open && (
        <div className="p-menu" id="me-menu">
          {user_ ? (
            <div className="p-menu__who">
              <span className="p-menu__name">{viewer.name}</span>
              {user?.username && user.username !== viewer.name && <span className="p-menu__user">@{user.username}</span>}
            </div>
          ) : (
            <Link className="p-menu__login" to="/login" state={{ from: location.pathname }}>
              Log in or sign up
              <span>Keeps your streak and points, and shows you the answers</span>
            </Link>
          )}
          <ul className="p-menu__list">
            {MENU.map((m) => (
              <li key={m.to}>
                <Link to={m.to} aria-current={location.pathname === m.to ? "page" : undefined}>
                  <span className="p-menu__l">{m.label}</span>
                  <span className="p-menu__n">{m.note}</span>
                </Link>
              </li>
            ))}
            <li>
              <Link to="/updates" aria-current={location.pathname === "/updates" ? "page" : undefined}>
                <span className="p-menu__l">Updates{unread > 0 && <span className="p-menu__new">{unread} new</span>}</span>
                <span className="p-menu__n">New skills, changes and fixes</span>
              </Link>
            </li>
            {user_ && (
              <li>
                <Link to="/profile" aria-current={location.pathname === "/profile" ? "page" : undefined}>
                  <span className="p-menu__l">Profile</span>
                  <span className="p-menu__n">Username, leaderboards, your data</span>
                </Link>
              </li>
            )}
            {user_ && user?.role === "admin" && (
              <li>
                <Link to="/admin">
                  <span className="p-menu__l">Admin</span>
                  <span className="p-menu__n">Feedback, reports, the funnel and the schedule</span>
                </Link>
              </li>
            )}
          </ul>
          <button className="p-menu__fb" type="button" onClick={() => { setOpen(false); openFeedback(); }}>
            <span className="p-menu__l">Send feedback</span>
            <span className="p-menu__n">Tell us what's working and what isn't</span>
          </button>
          {user_ && (
            <button className="p-menu__out" type="button" onClick={logOut}>Log out</button>
          )}
        </div>
      )}
    </div>
  );
}

// ── A new update drops in once ───────────────────────────────────
// The newest bulletin slides down under the bar, once. Closing it sends it
// flying into the menu button, where Updates keeps it, and the button gets
// a dot until /updates has been opened.
function UpdateDrop() {
  const { drop } = useUpdates();
  const location = useLocation();
  const card = useRef(null);
  const [gone, setGone] = useState(false);
  const hideHere = location.pathname === "/updates" || location.pathname.startsWith("/drill/") || location.pathname.startsWith("/sprint");
  useEffect(() => { setGone(false); }, [drop?.id]);
  if (!drop || gone || hideHere) return null;

  function close() {
    const el = card.current;
    const target = document.querySelector(".p-me");
    const done = () => {
      markDropped(drop.id);
      setGone(true);
      target?.classList.remove("is-catch");
      void target?.offsetWidth; // restart the catch animation
      target?.classList.add("is-catch");
    };
    const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (!el || !target || still || !el.animate) return done();
    const a = el.getBoundingClientRect();
    const b = target.getBoundingClientRect();
    const dx = b.left + b.width / 2 - (a.left + a.width / 2);
    const dy = b.top + b.height / 2 - (a.top + a.height / 2);
    el.animate(
      [
        { transform: "translate(0, 0) scale(1)", opacity: 1, borderRadius: "14px" },
        { transform: `translate(${dx * 0.55}px, ${dy * 0.55 - 30}px) scale(.45)`, opacity: 0.9, offset: 0.55 },
        { transform: `translate(${dx}px, ${dy}px) scale(.06)`, opacity: 0.2, borderRadius: "50%" },
      ],
      { duration: 620, easing: "cubic-bezier(.5, 0, .75, .4)", fill: "forwards" }
    ).onfinish = done;
  }

  return (
    <aside className="p-drop" ref={card} role="status" aria-label="New update">
      <span className="p-drop__tag">New</span>
      <div className="p-drop__txt">
        <b className="p-drop__t">{drop.title}</b>
        {drop.body && <span className="p-drop__b">{drop.body}</span>}
        <Link className="p-drop__more" to="/updates" onClick={() => markDropped(drop.id)}>All updates</Link>
      </div>
      <button className="p-drop__x" type="button" aria-label="Close. It stays in Updates, in the menu" onClick={close}>
        <Icon name="x" />
      </button>
    </aside>
  );
}

// ── CAT countdown: weeks, then days, then months ────────────────
// CAT is held on the last Sunday of November. This counts to the next one:
// this year's until its day is over, then next year's.
export function lastSundayOfNovember(year) {
  const d = new Date(Date.UTC(year, 10, 30));
  d.setUTCDate(30 - d.getUTCDay());
  return d;
}
export function nextCatDate(now = new Date()) {
  const y = now.getUTCFullYear();
  const thisYear = lastSundayOfNovember(y);
  return now.getTime() < thisYear.getTime() + 864e5 ? thisYear : lastSundayOfNovember(y + 1);
}
const UNITS = ["weeks", "days", "months"];
function Countdown() {
  const [idx, setIdx] = useState(0);
  const cat = nextCatDate();
  const year = cat.getUTCFullYear();
  const longDate = cat.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  const days = Math.max(0, Math.ceil((cat.getTime() - Date.now()) / 864e5));
  const u = UNITS[idx];
  const n = u === "days" ? days : u === "weeks" ? Math.round(days / 7) : Math.round(days / 30.44);
  const word = n === 1 ? u.slice(0, -1) : u;
  return (
    <button
      className="p-count"
      type="button"
      onClick={() => setIdx((i) => (i + 1) % 3)}
      title={`Counting down to CAT ${year} on ${longDate}, the last Sunday of November. Click to change units.`}
      aria-label={`${n} ${word} to CAT ${year}. Click to show it in ${UNITS[(idx + 1) % 3]}.`}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
        <rect x="3.5" y="5" width="17" height="15.5" rx="2" />
        <path d="M3.5 10h17M8 3v4M16 3v4" />
      </svg>
      <span className="p-count__lines" aria-hidden="true">
        <span className="p-count__n">{n}</span>
        <span className="p-count__u">{word} to CAT</span>
      </span>
    </button>
  );
}

// ── The Today button: a box per section, then the streak ────────
// Before today's set has loaded, three blank boxes stand in.
const BLANK = SLOT_SECTION.map((section, slot) => ({ slot, section, done: false }));

function TodayButton({ open, onClick, items, n, streak, sprintOpen, stickerPop, nudge }) {
  const { fresh } = useHabit();
  return (
    <button
      className={cx("p-daily", n === 3 && "is-complete", nudge && "is-nudge")}
      type="button"
      aria-expanded={open}
      aria-controls="today-panel"
      aria-label={`Today's set: ${n} of 3 done${streak ? `, ${streak} day streak` : ""}${sprintOpen ? ". The Weekly Sprint is open" : ""}. Open`}
      onClick={onClick}
    >
      <span className="p-daily__word" aria-hidden="true">Today</span>
      <span className="p-dboxes" aria-hidden="true">
        {(items || BLANK).map((d) => (
          <span key={d.slot} className={cx("p-dbox", `p-dbox--${d.section}`, PAPER[d.section], d.done && "is-done")}>
            {SECTION_LABEL[d.section].charAt(0)}
            {d.done && <Tick fresh={fresh === d.slot} />}
          </span>
        ))}
      </span>
      <span className="p-daily__sep" aria-hidden="true" />
      <span className="p-daily__streak" aria-hidden="true">
        <Flame streak={streak} className="p-flame" />
        {streak}
      </span>
      {sprintOpen && (
        <span className={cx("p-daily__sprint", stickerPop && "is-pop")} aria-hidden="true">
          <Icon name="bolt" />
        </span>
      )}
    </button>
  );
}

// ── The Today panel: a tear-off calendar page, then the Sprint ticket ──
function istNow() {
  const now = new Date();
  const p = {};
  new Intl.DateTimeFormat("en-GB", { timeZone: TZ, weekday: "long", day: "numeric", month: "long", year: "numeric" })
    .formatToParts(now)
    .forEach((x) => { p[x.type] = x.value; });
  const short = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, weekday: "short" }).format(now);
  p.dow = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(short);
  return p;
}

function TodayPanel({ viewer, items, n, summary, side, setSide }) {
  const ref = useRef(null);
  const { sprint } = useHabit();
  const live = sprintPhase(sprint) === "open";
  useEffect(() => {
    ref.current?.querySelector('[role="tab"][aria-selected="true"]')?.focus({ preventScroll: true });
  }, []);
  // arrow keys move between the two sides, like any pair of tabs
  const onTabKey = (e) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    const to = side === "today" ? "sprint" : "today";
    setSide(to);
    ref.current?.querySelector(`#leaftab-${to}`)?.focus();
  };
  // "Enter the Sprint" and the freeze buttons change once pressed, so keep
  // focus in the panel rather than letting it fall back to the page
  const keepFocus = () => ref.current?.focus({ preventScroll: true });
  return (
    <div className="p-leaf-pop" id="today-panel" ref={ref} tabIndex={-1} role="region" aria-label="Today">
      <div className="p-leaftabs" role="tablist" aria-label="Show">
        <button type="button" role="tab" id="leaftab-today" aria-selected={side === "today"} aria-controls="leafpane"
          tabIndex={side === "today" ? 0 : -1} onKeyDown={onTabKey} onClick={() => setSide("today")}>
          Today
        </button>
        <button type="button" role="tab" id="leaftab-sprint" aria-selected={side === "sprint"} aria-controls="leafpane"
          tabIndex={side === "sprint" ? 0 : -1} onKeyDown={onTabKey} onClick={() => setSide("sprint")}
          className={cx(live && "is-live")}>
          <Icon name="bolt" />Weekly Sprint{live && <span className="p-leaftabs__on">On now</span>}
        </button>
      </div>
      <div id="leafpane" role="tabpanel" aria-labelledby={`leaftab-${side}`}>
        {side === "today"
          ? <Leaf viewer={viewer} items={items} n={n} summary={summary} keepFocus={keepFocus} />
          : <SprintLeaf viewer={viewer} />}
      </div>
    </div>
  );
}

const DOW = ["M", "T", "W", "T", "F", "S", "S"];

function Leaf({ viewer, items, n, summary, keepFocus }) {
  const { fresh, today } = useHabit();
  const t = istNow();
  const s = summary?.streak;
  const streak = s?.current || 0;
  const allFresh = n === 3 && fresh !== null;
  // while the set loads (or if it fails), the panel keeps its shape
  const rows = items || BLANK.map((b) => ({ ...b, name: "Loading…", est: "" }));
  const left = rows.filter((d) => !d.done).map((d) => SECTION_LABEL[SLOT_SECTION[d.slot]]);

  let msg;
  if (!items) msg = "Getting today's set…";
  else if (n === 3) {
    const run = streak === 1 ? "Your streak starts today." : `That's ${streak} days in a row.`;
    msg = `All three done. ${run}`;
  } else if (n === 0) msg = streak ? `Do them in any order. Finish all three to make it ${streak + 1} days in a row.` : "Do them in any order. Your streak goes up when all three are done.";
  else if (s?.todayDone) msg = `${n} of 3 done. A Keep sharp check already counts for today's streak, and the set is still here.`;
  else msg = `${n} of 3 done. Finish ${left.join(" and ")} today ${streak ? `to make it ${streak + 1} days in a row.` : "to start a streak."}`;

  // the week strip: real days once the summary's in, blank till then
  const week = s?.week?.length ? s.week : DOW.map((_, i) => ({ state: i < t.dow ? "missed" : i === t.dow ? "today" : "future" }));

  return (
    <div className="p-leaf">
      <div className="p-leaf__date">
        <span className="p-leaf__num">{t.day}</span>
        <span>
          <span className="p-leaf__month">{t.month} {t.year}</span>
          <span className="p-leaf__day">{t.weekday}</span>
        </span>
        <span className="p-leaf__stampslot">
          {n === 3 && streak > 0 && <Stamp fresh={allFresh} small="in a row">{streak === 1 ? "1 day" : `${streak} days`}</Stamp>}
        </span>
      </div>
      <ul className="p-leaf__rows" aria-label="Today's set">
        {rows.map((d) => (
          <li key={d.slot} className="p-lrow">
            <span className={cx("p-lrow__sw", PAPER[d.section], `p-sw--${d.section}`)} aria-hidden="true">{SECTION_LABEL[d.section]}</span>
            <span className="p-lrow__txt">
              <span className="sr-only">{SECTION_LABEL[SLOT_SECTION[d.slot]]}</span>
              {/* the name opens the question: to answer it, or to look at it again once it's done */}
              {items ? (
                <Link className="p-lrow__skill p-lrow__link" to={d.done ? `/daily/today?open=${d.slot + 1}` : `/daily/${d.slot + 1}`}>{d.name}</Link>
              ) : (
                <span className="p-lrow__skill">{d.name}</span>
              )}
              <span className="p-lrow__est">
                {d.done
                  ? d.stats ? `${d.stats.pctRight}% got it right. Median ${fmtTime(d.stats.medianMs)}` : "Done"
                  : d.section !== SLOT_SECTION[d.slot]
                    ? `${d.est}. In for ${SECTION_LABEL[SLOT_SECTION[d.slot]]} for now`
                    : d.est}
              </span>
            </span>
            {d.done ? (
              <Link className={cx("p-lrow__done", !d.correct && "is-no")} to={`/daily/today?open=${d.slot + 1}`} title="See the question again">
                {d.correct ? <Tick fresh={fresh === d.slot} label="Right" /> : <Cross fresh={fresh === d.slot} label="Wrong" />}
                <span aria-label={`Done in ${fmtTime(d.timeMs)}`}>{fmtTime(d.timeMs)}</span>
              </Link>
            ) : (
              <Button size="sm" to={items ? `/daily/${d.slot + 1}` : undefined} disabled={!items || undefined}>Start</Button>
            )}
          </li>
        ))}
      </ul>
      <div className="p-leaf__foot">
        <p className="p-leaf__msg">{msg}</p>
        <ol className="p-week" aria-label="This week">
          {week.map((w, i) => (
            <li key={i} className={cx(i === t.dow && "is-today", w.state === "future" && "is-future", w.state === "frozen" && "is-frozen", w.state === "repaired" && "is-repaired")}>
              <span>{DOW[i]}</span>
              <span className="p-wk" title={WEEK_TITLE[w.state]}>
                {w.state === "done" && <Tick fresh={i === t.dow && allFresh} />}
                {w.state === "frozen" && <Icon name="snow" />}
                {w.state === "repaired" && <Icon name="patch" />}
              </span>
              <span className="sr-only">{WEEK_TITLE[w.state]}</span>
            </li>
          ))}
        </ol>
        <KeepSharp keep={summary?.keepSharp} />
        <Bank viewer={viewer} summary={summary} />
        <div className="p-leaf__links">
          <Button size="sm" variant="line" to="/daily/today">Today's results</Button>
          <Button size="sm" variant="line" to="/daily/past">Earlier sets</Button>
        </div>
      </div>
    </div>
  );
}


// Keep sharp (server/skills/sharpness.js): skills at the top go rusty 7
// days after their last check. The most urgent three, then today's checks.
function KeepSharp({ keep }) {
  if (!keep || !keep.atTop) return null;
  const { due, checkedToday, dueCount } = keep;
  const line = (d) =>
    d.state === "rusty"
      ? d.days == null ? "Rusty" : `Rusty, last checked ${d.days} days ago`
      : d.rustyIn === 1 ? "Goes rusty tomorrow" : `Goes rusty in ${d.rustyIn} days`;
  return (
    <section className="p-keep" aria-labelledby="keep-h">
      <h3 className="p-keep__h" id="keep-h">Keep sharp</h3>
      {due.length || checkedToday.length ? (
        <ul className="p-leaf__rows">
          {due.map((d) => (
            <li key={d.id} className="p-lrow">
              <span className={cx("p-lrow__sw", PAPER[d.section], `p-sw--${d.section}`)} aria-hidden="true">{SECTION_LABEL[d.section]}</span>
              <span className="p-lrow__txt">
                <span className="p-lrow__skill">{d.name}</span>
                <span className={cx("p-lrow__est", d.state === "rusty" && "is-rust")}>{line(d)}</span>
              </span>
              <Button size="sm" variant={d.state === "rusty" ? "ink" : "line"} to={`/drill/${d.id}`}>Check</Button>
            </li>
          ))}
          {checkedToday.map((d) => (
            <li key={`c-${d.id}`} className="p-lrow">
              <span className={cx("p-lrow__sw", PAPER[d.section], `p-sw--${d.section}`)} aria-hidden="true">{SECTION_LABEL[d.section]}</span>
              <span className="p-lrow__txt">
                <span className="p-lrow__skill">{d.name}</span>
                <span className="p-lrow__est">{d.was === "rusty" ? "Back from rusty today" : "Checked today"}</span>
              </span>
              <span className="p-lrow__done"><Tick label="Checked" /></span>
            </li>
          ))}
        </ul>
      ) : null}
      <p className="p-keep__note">
        {due.length || checkedToday.length
          ? `${dueCount > due.length ? `${dueCount - due.length} more after these. ` : ""}A check is one round with 4 of 5 right inside par. It counts towards your streak.`
          : keep.atTop === 1
            ? "Your exam-ready skill is fresh. It goes on this list 5 days after its last check."
            : `All ${keep.atTop} of your exam-ready skills are fresh. Each goes on this list 5 days after its last check.`}
      </p>
    </section>
  );
}

const WEEK_TITLE = {
  done: "Done",
  frozen: "Missed, covered by a streak freeze",
  repaired: "Missed, repaired with points",
  missed: "Missed",
  today: "Today",
  future: "",
};

// Points, freezes and repairs. Guests are told what logging in keeps.
function Bank({ viewer, summary }) {
  const location = useLocation();
  if (!summary) return null;
  const { streak, points } = summary;
  if (viewer.kind === "guest") {
    if (!streak.current && !points.balance) return null;
    const what = [streak.current && `your ${streak.current}-day streak`, points.balance && `${points.balance} points`].filter(Boolean).join(" and ");
    return (
      <div className="p-bank">
        <p className="p-bank__t">Log in to keep {what}, and to see the answers.</p>
        <Button size="sm" variant="line" to="/login" state={{ from: location.pathname }}>Log in</Button>
      </div>
    );
  }
  // Buying happens in the points shop (/shop); here there's the balance,
  // the freezes held, and the repair offer when there's one, since that one
  // runs out at midnight.
  const f = streak.freezes;
  return (
    <div className="p-bank">
      {streak.repair && (
        <div className="p-bank__row p-bank__row--repair">
          <p className="p-bank__t">
            You missed yesterday. You can repair your {streak.repair.streak}-day streak for {streak.repair.cost} points before midnight.
          </p>
          <Button size="sm" variant="ink" to="/shop">Repair it</Button>
        </div>
      )}
      <div className="p-bank__row">
        <p className="p-bank__t">
          <b>{points.balance}</b> points. Streak freezes: {f.held} of {f.max}.
        </p>
        <Button size="sm" variant="line" to="/shop">Points shop</Button>
      </div>
    </div>
  );
}

const shortDate = (date) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", day: "numeric", month: "short" }).format(new Date(`${date}T00:00:00Z`));

// The Sprint side of the panel: the same page shape as Today's, with the
// Sprint's date, what to do now, and the way to its results.
function SprintLeaf({ viewer }) {
  const { sprint } = useHabit();
  const on = sprint?.open;
  const last = sprint?.last;
  const date = on?.date || sprint?.next?.date;
  const d = date ? new Date(`${date}T00:00:00Z`) : null;
  const fmt = (o) => (d ? new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", ...o }).format(d) : "");
  return (
    <div className="p-leaf p-leaf--sprint">
      <div className="p-leaf__date">
        <span className="p-leaf__num">{d ? fmt({ day: "numeric" }) : ""}</span>
        <span>
          <span className="p-leaf__month">{d ? `${fmt({ month: "long" })} ${fmt({ year: "numeric" })}` : "Weekly Sprint"}</span>
          <span className="p-leaf__day">{on ? "Sunday, today" : "Next Sunday"}</span>
        </span>
      </div>
      <Ticket viewer={viewer} flat />
      <div className="p-leaf__links">
        {last && <Button size="sm" variant="line" to={`/sprint/${last.id}`}>Last Sprint's results</Button>}
        <Button size="sm" variant="line" to="/sprint#spr-past">Earlier Sprints</Button>
      </div>
    </div>
  );
}

function Ticket({ viewer, flat }) {
  const { sprint, fresh } = useHabit();
  const phase = sprintPhase(sprint);
  const id = sprint?.open?.id;
  let body;
  if (phase === "off") {
    const last = sprint?.last;
    body = (
      <>
        <p className="p-ticket__s">{sprint?.next ? `Next one is on Sunday, ${shortDate(sprint.next.date)}` : "Every Sunday"}</p>
        <p className="p-ticket__r">Everyone gets the same 12 questions and 20 minutes to do them. It opens at midnight.</p>
        {!flat && (
          <Button variant="line" size="sm" to={last ? `/sprint/${last.id}` : "/sprint"}>
            {last ? "Last Sprint's results" : "How it works"}
          </Button>
        )}
        {flat && !last && <Button variant="line" size="sm" to="/sprint">How it works</Button>}
      </>
    );
  } else if (phase === "running") {
    const left = Math.max(0, Math.ceil((new Date(sprint.me.deadline) - Date.now()) / 60000));
    body = (
      <>
        <p className="p-ticket__s">You're in the middle of it</p>
        <p className="p-ticket__r">{left > 0 ? `About ${left} minute${left === 1 ? "" : "s"} left on your clock.` : "Your time is nearly up."}</p>
        <Button variant="ink" size="sm" to={`/sprint/${id}`}>Back to the Sprint</Button>
      </>
    );
  } else if (phase === "submitted") {
    body = (
      <>
        <p className="p-ticket__s">Your answers are in</p>
        <p className="p-ticket__r">Results and solutions open at midnight, when the Sprint closes.</p>
      </>
    );
  } else {
    body = (
      <>
        <p className="p-ticket__s">On now, till midnight</p>
        <p className="p-ticket__r">Everyone gets the same 12 questions and 20 minutes to do them. You get one try.</p>
        {viewer.kind === "guest" ? (
          <Button variant="ink" size="sm" to="/login?why=sprint">Log in to enter</Button>
        ) : (
          <Button variant="ink" size="sm" to="/sprint">Enter the Sprint</Button>
        )}
      </>
    );
  }
  return (
    <div className={cx("p-ticket", flat && "p-ticket--flat", phase === "open" && "is-live")}>
      <Art name="watch" className="p-ticket__art" />
      <div>
        <p className="p-ticket__k"><Icon name="bolt" />Weekly Sprint</p>
        {body}
      </div>
      {phase === "submitted" && <Stamp fresh={fresh === "sprint"}>Entered</Stamp>}
    </div>
  );
}

// ── Phone bottom bar ─────────────────────────────────────────────
function BottomBar() {
  const section = useSection();
  return (
    <nav className="p-bbar" aria-label="Sections">
      <Link className="p-b-home" to="/" aria-current={section === "home" ? "page" : undefined}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 10.5 12 4l8 6.5V20h-5v-6H9v6H4z" />
        </svg>
        Home
      </Link>
      {TABS.map((t) => (
        <Link key={t.key} to={`/${t.key}`} className={cx(`p-tab--${t.key}`, t.paper)} aria-current={section === t.key ? "page" : undefined} onClick={section === t.key ? undefined : noteTabOrigin}>
          {t.label}
        </Link>
      ))}
    </nav>
  );
}

