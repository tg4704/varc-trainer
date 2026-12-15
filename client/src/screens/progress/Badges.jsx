// Badges with art (R0, MVP_PLAN.md §13 item 10): a round stamp for each kind
// of badge, a one-row strip for the Progress page, and /progress/badges with
// all of them. Art is drawn here in SVG, ink lines on a coloured disc; badges
// still to earn are the same stamp in grey, dashed.
import { Link, useSearchParams } from "react-router-dom";
import PageMeta from "../../components/PageMeta.jsx";
import { BackButton, Button, cx } from "../../paper/ui.jsx";
import { fmtDay } from "../data.js";

// which drawing and colour a badge id gets
function kindOf(id) {
  if (id === "first-rep") return { art: "pencil", tone: "hl" };
  if (id === "first-daily") return { art: "leaf", tone: "manila" };
  if (id.startsWith("streak-")) return { art: "flame", tone: "stamp", n: id.slice(7) };
  if (id.startsWith("explorer-")) return { art: "compass", tone: id.slice(9) };
  if (id === "sprint-first") return { art: "bolt", tone: "pen" };
  if (id === "sprint-top10") return { art: "ribbon", tone: "pen", n: "10" };
  if (id === "mocks-5") return { art: "chart", tone: "manila", n: "5" };
  if (id.startsWith("master:")) return { art: "star", tone: "hl" };
  if (id.startsWith("month:")) return { art: "month", tone: "qa" };
  return { art: "star", tone: "manila" };
}

const INK = "#1A2131";

function Art({ art, n }) {
  const s = { fill: "none", stroke: INK, strokeWidth: 3.2, strokeLinecap: "round", strokeLinejoin: "round" };
  switch (art) {
    case "pencil":
      return (
        <g {...s}>
          <path d="M22 58 L50 30 L58 38 L30 66 L20 68 Z" fill="#F4C430" />
          <path d="M46 34 L54 42" />
          <path d="M22 58 L30 66" />
          <path d="M40 74 l6 6 l14 -16" strokeWidth="4" />
        </g>
      );
    case "leaf":
      return (
        <g {...s}>
          <rect x="24" y="26" width="48" height="46" rx="5" fill="#F3F1EB" />
          <path d="M24 38 H72" />
          <path d="M34 22 v8 M62 22 v8" />
          <text x="48" y="65" textAnchor="middle" fontSize="24" fontWeight="800" fill={INK} stroke="none" fontFamily="Figtree, sans-serif">1</text>
        </g>
      );
    case "flame":
      return (
        <g {...s}>
          <path d="M48 20 C58 34 68 42 68 56 A20 20 0 0 1 28 56 C28 46 34 40 38 32 C40 40 44 42 46 42 C46 34 46 28 48 20 Z" fill="#F4C430" />
          <text x="48" y="66" textAnchor="middle" fontSize={String(n).length > 2 ? 15 : 19} fontWeight="800" fill={INK} stroke="none" fontFamily="Figtree, sans-serif">{n}</text>
        </g>
      );
    case "compass":
      return (
        <g {...s}>
          <circle cx="48" cy="48" r="24" fill="#F3F1EB" />
          <path d="M48 30 L54 48 L48 66 L42 48 Z" fill={INK} />
          <path d="M48 20 v5 M48 71 v5 M20 48 h5 M71 48 h5" />
        </g>
      );
    case "bolt":
      return (
        <g {...s}>
          <path d="M54 18 L30 52 H46 L40 78 L66 42 H50 Z" fill="#F4C430" />
        </g>
      );
    case "ribbon":
      return (
        <g {...s}>
          <path d="M38 58 L32 80 L42 74 L48 82 L50 62" fill="#F3F1EB" />
          <path d="M58 58 L64 80 L54 74 L48 82" fill="#F3F1EB" />
          <circle cx="48" cy="44" r="20" fill="#F4C430" />
          <text x="48" y="51" textAnchor="middle" fontSize="18" fontWeight="800" fill={INK} stroke="none" fontFamily="Figtree, sans-serif">{n}</text>
        </g>
      );
    case "chart":
      return (
        <g {...s}>
          <rect x="26" y="22" width="44" height="54" rx="5" fill="#F3F1EB" />
          <path d="M34 62 L42 50 L50 56 L62 38" />
          <path d="M40 22 v-4 h16 v4" />
        </g>
      );
    case "month":
      return (
        <g {...s}>
          <rect x="22" y="24" width="52" height="50" rx="5" fill="#F3F1EB" />
          <path d="M22 36 H74" />
          {[0, 1, 2, 3].map((r) =>
            [0, 1, 2, 3, 4].map((c) => <path key={`${r}${c}`} d={`M${30 + c * 9} ${45 + r * 8} l2.5 2.5 l4 -4.5`} strokeWidth="2.2" />)
          )}
        </g>
      );
    default:
      return (
        <g {...s}>
          <path d="M48 20 L56 38 L76 40 L61 53 L66 73 L48 62 L30 73 L35 53 L20 40 L40 38 Z" fill="#F4C430" />
        </g>
      );
  }
}

