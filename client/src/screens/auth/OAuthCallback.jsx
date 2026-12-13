// /oauth-callback : where the server sends Google sign-ins back to
// (MVP_PLAN.md §3.16). The URL carries a one-time code (not the token, which
// would sit in browser history) and ?then=, the page the login wall came
// from. This page swaps the code for the token once, stores it and goes
// back. The guest's progress was already merged on the server.
import { useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import PageMeta from "../../components/PageMeta.jsx";
import { useAuth } from "../../auth.jsx";
import { exchangeOAuthCode } from "../../api.js";
import { track } from "../../analytics.js";
import { safePath } from "../data.js";

export default function OAuthCallback() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { loginWithToken } = useAuth();
  const done = useRef(false);

  useEffect(() => {
    if (done.current) return; // once, even under StrictMode: the code only works once
    done.current = true;
    const code = params.get("code");
    const then = safePath(params.get("then")) || "/";
    const fail = (error) =>
      navigate(`/login?error=${encodeURIComponent(error || "google_failed")}`, { replace: true });
    if (!code) {
      fail(params.get("error"));
      return;
    }
    // take the code out of the address bar straight away
    window.history.replaceState(window.history.state, "", window.location.pathname);
    exchangeOAuthCode(code)
      .then(({ token, user, isNew }) => {
        if (!token || !user) return fail();
        loginWithToken(token, user);
        let why = null;
        try {
          why = sessionStorage.getItem("graspr_wall");
          sessionStorage.removeItem("graspr_wall");
        } catch {
          // ignore
        }
        if (isNew) track("signup", { method: "google" });
        if (why && why !== "login") track("login_converted", { why, method: "google" });
        navigate(then, { replace: true, state: { justIn: /\/result$/.test(then) } });
      })
      .catch(() => fail());
  }, [params, navigate, loginWithToken]);

  return (
    <section className="p-graph" style={{ minHeight: "calc(100vh - 68px)" }}>
      <PageMeta title="Logging you in · Graspr" description="Logging you in to Graspr." />
      <div className="p-wall">
        <div className="p-wsheet" role="status">
          <p className="p-wall__h">Logging you in…</p>
        </div>
      </div>
    </section>
  );
}
