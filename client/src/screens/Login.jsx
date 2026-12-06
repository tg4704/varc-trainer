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
import { useEffect, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import PageMeta from "../components/PageMeta.jsx";
import { BackButton } from "../paper/ui.jsx";
import SignInPanel from "./auth/SignInPanel.jsx";
import { DRILLS, useViewer } from "./demo.js";

const SAMPLE = DRILLS["percent-multipliers"].questions[4];

const WALLS = {
  limit: {
    h: "Log in to solve more",
    p: "Logging in is free. You'll also get the answers, with the working, for the questions you've done.",
    peek: (
      <>
        <p className="p-peek__n"><span>Question 5 of 5</span><span>par 90s</span></p>
        <p className="p-peek__q">{SAMPLE.q}</p>
        <div className="p-peek__o"><span>{SAMPLE.options[0]}</span><span>{SAMPLE.options[1]}</span></div>
      </>
    ),
    back: { to: "/qa", lead: "Back to", label: "QA" },
  },
  answers: {
    h: "Log in to see the answers",
    p: "Each one comes with the working, so you can see where yours went off. It's free.",
    peek: (
      <>
        <p className="p-peek__n"><span>Answers</span><span>Percent multipliers</span></p>
        <p className="p-peek__q is-blur">1. Write each change as a multiplier and multiply them through, so the two steps become one number you can read off.</p>
      </>
    ),
    back: { lead: "Back to", label: "your results" },
  },
  sprint: {
    h: "Log in to enter the Sprint",
    p: "Scores go on a leaderboard, so it needs to know who you are. It's free.",
    peek: (
      <>
        <p className="p-peek__n"><span>Weekly Sprint</span><span>20 minutes</span></p>
        <p className="p-peek__q">12 questions, the same for everyone: 4 from QA, 4 from DILR and 4 from VARC.</p>
      </>
    ),
    back: { to: "/", lead: "Back to", label: "the home page" },
    then: "/",
  },
  login: {
    h: "Log in or sign up",
    p: "It's the same step either way. If you're new, logging in for the first time sets up your account.",
  },
};

// Only same-site paths, so ?then= can't send anyone off to another site.
const safePath = (p) => (typeof p === "string" && p.startsWith("/") && !p.startsWith("//") ? p : null);

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const viewer = useViewer();
  const why = WALLS[searchParams.get("why")] ? searchParams.get("why") : "login";
  const wall = WALLS[why];
  const then = safePath(location.state?.from) || safePath(searchParams.get("then")) || wall.then || "/";
  const back = wall.back && { ...wall.back, to: wall.back.to || then };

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

  function signedIn() {
    const wasGuest = viewer.kind === "guest";
    navigate(then, {
      replace: true,
      state: { justIn: wasGuest && /\/result$/.test(then), openToday: why === "sprint" },
    });
  }

  return (
    <section className="p-graph" aria-labelledby="wall-h" style={{ minHeight: "calc(100vh - 68px)" }}>
      <PageMeta title={`${wall.h} · Graspr`} description="Log in or sign up to Graspr with Google or an email code." />
      <div className="p-wall">
        <div className="p-wall__stack">
          {wall.peek && <div className="p-peek p-graph" aria-hidden="true">{wall.peek}</div>}
          <div className="p-wsheet">
            <h1 className="p-wall__h" id="wall-h">{wall.h}</h1>
            <p className="p-wall__p">{wall.p}</p>
            {sessionExpired && (
              <p className="p-wform__msg" role="status">You were logged out. Log back in to pick up where you left off.</p>
            )}
            <SignInPanel initialError={searchParams.get("oauthError")} onSignedIn={signedIn} />
            <p className="p-wall__legal">
              By continuing, you confirm you're 18 or older and agree to the{" "}
              <a href="/terms" target="_blank" rel="noreferrer">Terms</a> and the{" "}
              <a href="/privacy" target="_blank" rel="noreferrer">Privacy Policy</a>.
            </p>
          </div>
        </div>
        {back && (
          <div className="p-wall__out">
            <BackButton to={back.to} lead={back.lead}>{back.label}</BackButton>
          </div>
        )}
      </div>
    </section>
  );
}
