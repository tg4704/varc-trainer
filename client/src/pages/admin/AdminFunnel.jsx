// The guest funnel and daily numbers (MVP_PLAN.md §3.15). Counted from the
// database, not PostHog, so it works for everyone, including people who
// declined analytics. A guest is counted once: when they first answered
// a question, first hit a login wall, and signed in.
import { useEffect, useState } from "react";
import { admin } from "../../api.js";
import { Card, CardContent } from "../../components/ui/card.jsx";
import { SECTION, Tabs, fmtDay, pct } from "./gymShared.jsx";

const WHY = {
  limit: "Out of free questions on a skill",
  answers: "Wanted the answers",
  sprint: "Wanted to enter the Sprint",
  mocks: "Wanted Mock Doctor",
  discuss: "Wanted the discussion",
};

// One step of the funnel: a bar as long as its share of the first step.
function Step({ label, n, of, prev }) {
  const w = of ? Math.max(2, (n / of) * 100) : 0;
  return (
    <div className="grid grid-cols-[minmax(0,13rem)_minmax(0,1fr)_7rem] items-center gap-3 text-sm">
      <span className="text-foreground">{label}</span>
      <div className="h-5 rounded bg-muted overflow-hidden" title={`${n} (${pct(n, of) || "0%"} of new guests)`}>
        <div className="h-full rounded bg-primary" style={{ width: `${w}%` }} />
      </div>
      <span className="text-right tabular-nums">
        <span className="font-semibold text-foreground">{n}</span>
        {prev != null && <span className="text-muted-foreground"> ({pct(n, prev) || "0%"})</span>}
      </span>
    </div>
  );
}

export function GymNumbers({ data }) {
  const { today, wall, feedback } = data;
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      <Stat label="Answering today" value={today.guests + today.users} sub={`${today.users} signed in, ${today.guests} guests`} />
      <Stat label="Questions answered" value={today.reps} sub={`today; ${data.repsPerDay} a day over ${data.days} days`} />
      <Stat
        label="Login wall to sign-in"
        value={wall.rate == null ? "None yet" : `${wall.rate}%`}
        sub={`${wall.converted} of ${wall.shown} guests, last ${data.days} days`}
      />
      <Stat
        label="Feedback"
        value={`${feedback.unread} unread`}
        sub={`${feedback.recent} in ${data.days} days${feedback.avgRating ? `, average ${feedback.avgRating} of 5` : ""}`}
      />
    </div>
  );
}

function Stat({ label, value, sub }) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="text-xs font-medium text-muted-foreground">{label}</div>
        <div className="mt-1 text-2xl font-bold text-foreground">{value}</div>
        {sub && <div className="mt-0.5 text-xs text-muted-foreground">{sub}</div>}
      </CardContent>
    </Card>
  );
}

