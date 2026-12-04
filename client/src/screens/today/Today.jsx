// Today (MVP_PLAN.md §3.17): the Daily Three, streak and points, "pick up
// where you left off", one suggested skill and a short "what's new".
// M1: a skeleton on sample data (screens/demo.js). M5 wires the real daily,
// streak and points.
import PageMeta from "../../components/PageMeta.jsx";
import { Sheet, Button, Stamp, fmtSec, cx } from "../../paper/ui.jsx";
import { Tick, Cross, EmptyBox } from "../../paper/marks.jsx";
import { useViewer, useDailyDemoState, DAILY, CONTINUE, SUGGEST, NEWS } from "../demo.js";

const TZ = "Asia/Kolkata";

function istParts(date = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", { timeZone: TZ, weekday: "long", day: "numeric", month: "long" })
      .formatToParts(date)
      .map((p) => [p.type, p.value])
  );
  const short = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, day: "numeric", month: "short" }).format(date);
  return { weekday: parts.weekday, day: parts.day, month: parts.month, short };
}

// Monday = 0 … Sunday = 6, in IST
function istWeekdayIndex(date = new Date()) {
  const name = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, weekday: "short" }).format(date);
  return ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(name);
}

export default function Today() {
  const viewer = useViewer();
  const daily = useDailyDemoState();
  const { weekday, day, month, short } = istParts();
  const isGuest = viewer.kind === "guest";
  const firstVisit = isGuest && viewer.points === 0 && daily === "todo";

  // sample states: "started" = the QA item answered; "done" = all three
  const items = DAILY.map((it, i) => ({
    ...it,
    result: daily === "done" || (daily === "started" && i === 0) ? it.result : null,
  }));
  const doneCount = items.filter((it) => it.result).length;

  return (
    <>
      <PageMeta
        title="Today · Graspr"
        description="Short daily drills for every CAT section. Do today's three: one QA, one DILR and one VARC question."
      />
      <div className="mx-auto max-w-[1080px] px-5 pb-16 pt-8 sm:px-8 md:pt-12">
        {firstVisit && (
          <p className="mb-8 max-w-[600px] font-reading text-[19px] leading-[1.6] text-ink md:mb-10">
            Graspr trains the small skills behind CAT questions, a few minutes at a time. Start with today's three.
            You don't need an account.
          </p>
        )}

        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_288px] lg:gap-16">
          <section aria-labelledby="today-heading">
            <h1 id="today-heading" className="font-display text-[34px] font-normal leading-[1.1] tracking-[-0.015em] md:text-[44px]">
              {weekday}, {day} {month}
            </h1>
            <p className="mt-2 text-[15px] text-ink-soft">
              Today's three: one question from each section, about 10 minutes.
            </p>

            <Sheet margin className="mt-6">
              <ul>
                {items.map((it) => (
                  <li key={it.section} className="relative border-b border-rule py-5 pr-5 sm:pr-7">
                    <span className="p-margin-slot">
                      {it.result === "right" ? <Tick size={24} /> : it.result === "wrong" ? <Cross size={22} /> : <EmptyBox />}
                    </span>
                    <div className="flex items-baseline gap-4">
                      <span className="hidden w-11 shrink-0 text-[13px] font-semibold text-ink-soft sm:block">{it.section}</span>
                      <div className="min-w-0 flex-1">
                        {/* on phones the section sits above the skill, so the name gets the full width */}
                        <p className="mb-0.5 text-[12.5px] font-semibold text-ink-soft sm:hidden">{it.section}</p>
                        <p className="font-reading text-[19px] leading-snug text-ink">{it.skill}</p>
                        {daily === "done" && (
                          <p className="mt-1 text-[13.5px] leading-snug text-ink-soft">
                            {it.solvedPct}% of today's solvers got this. Median {fmtSec(it.medianSec)}.
                          </p>
                        )}
                      </div>
                      <span className="shrink-0 text-[13.5px] tabular-nums text-ink-soft">
                        {it.result ? <span className="font-mono">{fmtSec(it.yourSec)}</span> : `${it.minutes} min`}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-3 py-6 pr-5 sm:pr-7">
                {daily === "todo" && (
                  <Button size="lg" to="/daily">Start today's three</Button>
                )}
                {daily === "started" && (
                  <>
                    <Button size="lg" to="/daily">Continue with DILR</Button>
                    <span className="text-[14px] text-ink-soft">{doneCount} of 3 done</span>
                  </>
                )}
                {daily === "done" && isGuest && (
                  <>
                    <Button size="lg" to="/login">Log in to see solutions</Button>
                    <span className="max-w-[260px] text-[13.5px] leading-snug text-ink-soft">
                      Your streak and points are kept for you when you log in.
                    </span>
                  </>
                )}
                {daily === "done" && !isGuest && (
                  <>
                    <Button size="lg" variant="secondary" to="/daily">See solutions</Button>
                    <Button variant="quiet" to="/daily">Discuss today's three</Button>
                  </>
                )}
                {daily === "done" && <Stamp date={short} className="ml-auto mr-1" />}
              </div>
            </Sheet>
          </section>

          <aside className="divide-y divide-rule lg:pt-[88px]">
            <StreakBlock viewer={viewer} todayDone={daily === "done"} />
            {!isGuest && (
              <AsideBlock title="Pick up where you left off">
                <p className="font-reading text-[18px] leading-snug">{CONTINUE.name}</p>
                <p className="mt-1 text-[14px] text-ink-soft">{CONTINUE.where}. {CONTINUE.progress}</p>
                <Button variant="quiet" to={CONTINUE.to} className="mt-2">Continue practising</Button>
              </AsideBlock>
            )}
            <AsideBlock title={isGuest ? "Or try a skill" : "Try next"}>
              <p className="font-reading text-[18px] leading-snug">{SUGGEST.name}</p>
              <p className="mt-1 text-[14px] leading-snug text-ink-soft">{SUGGEST.blurb}</p>
              <Button variant="quiet" to={SUGGEST.to} className="mt-2">Open the skill</Button>
            </AsideBlock>
            <AsideBlock title="What's new" small>
              <p className="text-[14px] font-medium leading-snug">{NEWS.title}</p>
              <p className="mt-1 text-[14px] leading-snug text-ink-soft">{NEWS.body}</p>
            </AsideBlock>
          </aside>
        </div>
      </div>
    </>
  );
}

function AsideBlock({ title, small = false, children }) {
  return (
    <section className="py-7 first:pt-0">
      <h2 className={cx("mb-3", small ? "text-[14px] font-semibold text-ink-soft" : "font-display text-[20px] font-medium leading-tight")}>
        {title}
      </h2>
      {children}
    </section>
  );
}

// This week as seven boxes, Monday to Sunday, ticked in ink for each day the
// Daily Three was finished. Today's box is outlined.
function StreakBlock({ viewer, todayDone }) {
  const today = istWeekdayIndex();
  const streak = viewer.streak;
  // days before today in the current run (the streak already counts today if it's done)
  const runBeforeToday = streak - (todayDone ? 1 : 0);
  const days = ["M", "T", "W", "T", "F", "S", "S"].map((d, i) => {
    const done = i < today ? today - i <= runBeforeToday : i === today && todayDone;
    return { d, done, isToday: i === today, future: i > today };
  });
  const names = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

  return (
    <section className="pb-7">
      <h2 className="mb-3 font-display text-[20px] font-medium leading-tight">
        {streak > 0 ? `${streak}-day streak` : "Start a streak"}
      </h2>
      <ol className="flex gap-1.5" aria-label="This week">
        {days.map((x, i) => (
          <li key={i} className="flex flex-col items-center gap-1.5">
            <span className={cx("text-[12px]", x.isToday ? "font-semibold text-ink" : "text-ink-soft")}>{x.d}</span>
            <span
              className={cx(
                "grid h-9 w-9 place-items-center rounded-[2px] border bg-sheet",
                x.isToday ? "border-pen border-[1.5px]" : "border-rule-strong",
                x.future && "border-dashed border-rule bg-transparent"
              )}
              aria-label={`${names[i]}: ${x.done ? "done" : x.future ? "to come" : x.isToday ? "today, not done yet" : "not done"}`}
            >
              {x.done && <Tick tone="pen" size={22} title="Done" />}
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-3 text-[14px] leading-snug text-ink-soft">
        {streak > 0
          ? `Best: ${viewer.bestStreak} days. You have ${viewer.points} points and ${viewer.freezes} streak freeze${viewer.freezes === 1 ? "" : "s"}.`
          : "Finish today's three to tick off your first day."}
      </p>
    </section>
  );
}
