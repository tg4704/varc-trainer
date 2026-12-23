import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { admin } from "../../api.js";
import { useAuth } from "../../auth.jsx";
import { Button } from "../../components/ui/button.jsx";
import { Input } from "../../components/ui/input.jsx";
import { Card, CardContent } from "../../components/ui/card.jsx";
import { Badge } from "../../components/ui/badge.jsx";

function fmtDate(s) {
  if (!s) return "-";
  return new Date(s).toLocaleString();
}
function pct(a, b) {
  return b ? `${Math.round((a / b) * 100)}%` : "";
}

// The plan card, usage limits and tier grants were removed in M14 while
// billing is off (MVP_PLAN.md §3.21); the server routes for them stay.
export default function AdminUserDetail() {
  const { id } = useParams();
  const { user: me } = useAuth();
  const [data, setData] = useState(null);
  const [gym, setGym] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  // ?edit=1 lets the users-table "Edit" button land straight in the open form.
  const [searchParams, setSearchParams] = useSearchParams();
  const [editing, setEditing] = useState(searchParams.get("edit") === "1");
  const [form, setForm] = useState(null);
  const [saveError, setSaveError] = useState(null);

  const reload = () =>
    Promise.all([admin.getUser(id), admin.userGym(id)])
      .then(([u, g]) => { setData(u); setGym(g); })
      .catch((e) => setError(e.message));
  // Wrap so the effect returns undefined, not reload()'s Promise (React would
  // call it as a cleanup fn on unmount → "n is not a function" crash).
  useEffect(() => { reload(); }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Deep-linked ?edit=1 arrives before the fetch resolves, so seed the form as
  // soon as the user row lands rather than in the click handler.
  const loadedUser = data?.user;
  useEffect(() => {
    if (editing && loadedUser && !form) {
      setForm({ username: loadedUser.username || "", email: loadedUser.email || "", name: loadedUser.name || "" });
    }
  }, [editing, loadedUser, form]);

  if (error) return <p className="text-destructive">{error}</p>;
  if (!data) return <p className="text-muted-foreground">Loading…</p>;
  const { user } = data;

  async function changeRole(newRole) {
    setBusy(true);
    try { await admin.patchUser(user.id, { role: newRole }); await reload(); }
    catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }





  function startEditing() {
    setForm({ username: user.username || "", email: user.email || "", name: user.name || "" });
    setSaveError(null);
    setEditing(true);
  }
  function stopEditing() {
    setEditing(false);
    setForm(null);
    setSaveError(null);
    if (searchParams.get("edit")) setSearchParams({}, { replace: true });
  }
  async function saveDetails() {
    setBusy(true);
    setSaveError(null);
    try {
      // Send only what actually changed, so an untouched unique field can never
      // collide with itself or clobber a concurrent edit.
      const patch = {};
      if (form.username.trim() !== (user.username || "")) patch.username = form.username.trim();
      if (form.email.trim() !== (user.email || "")) patch.email = form.email.trim();
      if (form.name.trim() !== (user.name || "")) patch.name = form.name.trim();
      if (Object.keys(patch).length) await admin.patchUser(user.id, patch);
      await reload();
      stopEditing();
    } catch (e) { setSaveError(e.message); }
    finally { setBusy(false); }
  }



  const isSelf = me?.id === user.id;

  return (
    <div className="space-y-6">
      <div>
        <Link to="/admin/users" className="text-sm text-muted-foreground hover:text-foreground">
          ← Back to users
        </Link>
        <div className="mt-2 flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 break-words">
            <h1 className="text-2xl font-bold text-foreground">{user.username}</h1>
            <p className="text-sm text-muted-foreground">
              {user.email}, joined {fmtDate(user.created_at)}
              {user.name ? ` · ${user.name}` : ""}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {user.role === "admin"
              ? <Badge variant="default">admin</Badge>
              : <Badge variant="secondary">user</Badge>}
            {!editing && (
              <Button variant="outline" size="sm" onClick={startEditing}>Edit details</Button>
            )}
          </div>
        </div>
      </div>

      {editing && form && (
        <Card><CardContent className="p-4">
          <div className="text-sm font-semibold mb-3">Edit details</div>
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="block">
              <span className="text-xs text-muted-foreground">Username</span>
              <Input className="mt-1" value={form.username}
                onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))} />
            </label>
            <label className="block">
              <span className="text-xs text-muted-foreground">Email</span>
              <Input className="mt-1" value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} />
            </label>
            <label className="block">
              <span className="text-xs text-muted-foreground">Display name</span>
              <Input className="mt-1" value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
            </label>
          </div>
          {saveError && <p className="mt-3 text-sm text-destructive">{saveError}</p>}
          <div className="mt-3 flex gap-2">
            <Button size="sm" disabled={busy} onClick={saveDetails}>
              {busy ? "Saving…" : "Save changes"}
            </Button>
            <Button variant="ghost" size="sm" disabled={busy} onClick={stopEditing}>Cancel</Button>
          </div>
        </CardContent></Card>
      )}

      {/* Skill gym */}
      {gym && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Stat label="Questions answered" value={gym.reps.reps} sub={gym.reps.reps ? `${pct(gym.reps.right, gym.reps.reps)} right, ${gym.reps.skills} skills` : "None yet"} />
            <Stat label="Streak" value={`${gym.streak.current} days`} sub={`Longest ${gym.streak.longest}`} />
            <Stat label="Points" value={gym.points} sub={`${gym.badges} badges`} />
            <Stat label="Last answered" value={gym.reps.lastAt ? new Date(gym.reps.lastAt).toLocaleDateString() : "Never"} />
          </div>
          <Card><CardContent className="p-4">
            <div className="text-sm font-semibold mb-2">What they've done</div>
            <p className="text-sm text-muted-foreground">
              {gym.dailies} Daily Threes finished, {gym.sprints} Sprints entered, {gym.mocks} mocks logged,{" "}
              {gym.posts} discussion posts, {gym.feedback} feedback notes, {gym.reports} problem reports.
            </p>
          </CardContent></Card>
          <Card>
            <div className="p-4 border-b border-border text-sm font-semibold">Skills they've practised most</div>
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-muted-foreground">
                <tr>
                  <th className="text-left font-medium px-3 py-2">Skill</th>
                  <th className="text-right font-medium px-3 py-2">Answers</th>
                  <th className="text-right font-medium px-3 py-2">Right</th>
                  <th className="text-right font-medium px-3 py-2">Level</th>
                </tr>
              </thead>
              <tbody>
                {gym.skills.length === 0 && (
                  <tr><td colSpan={4} className="text-center text-muted-foreground py-4">Nothing yet</td></tr>
                )}
                {gym.skills.map((k) => (
                  <tr key={k.skillId} className="border-t border-border">
                    <td className="px-3 py-2">{k.name}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{k.reps}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{pct(k.right, k.reps)}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{k.level ?? ""}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </>
      )}

      {/* Actions */}
      <Card><CardContent className="p-4">
        <div className="text-sm font-semibold mb-3">Actions</div>
        <div className="flex flex-wrap gap-2">
          {user.role === "user" ? (
            <Button variant="outline" size="sm" disabled={busy} onClick={() => changeRole("admin")}>
              Promote to admin
            </Button>
          ) : (
            <Button variant="outline" size="sm" disabled={busy || isSelf}
              title={isSelf ? "Cannot demote yourself" : ""}
              onClick={() => changeRole("user")}>
              Demote to user
            </Button>
          )}
        </div>
      </CardContent></Card>
    </div>
  );
}

function Stat({ label, value, sub }) {
  return (
    <Card><CardContent className="p-4">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-1 text-xl font-bold text-foreground">{value}</div>
      {sub && <div className="text-xs text-muted-foreground">{sub}</div>}
    </CardContent></Card>
  );
}
