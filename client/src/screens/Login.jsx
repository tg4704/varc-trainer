// /login: "Log in or sign up" on one page (MVP_PLAN.md §3.16). Replaces the
// old Login + Register pair; Register stays reachable until M2 retires it.
import { useEffect, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import PageMeta from "../components/PageMeta.jsx";
import { Sheet, Wordmark } from "../paper/ui.jsx";
import SignInPanel from "./auth/SignInPanel.jsx";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const from = location.state?.from || "/";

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

  return (
    <div className="flex min-h-screen flex-col">
      <PageMeta title="Log in · Graspr" description="Log in or sign up to Graspr with Google or an email code." />
      <header className="mx-auto flex h-16 w-full max-w-[1080px] items-center px-5 sm:px-8">
        <Wordmark />
      </header>
      <div className="flex-1 px-3 pb-16 pt-4 sm:px-5 sm:pt-12">
        <Sheet className="mx-auto max-w-[440px] px-6 py-8 sm:px-10 sm:py-10">
          <h1 className="font-display text-[30px] font-medium leading-tight sm:text-[34px]">Log in or sign up</h1>
          <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">
            New here? Your account is made the first time you log in.
          </p>
          {sessionExpired && (
            <p className="mt-5 border-l-2 border-pen pl-3 text-[14px] leading-snug text-ink">
              You were logged out. Log back in to pick up where you left off.
            </p>
          )}
          <div className="mt-7">
            <SignInPanel
              initialError={searchParams.get("oauthError")}
              onSignedIn={() => navigate(from, { replace: true })}
            />
          </div>
        </Sheet>
      </div>
    </div>
  );
}
