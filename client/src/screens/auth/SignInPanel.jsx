// One sign-in form for /login and every login wall (MVP_PLAN.md §3.16):
// Continue with Google, or email → 6-digit code, with "Use a password
// instead" for existing password accounts. No separate sign-up: a new email
// gets an account automatically.
//
// Either way, the guest's progress on this device moves into the account:
// the email code carries X-Guest-Id like every request, and Google gets the
// guest id (and where to come back to) in its signed state.
import { useEffect, useId, useRef, useState } from "react";

import { useAuth } from "../../auth.jsx";
import * as api from "../../api.js";
import { getGuestId } from "../../guest.js";
import { Button } from "../../paper/ui.jsx";

const API = import.meta.env.VITE_API_URL || "";
const RESEND_SEC = 60;

export default function SignInPanel({ onSignedIn, then = "/", initialError = null }) {
  const { login, loginWithCode } = useAuth();
  const id = useId();
  const [mode, setMode] = useState("email"); // email | code | password
  const [email, setEmail] = useState("");
  const [digits, setDigits] = useState(["", "", "", "", "", ""]);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(initialError);
  const [note, setNote] = useState(null);
  const [busy, setBusy] = useState(false);
  const [resendIn, setResendIn] = useState(0);
  const boxes = useRef([]);
  const tried = useRef("");

  const go = (m) => { setMode(m); setError(null); setNote(null); };
  const google = `${API}/api/auth/google?guest=${encodeURIComponent(getGuestId())}&then=${encodeURIComponent(then)}`;

  // the "send a new code" countdown
  useEffect(() => {
    if (resendIn <= 0) return;
    const t = setTimeout(() => setResendIn((n) => n - 1), 1000);
    return () => clearTimeout(t);
  }, [resendIn]);

  async function sendCode(e, to = email) {
    e?.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await api.emailStart(to.trim());
      setDigits(["", "", "", "", "", ""]);
      tried.current = "";
      setMode("code");
      setResendIn(RESEND_SEC);
      setTimeout(() => boxes.current[0]?.focus(), 0);
    } catch (err) {
      if (err.body?.wait && mode === "code") setResendIn(err.body.wait);
      setError(err.message || "The code didn't send. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function verifyCode(e) {
    e?.preventDefault();
    const code = digits.join("");
    if (code.length !== 6 || busy) return;
    tried.current = code;
    setError(null);
    setBusy(true);
    try {
      const result = await loginWithCode(email.trim(), code);
      onSignedIn?.({ ...result, method: "email" });
    } catch (err) {
      setError(err.message || "That code didn't work. Check it and try again.");
      setDigits(["", "", "", "", "", ""]);
      setTimeout(() => boxes.current[0]?.focus(), 0);
      setBusy(false);
    }
  }

  // log in as soon as the sixth digit is in (typed or pasted)
  const code = digits.join("");
  useEffect(() => {
    if (mode === "code" && code.length === 6 && code !== tried.current && !busy) verifyCode();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code, mode]);

  async function passwordLogin(e) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const result = await login(identifier.trim(), password);
      if (result.requiresVerification) {
        // an old account whose email was never confirmed: the email code
        // confirms it and signs them in, so send one
        setEmail(result.email);
        setBusy(false);
        await sendCode(null, result.email);
        setNote("Your email isn't confirmed yet, so we've sent you a sign-in code instead.");
        return;
      }
      onSignedIn?.({ ...result, method: "password" });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  // the six code boxes: typing moves on, backspace moves back, paste fills all
  function setDigit(i, raw) {
    let v = raw.replace(/\D/g, "");
    // typing into a filled box replaces its digit
    if (v.length === 2 && digits[i] && v.startsWith(digits[i])) v = v[1];
    if (v.length > 1) {
      const next = [...digits];
      v.slice(0, 6 - i).split("").forEach((c, k) => { next[i + k] = c; });
      setDigits(next);
      boxes.current[Math.min(5, i + v.length)]?.focus();
      return;
    }
    const next = [...digits];
    next[i] = v;
    setDigits(next);
    if (v && i < 5) boxes.current[i + 1]?.focus();
  }

  return (
    <div className="p-wform">
      {mode !== "code" && (
        <>
          <a className="p-gbtn" href={google}>
            <GoogleG />
            Continue with Google
          </a>
          <p className="p-or">or</p>
        </>
      )}

      {mode === "email" && (
        <form onSubmit={sendCode}>
          {note && <p className="p-wform__msg">{note}</p>}
          <label className="p-field" htmlFor={`${id}-email`}>Email</label>
          <input
            id={`${id}-email`}
            className="p-inp"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="you@example.com"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          {error && <p className="p-err" role="alert" style={{ marginBottom: 14 }}>{error}</p>}
          <Button variant="ink" type="submit" disabled={busy || !email.trim()}>
            {busy ? "Sending…" : "Send me a code"}
          </Button>
          <p className="p-wall__alt">
            <button className="p-linkbtn" type="button" onClick={() => go("password")}>Use a password instead</button>
          </p>
        </form>
      )}

      {mode === "code" && (
        <form onSubmit={verifyCode}>
          {note && <p className="p-wform__msg">{note}</p>}
          <p className="p-wform__msg">We sent a 6-digit code to <b>{email}</b>. It works for 10 minutes.</p>
          <div className="p-code" role="group" aria-label="6-digit code">
            {digits.map((d, i) => (
              <input
                key={i}
                ref={(el) => { boxes.current[i] = el; }}
                inputMode="numeric"
                autoComplete={i === 0 ? "one-time-code" : "off"}
                aria-label={`Digit ${i + 1}`}
                value={d}
                disabled={busy}
                onChange={(e) => setDigit(i, e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Backspace" && !d && i > 0) boxes.current[i - 1]?.focus();
                }}
              />
            ))}
          </div>
          {error && <p className="p-err" role="alert" style={{ marginBottom: 14 }}>{error}</p>}
          <Button variant="ink" type="submit" disabled={busy || code.length !== 6}>
            {busy ? "Logging in…" : "Log in"}
          </Button>
          <p className="p-wall__alt">
            {resendIn > 0 ? (
              <span className="p-wall__wait">You can ask for a new code in {resendIn}s.</span>
            ) : (
              <button className="p-linkbtn" type="button" disabled={busy} onClick={() => sendCode()}>Send a new code</button>
            )}
          </p>
          <p className="p-wall__alt" style={{ marginTop: 4 }}>
            <button className="p-linkbtn" type="button" onClick={() => go("email")}>Use a different email</button>
          </p>
        </form>
      )}

      {mode === "password" && (
        <form onSubmit={passwordLogin}>
          <label className="p-field" htmlFor={`${id}-ident`}>Email or username</label>
          <input
            id={`${id}-ident`}
            className="p-inp"
            type="text"
            autoComplete="username"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
          />
          <label className="p-field" htmlFor={`${id}-pass`}>Password</label>
          <input
            id={`${id}-pass`}
            className="p-inp"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {error && <p className="p-err" role="alert" style={{ marginBottom: 14 }}>{error}</p>}
          <Button variant="ink" type="submit" disabled={busy || !identifier || !password}>
            {busy ? "Logging in…" : "Log in"}
          </Button>
          <p className="p-wall__alt">
            <button
              className="p-linkbtn"
              type="button"
              onClick={() => {
                if (identifier.includes("@")) setEmail(identifier.trim());
                go("email");
                setNote("No need for a password: a code sent to your email signs you in to the same account.");
              }}
            >
              Forgot your password?
            </button>
          </p>
          <p className="p-wall__alt" style={{ marginTop: 4 }}>
            <button className="p-linkbtn" type="button" onClick={() => go("email")}>Get a code by email instead</button>
          </p>
        </form>
      )}

    </div>
  );
}

function GoogleG() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.2l7.9 6.2C12.4 13.7 17.7 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.7 6c4.5-4.1 6.6-10.2 6.6-17.4z" />
      <path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.2C.9 16.6 0 20.2 0 24s.9 7.4 2.6 10.8l7.9-6.2z" />
      <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.7-6c-2.2 1.5-5 2.3-8.2 2.3-6.3 0-11.6-4.2-13.5-9.9l-7.9 6.2C6.6 42.6 14.6 48 24 48z" />
    </svg>
  );
}
