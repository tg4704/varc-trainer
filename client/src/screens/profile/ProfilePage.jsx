// /profile (MVP_PLAN.md §3.17, redone in R0 item 16): a card with your
// username (changed in a dialog), points, streak and badges, and Share; then
// whether you're on the leaderboards, your data, and logging out. Signed-in users only; a guest
// who lands here is sent to log in.
import { useEffect, useRef, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import PageMeta from "../../components/PageMeta.jsx";
import { Button, cx } from "../../paper/ui.jsx";
import { useAuth } from "../../auth.jsx";
import * as api from "../../api.js";
import { useHabit } from "../habit.js";
import { GoalsSection } from "../goals/Goals.jsx";
import { BadgeArt } from "../progress/Badges.jsx";

const USERNAME_RE = /^[a-z0-9_]{3,30}$/i;

export default function ProfilePage() {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <div className="p-pg"><p className="p-pg__loading" aria-busy="true">Loading…</p></div>;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return (
    <div className="p-pg p-prof">
      <PageMeta title="Profile · Graspr" />
      <h1 className="sr-only">Profile</h1>
      <Card />
      <GoalsSection />
      <Visibility />
      <YourData />
    </div>
  );
}

// ── The card: your name, numbers and badges, and a way to share them ──
function Card() {
  const { user } = useAuth();
  const { summary } = useHabit();
  const [editing, setEditing] = useState(false);
  const [shareMsg, setShareMsg] = useState(null);
  const joined = new Date(user.createdAt);
  const streak = summary?.streak?.current ?? 0;
  const pts = summary?.points?.balance ?? 0;
  const earned = summary?.badges || [];
  const figs = [
    { n: streak, l: streak === 1 ? "day streak" : "day streak" },
    { n: pts.toLocaleString("en-IN"), l: "points" },
    { n: earned.length, l: earned.length === 1 ? "badge" : "badges" },
  ];

  async function share() {
    const text =
      `I'm ${user.username} on Graspr: ${streak ? `a ${streak}-day streak, ` : ""}${pts} points and ` +
      `${earned.length} badge${earned.length === 1 ? "" : "s"} so far, training for CAT one small skill at a time.`;
    const url = "https://www.graspr.in";
    try {
      if (navigator.share) {
        await navigator.share({ title: "Graspr", text, url });
        return;
      }
      await navigator.clipboard.writeText(`${text} ${url}`);
      setShareMsg("Copied. Paste it wherever you like.");
    } catch (e) {
      if (e?.name !== "AbortError") setShareMsg("Couldn't share from this browser. Try copying the page address instead.");
    }
  }

  return (
    <section className="p-pcard" aria-labelledby="pc-name">
      <div className="p-pcard__top">
        <span className="p-pcard__face" aria-hidden="true">{user.username.charAt(0).toUpperCase()}</span>
        <div className="p-pcard__who">
          <h2 className="p-pcard__name" id="pc-name">{user.username}</h2>
          <p className="p-pcard__since">
            {!isNaN(joined) ? `On Graspr since ${joined.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}` : "On Graspr"}
          </p>
        </div>
        <div className="p-pcard__acts">
          <Button size="sm" variant="line" onClick={() => setEditing(true)}>Edit name</Button>
          <Button size="sm" onClick={share}>Share</Button>
        </div>
      </div>
      {shareMsg && <p className="p-prof__msg" role="status">{shareMsg}</p>}
      <dl className="p-pcard__figs">
        {figs.map((f) => (
          <div key={f.l}>
            <dt className="sr-only">{f.l}</dt>
            <dd><span className="p-pcard__n">{f.n}</span><span className="p-pcard__l">{f.l}</span></dd>
          </div>
        ))}
      </dl>
      {earned.length > 0 && (
        <div className="p-pcard__badges">
          <ul className="p-brow">
            {earned.slice(-8).reverse().map((b) => (
              <li key={b.id} title={`${b.name}. ${b.desc || ""}`}>
                <BadgeArt id={b.id} size={60} />
                <span className="p-brow__name">{b.name}</span>
              </li>
            ))}
          </ul>
          <Button size="sm" variant="line" to="/progress/badges?from=profile">See all badges</Button>
        </div>
      )}
      <p className="p-pcard__email">Signed in as {user.email}. Only you see this.</p>
      {editing && <EditName onClose={() => setEditing(false)} />}
    </section>
  );
}

// The username, changed in a dialog. Esc or Cancel closes it unchanged.
function EditName({ onClose }) {
  const { user, updateUser } = useAuth();
  const ref = useRef(null);
  const [value, setValue] = useState(user.username);
  const [state, setState] = useState({ busy: false, msg: null, bad: false });
  const changed = value.trim() !== user.username;
  // no cleanup: closing here would fire onClose (React runs this twice in
  // development), and taking the element away closes it anyway
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);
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
      onClose();
    } catch (err) {
      setState({ busy: false, bad: true, msg: err.message || "That didn't save. Try again." });
    }
  }
  return (
    <dialog ref={ref} className="p-dlg" aria-labelledby="u-h" onClose={onClose} onCancel={onClose}>
      <form onSubmit={save}>
        <h2 className="p-dlg__h" id="u-h">Change your username</h2>
        <p className="p-dlg__p">It's the only thing other people see, on the leaderboards.</p>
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
          autoFocus
        />
        <p id="u-msg" className={cx("p-prof__msg", state.bad && "is-bad")} role="status">{state.msg}</p>
        <div className="p-dlg__btns">
          <Button type="submit" disabled={!changed || state.busy}>{state.busy ? "Saving…" : "Save"}</Button>
          <Button type="button" variant="line" onClick={onClose}>Cancel</Button>
        </div>
      </form>
    </dialog>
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
