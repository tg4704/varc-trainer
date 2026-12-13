import { useEffect, useState } from "react";
import { admin } from "../../api.js";
import { Card, CardContent } from "../../components/ui/card.jsx";
import { Link } from "react-router-dom";
import { GymNumbers, TopSkills } from "./AdminFunnel.jsx";

function Stat({ label, value, sub }) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {label}
        </div>
        <div className="mt-1 text-2xl font-bold text-foreground">{value}</div>
        {sub && <div className="mt-0.5 text-xs text-muted-foreground">{sub}</div>}
      </CardContent>
    </Card>
  );
}

function fmtUsd(n) {
  n = Number(n);
  if (!Number.isFinite(n)) return "-";
  if (n < 0.01) return `$${n.toFixed(4)}`;
  return `$${n.toFixed(2)}`;
}

export default function AdminOverview() {
  const [data, setData] = useState(null);
  const [gym, setGym] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    admin.overview().then(setData).catch((e) => setError(e.message));
    admin.funnel(7).then(setGym).catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="text-destructive">{error}</p>;
  if (!data) return <p className="text-muted-foreground">Loading…</p>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Overview</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          What's happening on Graspr. Skill gym numbers are by India day.
        </p>
      </div>

      {gym && (
        <section className="space-y-3" aria-labelledby="gym-h">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="gym-h" className="text-lg font-semibold text-foreground">Skill gym, last 7 days</h2>
            <div className="flex gap-4 text-sm">
              <Link className="underline text-muted-foreground hover:text-foreground" to="/admin/funnel">Funnel</Link>
              <Link className="underline text-muted-foreground hover:text-foreground" to="/admin/feedback">Feedback inbox</Link>
              <Link className="underline text-muted-foreground hover:text-foreground" to="/admin/reports">
                Problem reports{gym.flagsOpen ? ` (${gym.flagsOpen} open)` : ""}
              </Link>
            </div>
          </div>
          <GymNumbers data={gym} />
          <Card>
            <CardContent className="pt-5 space-y-2">
              <h3 className="font-semibold text-foreground">Top skills this week</h3>
              <TopSkills rows={gym.topSkills.slice(0, 5)} />
            </CardContent>
          </Card>
        </section>
      )}

      <h2 className="text-lg font-semibold text-foreground">Accounts and the old app</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Stat label="Users"          value={data.users} sub={`${data.admins} admin`} />
        <Stat label="Active users"   value={data.activeUsers} sub={`last ${data.activeWindowDays} days`} />
        <Stat label="Sessions"       value={data.sessions} />
        <Stat label="Attempts"       value={data.attempts} />
        <Stat label="Questions"      value={data.questionsActive} sub={`${data.questionsInactive} inactive`} />
        <Stat label="Open flags"     value={data.flagsOpen} />
        <Stat label="AI calls"       value={data.apiCallCount} />
        <Stat label="AI spend (all)" value={fmtUsd(data.totalCostUsd)} />
      </div>
    </div>
  );
}
