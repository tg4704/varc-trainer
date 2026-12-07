// The guest id (MVP_PLAN.md §3.1). A random UUID made on the first visit and
// sent as X-Guest-Id on every request, so a visitor's drills are saved on the
// server before they ever log in. Signing in moves that progress to the
// account (the server merges it), and then the id is replaced with a fresh
// one, so the next person on this browser starts clean.
const KEY = "graspr_guest_id";
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function makeId() {
  if (crypto.randomUUID) return crypto.randomUUID();
  // older browsers: a v4 UUID from getRandomValues
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

let memory = null; // if storage is blocked, the id lasts for this page load

export function getGuestId() {
  try {
    const v = localStorage.getItem(KEY);
    if (v && UUID_RE.test(v)) return v;
    const id = makeId();
    localStorage.setItem(KEY, id);
    return id;
  } catch {
    return (memory ||= makeId());
  }
}

export function rotateGuestId() {
  memory = null;
  try {
    localStorage.setItem(KEY, makeId());
  } catch {
    memory = makeId();
  }
}