export function BadgeArt({ id, todo, size = 72 }) {
  const k = kindOf(id);
  return (
    <svg className={cx("p-bart", `p-bart--${k.tone}`, todo && "is-todo")} viewBox="0 0 96 96" width={size} height={size} aria-hidden="true">
      <circle cx="48" cy="48" r="44" className="p-bart__disc" />
      <circle cx="48" cy="48" r="38" className="p-bart__ring" />
      <Art art={k.art} n={k.n} />
    </svg>
  );
}

// Progress page: one row of earned badges, newest first, and a way to all of them.
export function BadgeRow({ badges }) {
  const earned = [...badges.earned].sort((a, b) => String(b.earnedAt).localeCompare(String(a.earnedAt)));
  return (
    <section className="p-prog__sec" aria-labelledby="badges-h">
      <div className="p-prog__headrow">
        <h2 className="p-pg__h2" id="badges-h">Badges</h2>
        <Button size="sm" variant="line" to="/progress/badges">See all {earned.length + badges.toEarn.length}</Button>
      </div>
      {earned.length ? (
        <ul className="p-brow">
          {earned.map((b) => (
            <li key={b.id} title={`${b.name}. ${b.desc}`}>
              <BadgeArt id={b.id} />
              <span className="p-brow__name">{b.name}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="p-pg__empty">No badges yet. Your first comes with your first answer.</p>
      )}
    </section>
  );
}

// /progress/badges
export function BadgesPage({ badges }) {
  // opened from the profile card (?from=profile): go back there
  const fromProfile = useSearchParams()[0].get("from") === "profile";
  return (
    <div className="p-pg p-prog">
      <PageMeta title="Badges · Graspr" description="Every badge you've earned and the ones still to earn." />
      {fromProfile
        ? <BackButton to="/profile" lead="Back to your">Profile</BackButton>
        : <BackButton to="/progress" lead="Back to">Progress</BackButton>}
      <header className="p-pg__head">
        <h1 className="p-pg__t">Badges</h1>
        <p className="p-pg__sub">
          {badges ? `${badges.earned.length} earned, ${badges.toEarn.length} still to earn.` : "Loading…"}
        </p>
      </header>
      {badges && (
        <>
          {badges.earned.length > 0 && (
            <ul className="p-bgrid">
              {badges.earned.map((b) => (
                <li key={b.id} className="p-bcard">
                  <BadgeArt id={b.id} size={84} />
                  <span className="p-bcard__name">{b.name}</span>
                  <span className="p-bcard__desc">{b.desc}</span>
                  <span className="p-bcard__at">{fmtDay(b.earnedAt)}</span>
                </li>
              ))}
            </ul>
          )}
          {badges.toEarn.length > 0 && (
            <>
              <h2 className="p-pg__h2 p-bgrid__h">Still to earn</h2>
              <ul className="p-bgrid">
                {badges.toEarn.map((b) => (
                  <li key={b.id} className="p-bcard is-todo">
                    <BadgeArt id={b.id} size={84} todo />
                    <span className="p-bcard__name">{b.name}</span>
                    <span className="p-bcard__desc">{b.desc}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
          <p className="p-bgrid__foot">{fromProfile
            ? <Link className="p-minibtn" to="/profile">Back to your Profile</Link>
            : <Link className="p-minibtn" to="/progress">Back to Progress</Link>}</p>
        </>
      )}
    </div>
  );
}
