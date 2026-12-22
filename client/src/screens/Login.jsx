// /login and the login walls (MVP_PLAN.md §3.16, §3.18 "Login wall").
// The sign-in sheet lies on top of what it's guarding: the next question,
// the blurred answer key, or the Sprint. ?why= picks the wall:
//   limit    a guest has used their reps on a skill (D6)
//   answers  a guest wants the answers on their result (D5)
//   sprint   entering the Weekly Sprint needs an identity
//   (none)   plain "Log in or sign up"
// ?then= (or location.state.from) is where signing in goes back to.
// The copy says what logging in gets you. It never counts free questions or
// talks about what's saved on the device.
import { useEffect, useRef, useState } from "react";
import { Navigate, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import PageMeta from "../components/PageMeta.jsx";
import { BackButton } from "../paper/ui.jsx";
import SignInPanel from "./auth/SignInPanel.jsx";
import { SECTION_LABEL, fmtPar, safePath, sectionOf, useSkill, useViewer } from "./data.js";
import { useHabit } from "./habit.js";
import * as api from "../api.js";
import { track } from "../analytics.js";

// What the sheet lies on top of. `s` is the skill the wall is about, if any.
const WALLS = {
  limit: {
    h: "Log in to solve more",
    p: "Logging in is free. You'll also get the answers, with the working, for the questions you've done.",
    peek: (s) =>
      s && (
        <>
          <p className="p-peek__n"><span>Next question</span><span>par {fmtPar(s.par)}</span></p>
          <p className="p-peek__q">{s.name}</p>
          <p className="p-peek__q is-blur">{s.desc}</p>
        </>
      ),
  },
  answers: {
    h: "Log in to see the answers",
    p: "Each one comes with the working, so you can see where yours went off. It's free.",
    peek: (s) => (
      <>
        <p className="p-peek__n"><span>Answers</span>{s && <span>{s.name}</span>}</p>
        <p className="p-peek__q is-blur">1. {s ? s.desc : "Write each change as a multiplier and multiply them through."}</p>
      </>
    ),
    backLabel: "your results",
  },
  locked: {
    h: "Log in to open this skill",
    p: "Guests can try the first 3 skills in each section. Logging in opens all of them, and it's free.",
    peek: (s) =>
      s && (
        <>
          <p className="p-peek__n"><span>{s.name}</span></p>
          <p className="p-peek__q is-blur">{s.desc}</p>
        </>
      ),
  },
  sprint: {
    h: "Log in to enter the Sprint",
    p: "Scores go on a leaderboard, so it needs to know who you are. It's free.",
    peek: () => (
      <>
        <p className="p-peek__n"><span>Weekly Sprint</span><span>20 minutes</span></p>
        <p className="p-peek__q">12 questions, the same for everyone: 4 from QA, 4 from DILR and 4 from VARC.</p>
      </>
    ),
    back: { to: "/sprint", label: "the Sprint" },
    then: "/sprint",
  },
  mocks: {
    h: "Log in to use Mock Doctor",
    p: "Your mocks are kept in your account, so they're there on any device. It's free.",
    peek: () => (
      <>
        <p className="p-peek__n"><span>Mock Doctor</span><span>Sample report</span></p>
        <p className="p-peek__q">15 questions lost. Most went on taking too long (5) and calculation slips (3).</p>
      </>
    ),
    back: { to: "/mocks", label: "Mock Doctor" },
    then: "/mocks",
  },
  login: {
    h: "Log in or sign up",
    p: "It's the same step either way. If you're new, logging in for the first time sets up your account.",
  },
};

// The server sends Google failures back here as ?error=<code>.
const GOOGLE_ERRORS = {
  google_cancelled: "Google sign-in was cancelled. Try again, or get a code by email.",
  google_state_invalid: "That Google sign-in took too long. Try it again.",
  google_no_email: "Google didn't share your email address, so we couldn't log you in. Get a code by email instead.",
  google_unverified: "Google hasn't confirmed the email on that account, so we couldn't log you in with it. Get a code by email instead.",
};
const GOOGLE_FAILED = "Google sign-in didn't work. Try again, or get a code by email.";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const viewer = useViewer();
  const { summary } = useHabit();
  const why = WALLS[searchParams.get("why")] ? searchParams.get("why") : "login";
  const wall = WALLS[why];
  const then = safePath(location.state?.from) || safePath(searchParams.get("then")) || wall.then || "/";

  // the skill the wall is about, read off where signing in goes back to
  const skillId = /^\/(?:drill|practice)\/([a-z0-9-]+)/.exec(then)?.[1] || null;
  const { data } = useSkill(skillId);
  const skill = data && { name: data.skill.name, desc: data.skill.desc, par: data.stats.par };
  const section = skillId ? sectionOf(skillId) : null;
  const back = wall.back || (why !== "login" && {
    to: why === "answers" ? then : section ? `/${section}` : "/",
    label: why === "answers" ? wall.backLabel : section ? SECTION_LABEL[section] : "the home page",
  });

  const errCode = searchParams.get("error");
  const initialError = errCode ? GOOGLE_ERRORS[errCode] || GOOGLE_FAILED : null;

  // Someone already logged in who lands here goes straight on. Decided once,
  // on arrival, so it doesn't race the navigate after signing in below.
  const arrivedIn = useRef(null);
  if (arrivedIn.current === null && !viewer.loading) arrivedIn.current = viewer.kind === "user";

  // Set by api.js when a 401 mid-session means the token died. Read in an
  // effect, not a useState initializer: StrictMode double-invokes those and
  // the removeItem would consume the flag on the throwaway first call.
  const [sessionExpired, setSessionExpired] = useState(false);
  useEffect(() => {
    if (sessionStorage.getItem("graspr_session_expired")) {
      sessionStorage.removeItem("graspr_session_expired");
      setSessionExpired(true);
    }
  }, []);

  // For Admin, then Funnel and PostHog: which wall a guest saw (once per
  // visit to the page), and where a Google sign-in started from, since that
  // one comes back through /oauth/callback instead of signedIn below.
  const noted = useRef(false);
  useEffect(() => {
    if (noted.current || viewer.loading || arrivedIn.current) return;
    noted.current = true;
    try {
      sessionStorage.setItem("graspr_wall", why);
    } catch {
      // ignore
    }
    if (why === "login") return;
    track("login_wall_shown", { why });
    if (viewer.kind === "guest") api.noteWall(why);
  }, [why, viewer.loading, viewer.kind]);

  function signedIn(result) {
    const method = result?.method || "email";
    if (result?.isNew) track("signup", { method });
    if (why !== "login") track("login_converted", { why, method });
    navigate(then, { replace: true, state: { justIn: /\/result$/.test(then), openToday: false } });
  }

  if (arrivedIn.current) return <Navigate to={then} replace />;
  const peek = wall.peek?.(skill);
  // the section they came from, so the page doesn't change colour under them
  const from = then.match(/(?:drill|practice)\/(qa|dilr|varc)-|^\/(qa|dilr|varc)\b/);
  const paper = { dilr: "p-manila", varc: "p-page" }[from?.[1] || from?.[2]] || "p-graph";

  return (
    <section className={paper} aria-labelledby="wall-h" style={{ minHeight: "calc(100vh - 68px)" }}>
      <PageMeta title={`${wall.h} · Graspr`} description="Log in or sign up to Graspr with Google or an email code." />
      <div className="p-wall">
        <div className="p-wall__stack">
          {peek && <div className="p-peek p-graph" aria-hidden="true">{peek}</div>}
          <div className="p-wsheet">
            <h1 className="p-wall__h" id="wall-h">{wall.h}</h1>
            <p className="p-wall__p">{wall.p}</p>
            <Keep summary={viewer.kind === "guest" ? summary : null} />
            {sessionExpired && (
              <p className="p-wform__msg" role="status">You were logged out. Log back in to pick up where you left off.</p>
            )}
            <SignInPanel then={then} initialError={initialError} onSignedIn={signedIn} />
            <p className="p-wall__legal">
              By continuing, you confirm you're 18 or older and agree to the{" "}
              <a href="/terms" target="_blank" rel="noreferrer">Terms</a> and the{" "}
              <a href="/privacy" target="_blank" rel="noreferrer">Privacy Policy</a>.
            </p>
          </div>
        </div>
        {back && (
          <div className="p-wall__out">
            <BackButton to={back.to} lead="Back to">{back.label}</BackButton>
          </div>
        )}
      </div>
    </section>
  );
}

// "Log in to keep your 4-day streak and 37 points." What a guest has built
// up moves to the account when they log in (MVP_PLAN.md §3.1, §3.7).
function Keep({ summary }) {
  if (!summary) return null;
  const streak = summary.streak?.current || 0;
  const points = summary.points?.balance || 0;
  if (!streak && !points) return null;
  const what = [streak && `your ${streak}-day streak`, points && `${points} ${points === 1 ? "point" : "points"}`].filter(Boolean).join(" and ");
  return <p className="p-wall__keep">Log in to keep {what}. They move to your account.</p>;
}