export function TopSkills({ rows }) {
  if (!rows.length) return <p className="text-sm text-muted-foreground">No questions answered in this time.</p>;
  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="text-left text-xs text-muted-foreground">
          <th className="py-1.5 font-medium">Skill</th>
          <th className="py-1.5 font-medium text-right">Answers</th>
          <th className="py-1.5 font-medium text-right">Right</th>
          <th className="py-1.5 font-medium text-right">People</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((s) => (
          <tr key={s.skillId} className="border-t border-border">
            <td className="py-1.5">{SECTION[s.section] ? `${SECTION[s.section]}: ` : ""}{s.name}</td>
            <td className="py-1.5 text-right tabular-nums">{s.reps}</td>
            <td className="py-1.5 text-right tabular-nums">{pct(s.right, s.reps)}</td>
            <td className="py-1.5 text-right tabular-nums">{s.people}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function AdminFunnel() {
  const [days, setDays] = useState(14);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    setError(null);
    admin.funnel(days).then(setData, (e) => setError(e.message));
  }, [days]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-foreground">Funnel</h1>
        <p className="text-sm text-muted-foreground mt-1">
          How guests become students. Days are India time. Counted from the app's own records, so it includes people who
          said no to analytics cookies.
        </p>
      </div>

      <Tabs label="How far back" value={String(days)} onChange={(v) => setDays(Number(v))} options={[["7", "7 days"], ["14", "14 days"], ["30", "30 days"]]} />

      {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
      {!data ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : (
        <>
          <GymNumbers data={data} />

          <Card>
            <CardContent className="pt-5 space-y-3">
              <h2 className="font-semibold text-foreground">Guests who arrived in the last {data.days} days</h2>
              <Step label="Arrived and did something" n={data.cohort.guests} of={data.cohort.guests} />
              <Step label="Answered a question" n={data.cohort.tried} of={data.cohort.guests} prev={data.cohort.guests} />
              <Step label="Hit a login wall" n={data.cohort.walled} of={data.cohort.guests} prev={data.cohort.tried} />
              <Step label="Signed in" n={data.cohort.signedIn} of={data.cohort.guests} prev={data.cohort.walled} />
              <p className="text-xs text-muted-foreground">
                The percentage in brackets is of the step above it. Someone can sign in without hitting a wall, so the
                last step can be bigger than the one before.
              </p>
            </CardContent>
          </Card>

          <div className="grid md:grid-cols-2 gap-3">
            <Card>
              <CardContent className="pt-5 space-y-2">
                <h2 className="font-semibold text-foreground">Which wall they hit</h2>
                {data.wall.byWhy.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No guest has hit a wall in this time.</p>
                ) : (
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-xs text-muted-foreground">
                        <th className="py-1.5 font-medium">Wall</th>
                        <th className="py-1.5 font-medium text-right">Guests</th>
                        <th className="py-1.5 font-medium text-right">Signed in</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.wall.byWhy.map((w) => (
                        <tr key={w.why} className="border-t border-border">
                          <td className="py-1.5">{WHY[w.why] || w.why}</td>
                          <td className="py-1.5 text-right tabular-nums">{w.shown}</td>
                          <td className="py-1.5 text-right tabular-nums">{w.converted} ({pct(w.converted, w.shown) || "0%"})</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-5 space-y-2">
                <h2 className="font-semibold text-foreground">Top skills</h2>
                <TopSkills rows={data.topSkills} />
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardContent className="pt-5 space-y-2">
              <h2 className="font-semibold text-foreground">Day by day</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm min-w-[720px]">
                  <thead>
                    <tr className="text-left text-xs text-muted-foreground">
                      <th className="py-1.5 font-medium">Day</th>
                      <th className="py-1.5 font-medium text-right">Answers</th>
                      <th className="py-1.5 font-medium text-right">Signed in answering</th>
                      <th className="py-1.5 font-medium text-right">Guests answering</th>
                      <th className="py-1.5 font-medium text-right">New guests</th>
                      <th className="py-1.5 font-medium text-right">Walls</th>
                      <th className="py-1.5 font-medium text-right">Guests signed in</th>
                      <th className="py-1.5 font-medium text-right">New accounts</th>
                      <th className="py-1.5 font-medium text-right">Dailies done</th>
                      <th className="py-1.5 font-medium text-right">Feedback</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...data.series].reverse().map((d) => (
                      <tr key={d.date} className="border-t border-border">
                        <td className="py-1.5 whitespace-nowrap">{fmtDay(d.date)}</td>
                        <td className="py-1.5 text-right tabular-nums">{d.reps}</td>
                        <td className="py-1.5 text-right tabular-nums">{d.users}</td>
                        <td className="py-1.5 text-right tabular-nums">{d.guests}</td>
                        <td className="py-1.5 text-right tabular-nums">{d.newGuests}</td>
                        <td className="py-1.5 text-right tabular-nums">{d.walled}</td>
                        <td className="py-1.5 text-right tabular-nums">{d.signedIn}</td>
                        <td className="py-1.5 text-right tabular-nums">{d.signups}</td>
                        <td className="py-1.5 text-right tabular-nums">{d.dailies}</td>
                        <td className="py-1.5 text-right tabular-nums">{d.feedback}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
