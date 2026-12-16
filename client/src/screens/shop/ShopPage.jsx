// /shop : what points are for. Your balance, the two things you can spend
// them on (a streak freeze and a streak repair), and every way to earn
// them. The amounts mirror the server: streaks.js (freeze, repair,
// milestones), points.js (reps, daily, levels), drill.js (Keep sharp,
// Sharp), sprintMath.js and mocks.js.
import { useState } from "react";
import { useLocation } from "react-router-dom";
import PageMeta from "../../components/PageMeta.jsx";
import { BackButton, Button, Icon } from "../../paper/ui.jsx";
import Flame from "../../paper/Flame.jsx";
import * as api from "../../api.js";
import { useViewer } from "../data.js";
import { refreshHabit, useHabit } from "../habit.js";

const EARN = [
  ["A right answer in practice", "1 point, up to 40 a day"],
  ["Finishing the day's three questions", "10 points, and 5 more if all three are right"],
  ["Opening a new level", "5 points"],
  ["Reaching level 5, or mastering a skill without levels", "20 points"],
  ["Passing a Keep sharp check on a skill that was due", "5 points"],
  ["Earning the Sharp mark on a skill", "10 points, once per skill"],
  ["Entering the Weekly Sprint", "15 points, 40 more for the top 10, and 100 for first place"],
  ["Logging a mock in Mock Doctor", "10 points, twice a week at most"],
  ["A 7, 30 or 100 day streak", "30, 100 and 300 points"],
];

export default function ShopPage() {
  const viewer = useViewer();
  const location = useLocation();
  const { summary } = useHabit();
  const [busy, setBusy] = useState(null);
  const [msg, setMsg] = useState(null);
  const guest = viewer.kind === "guest";
  const streak = summary?.streak;
  const balance = summary?.points?.balance ?? 0;
  const f = streak?.freezes || { held: 0, max: 2, cost: 50 };
  const repair = streak?.repair;

  async function spend(kind) {
    setBusy(kind);
    setMsg(null);
    try {
      await (kind === "repair" ? api.buyRepair() : api.buyFreeze());
      await refreshHabit();
      setMsg(kind === "repair" ? "Repaired. Yesterday counts now, and your streak carries on." : "Bought. It covers the next day you miss, by itself.");
    } catch (e) {
      setMsg(e.message || "That didn't go through. Try again.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <section className="p-graph" aria-labelledby="shop-h" style={{ minHeight: "calc(100vh - 68px)" }}>
      <PageMeta title="Points shop · Graspr" description="What Graspr points are for, how you earn them, and what you can spend them on." />
      <div className="p-drillbar">
        <BackButton to="/" lead="Back to the">home page</BackButton>
      </div>
      <div className="p-drill p-drill--solo">
        <div className="p-qsheet p-shop">
          <div className="p-shop__top">
            <div>
              <h1 className="p-res__h" id="shop-h">Points shop</h1>
              <p className="p-qhint p-shop__lede">Points protect your streak. They also count towards the weekly leaderboard.</p>
            </div>
            <div className="p-shop__bal" aria-label={`${balance} points`}>
              <b>{balance}</b>
              <span>points</span>
            </div>
          </div>

          {guest && (
            <div className="p-shop__guest">
              <p>You can earn points as a guest, but you need an account to keep them and to spend them.</p>
              <Button size="sm" to="/login" state={{ from: location.pathname }}>Log in or sign up</Button>
            </div>
          )}

          <h2 className="p-shop__h">Spend them</h2>
          <div className="p-shop__items">
            <article className="p-shop__item">
              <Icon name="snow" className="p-shop__ic p-shop__ic--freeze" />
              <h3>Streak freeze</h3>
              <p className="p-shop__price">{f.cost} points</p>
              <p className="p-shop__what">
                Covers one day you miss, so your streak doesn't break. It's used up by itself on the first day you miss.
                You can hold {f.max} at a time.
              </p>
              <p className="p-shop__have">You have {f.held} of {f.max}.</p>
              {!guest && (
                <Button
                  size="sm"
                  variant="ink"
                  disabled={busy !== null || f.held >= f.max || balance < f.cost || undefined}
                  onClick={() => spend("freeze")}
                >
                  {busy === "freeze" ? "Buying…" : f.held >= f.max ? "You have the most you can hold" : balance < f.cost ? `You need ${f.cost - balance} more points` : "Buy a freeze"}
                </Button>
              )}
            </article>

            <article className="p-shop__item">
              <Icon name="patch" className="p-shop__ic p-shop__ic--repair" />
              <h3>Streak repair</h3>
              <p className="p-shop__price">{repair?.cost ?? 100} points</p>
              <p className="p-shop__what">
                Missed yesterday with no freeze? A repair brings yesterday back and saves the streak. It's on offer only
                today, until midnight.
              </p>
              <p className="p-shop__have">
                {repair ? `Your ${repair.streak}-day streak can be repaired now.` : "Nothing to repair right now."}
              </p>
              {!guest && repair && (
                <Button
                  size="sm"
                  variant="ink"
                  disabled={busy !== null || balance < repair.cost || undefined}
                  onClick={() => spend("repair")}
                >
                  {busy === "repair" ? "Repairing…" : balance < repair.cost ? `You need ${repair.cost - balance} more points` : "Repair it"}
                </Button>
              )}
            </article>
          </div>
          {msg && <p className="p-shop__msg" role="status">{msg}</p>}

          <h2 className="p-shop__h">Earn them</h2>
          <ul className="p-shop__earn">
            {EARN.map(([how, pts]) => (
              <li key={how}>
                <span>{how}</span>
                <b>{pts}</b>
              </li>
            ))}
          </ul>

          <div className="p-shop__streak">
            <Flame streak={Math.max(1, streak?.current || 0)} still />
            <p>
              Your streak goes up on each day you finish the day's three questions, or pass a Keep sharp check. The
              flame in the top bar grows as the streak gets longer.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
