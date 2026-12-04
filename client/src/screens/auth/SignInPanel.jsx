// One sign-in panel for /login and the login wall (MVP_PLAN.md §3.16):
// Continue with Google, or email → 6-digit code, with "Use a password
// instead" for existing password accounts. No separate sign-up: a new email
// gets an account automatically.
//
// M1 state: Google and password sign-in work (existing endpoints). The email
// code step is the finished design but isn't wired yet: M2 adds
// POST /api/auth/email/start and /verify.
import { useId, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../auth.jsx";
import Icon from "../../components/Icon.jsx";
import { Button } from "../../paper/ui.jsx";
import { clearDemoViewer } from "../demo.js";

const GOOGLE_AUTH_URL = `${import.meta.env.VITE_API_URL || ""}/api/auth/google`;

export default function SignInPanel({ onSignedIn, initialError = null }) {
  const { login } = useAuth();
  const navigate = useNavigate();
  const id = useId();
  const [mode, setMode] = useState("email"); // email | code | password
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(initialError);
  const [busy, setBusy] = useState(false);

  function sendCode(e) {
    e.preventDefault();
    setError(null);
    // TODO(M2): POST /api/auth/email/start { email }
    setMode("code");
  }

  function verifyCode(e) {
    e.preventDefault();
    // TODO(M2): POST /api/auth/email/verify { email, code } → token, guest merge
    setError("Email codes aren't switched on yet. Use Google or a password for now.");
  }

  async function passwordLogin(e) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const result = await login(identifier.trim(), password);
      if (result.requiresVerification) {
        navigate(`/verify-email?email=${encodeURIComponent(result.email)}`);
        return;
      }
      clearDemoViewer();
      onSignedIn?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      {mode !== "code" && (
        <>
          <Button variant="secondary" size="lg" block href={GOOGLE_AUTH_URL}>
            <Icon name="google" size={18} /> Continue with Google
          </Button>
          <div className="my-5 flex items-center gap-3 text-[13px] text-ink-soft" aria-hidden="true">
            <span className="h-px flex-1 bg-rule" />
            or
            <span className="h-px flex-1 bg-rule" />
          </div>
        </>
      )}

      {mode === "email" && (
        <form onSubmit={sendCode} noValidate={false}>
          <label className="p-label" htmlFor={`${id}-email`}>Email</label>
          <input
            id={`${id}-email`}
            className="p-input"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="you@example.com"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Button type="submit" size="lg" block className="mt-3">
            Email me a code
          </Button>
        </form>
      )}

      {mode === "code" && (
        <form onSubmit={verifyCode}>
          <p className="text-[15px] leading-relaxed text-ink">
            We sent a 6-digit code to <span className="font-medium">{email}</span>. It works for 10 minutes.
          </p>
          <label className="p-label mt-5" htmlFor={`${id}-code`}>Code</label>
          <input
            id={`${id}-code`}
            className="p-input text-center font-mono text-[24px] tracking-[0.5em]"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]{6}"
            maxLength={6}
            placeholder="······"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
          />
          <Button type="submit" size="lg" block className="mt-3" disabled={code.length !== 6}>
            Log in
          </Button>
          <div className="mt-3 flex justify-between">
            <Button variant="quiet" onClick={() => { setMode("email"); setCode(""); setError(null); }}>
              Use a different email
            </Button>
            <Button variant="quiet" onClick={() => setError(null)}>Send a new code</Button>
          </div>
        </form>
      )}

      {mode === "password" && (
        <form onSubmit={passwordLogin}>
          <label className="p-label" htmlFor={`${id}-ident`}>Email or username</label>
          <input
            id={`${id}-ident`}
            className="p-input"
            type="text"
            autoComplete="username"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
          />
          <label className="p-label mt-4" htmlFor={`${id}-pass`}>Password</label>
          <input
            id={`${id}-pass`}
            className="p-input"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Button type="submit" size="lg" block className="mt-4" disabled={busy || !identifier || !password}>
            {busy ? "Logging in…" : "Log in"}
          </Button>
          <div className="mt-2 text-right">
            <Link to="/forgot-password" className="p-btn p-btn--quiet text-[14px]">Forgot your password?</Link>
          </div>
        </form>
      )}

      {error && (
        <p role="alert" className="mt-4 border-l-2 border-pen-red pl-3 text-[14px] leading-snug text-pen-red">
          {error}
        </p>
      )}

      {mode !== "code" && (
        <p className="mt-4 text-center">
          <Button
            variant="quiet"
            className="text-[14px]"
            onClick={() => { setMode(mode === "password" ? "email" : "password"); setError(null); }}
          >
            {mode === "password" ? "Use an email code instead" : "Use a password instead"}
          </Button>
        </p>
      )}

      <p className="mt-6 text-[12.5px] leading-relaxed text-ink-soft">
        By continuing you confirm you're 18 or older and agree to the{" "}
        <Link to="/terms" target="_blank" className="text-pen underline underline-offset-2">Terms</Link> and{" "}
        <Link to="/privacy" target="_blank" className="text-pen underline underline-offset-2">Privacy Policy</Link>.
      </p>
    </div>
  );
}
