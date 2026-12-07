// /oauth-callback : where the server sends Google sign-ins back to
// (MVP_PLAN.md §3.16). The URL carries the token, the user and ?then=, the
// page the login wall came from. The guest's progress was already merged on
// the server, so this only stores the token and goes back.
import { useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import PageMeta from "../../components/PageMeta.jsx";
import { useAuth } from "../../auth.jsx";
import { safePath } from "../data.js";

function parseUser(raw) {
  try {
    return JSON.parse(raw);
  } catch {
    try { return JSON.parse(decodeURIComponent(raw)); } catch { return null; }
  }
}

export default function OAuthCallback() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { loginWithToken } = useAuth();
  const done = useRef(false);

  useEffect(() => {
    if (done.current) return; // once, even under StrictMode
    done.current = true;
    const token = params.get("token");
    const user = token && parseUser(params.get("user") || "");
    if (!token || !user) {
      navigate(`/login?error=${encodeURIComponent(params.get("error") || "google_failed")}`, { replace: true });
      return;
    }
    loginWithToken(token, user);
    const then = safePath(params.get("then")) || "/";
    navigate(then, { replace: true, state: { justIn: /\/result$/.test(then) } });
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
