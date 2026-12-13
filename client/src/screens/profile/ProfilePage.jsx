// /profile (MVP_PLAN.md §3.17): your username, whether you're on the
// leaderboards, your data, and logging out. Signed-in users only; a guest
// who lands here is sent to log in.
import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import PageMeta from "../../components/PageMeta.jsx";
import { Button, cx } from "../../paper/ui.jsx";
import { useAuth } from "../../auth.jsx";
import * as api from "../../api.js";

const USERNAME_RE = /^[a-z0-9_]{3,30}$/i;

export default function ProfilePage() {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <div className="p-pg"><p className="p-pg__loading" aria-busy="true">Loading…</p></div>;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  const joined = new Date(user.createdAt);
  return (
    <div className="p-pg p-prof">
      <PageMeta title="Profile · Graspr" />
      <header className="p-pg__head">
        <h1 className="p-pg__t">Profile</h1>
        <p className="p-pg__sub">
          {user.email}
          {!isNaN(joined) && <> · joined {joined.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</>}
        </p>
      </header>
      <Username />
      <Visibility />
      <YourData />
    </div>
  );
}

// ── Username ────────────────────────────────────────────────────
function Username() {
  const { user, updateUser } = useAuth();
  const [value, setValue] = useState(user.username);
  const [state, setState] = useState({ busy: false, msg: null, bad: false });
  const changed = value.trim() !== user.username;
  async function save(e) {
    e.preventDefault();
    const name = value.trim();
    if (!USERNAME_RE.test(name)) {
      setState({ busy: false, bad: true, msg: "Use 3 to 30 letters, numbers or underscores." });
      return;
    }
    setState({ busy: true, msg: null, bad: false });
    try {
      const r = await api.changeUsername(name);
      updateUser(r.user);
      setState({ busy: false, bad: false, msg: "Saved. This is the name on the leaderboards." });
    } catch (err) {
      setState({ busy: false, bad: true, msg: err.message || "That didn't save. Try again." });
    }
  }
  return (
    <section className="p-prof__sec" aria-labelledby="u-h">
      <h2 className="p-pg__h2" id="u-h">Username</h2>
      <p className="p-pg__lede">It's the only thing other people see, on the leaderboards and, later, in the discussion under each daily.</p>
      <form className="p-prof__row" onSubmit={save}>
        <label className="sr-only" htmlFor="username">Username</label>
        <input
          id="username"
          className={cx("p-inp", state.bad && "is-bad")}
          value={value}
          onChange={(e) => { setValue(e.target.value); setState({ busy: false, msg: null, bad: false }); }}
          autoComplete="username"
          spellCheck={false}
          maxLength={30}
          aria-describedby="u-msg"
        />
        <Button type="submit" variant="line" size="sm" disabled={!changed || state.busy}>{state.busy ? "Saving…" : "Save"}</Button>
      </form>
      <p id="u-msg" className={cx("p-prof__msg", state.bad && "is-bad")} role="status">{state.msg}</p>
    </section>
  );
}

// ── Leaderboards ────────────────────────────────────────────────
function Visibility() {
  const { user, updateUser } = useAuth();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const shown = !user.hideFromLeaderboards;
  async function toggle() {
    setBusy(true);
    setMsg(null);
    try {
      const r = await api.setLeaderboardHidden(shown);
      updateUser({ ...user, hideFromLeaderboards: r.hideFromLeaderboards });
    } catch (err) {
      setMsg(err.message || "That didn't save. Try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="p-prof__sec" aria-labelledby="v-h">
      <h2 className="p-pg__h2" id="v-h">Leaderboards</h2>
      <div className="p-prof__switchrow">
        <p className="p-pg__lede" id="v-note">
          {shown
            ? "You're on the leaderboards, under your username. Turn this off to take yourself off all three."
            : "You're hidden. You still earn points and keep your streak; nobody sees them."}
        </p>
        <button
          type="button"
          role="switch"
          aria-checked={shown}
          aria-labelledby="v-h"
          aria-describedby="v-note"
          className="p-switch"
          disabled={busy}
          onClick={toggle}
        >
          <span className="p-switch__knob" aria-hidden="true" />
          <span className="p-switch__txt" aria-hidden="true">{shown ? "On" : "Off"}</span>
        </button>
      </div>
      {msg && <p className="p-prof__msg is-bad" role="alert">{msg}</p>}
    </section>
  );
}

// ── Your data, and logging out ──────────────────────────────────
function YourData() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [exporting, setExporting] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  async function exportData() {
    setExporting(true);
    setMsg(null);
    try {
      await api.exportAccountData();
    } catch (err) {
      setMsg(err.message || "The download didn't start. Try again.");
    } finally {
      setExporting(false);
    }
  }
  async function del() {
    setBusy(true);
    setMsg(null);
    try {
      await api.deleteAccount();
      logout();
      navigate("/", { replace: true });
    } catch (err) {
      setBusy(false);
      setMsg(err.message || "Your account wasn't deleted. Try again.");
    }
  }
  function logOut() {
    logout();
    navigate("/");
  }
  return (
    <section className="p-prof__sec" aria-labelledby="d-h">
      <h2 className="p-pg__h2" id="d-h">Your data</h2>
      <p className="p-pg__lede">Download everything Graspr holds about you as a JSON file, or delete your account and all of it.</p>
      <div className="p-prof__actions">
        <Button variant="line" size="sm" onClick={exportData} disabled={exporting}>{exporting ? "Preparing…" : "Download my data"}</Button>
        <Button variant="line" size="sm" onClick={logOut}>Log out</Button>
        {!confirm && (
          <button type="button" className="p-prof__danger" onClick={() => setConfirm(true)}>Delete my account</button>
        )}
      </div>
      {confirm && (
        <div className="p-prof__confirm" role="group" aria-labelledby="del-h">
          <h3 className="p-pg__h3" id="del-h">Delete your account?</h3>
          <p>Your streak, points, badges and every answer go for good. This can't be undone. Type DELETE to confirm.</p>
          <div className="p-prof__row">
            <label className="sr-only" htmlFor="del-typed">Type DELETE</label>
            <input id="del-typed" className="p-inp" value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" />
            <button type="button" className="p-prof__kill" disabled={typed !== "DELETE" || busy} onClick={del}>
              {busy ? "Deleting…" : "Delete for good"}
            </button>
            <button type="button" className="p-linkbtn" onClick={() => { setConfirm(false); setTyped(""); }}>Keep my account</button>
          </div>
        </div>
      )}
      {msg && <p className="p-prof__msg is-bad" role="alert">{msg}</p>}
    </section>
  );
}
