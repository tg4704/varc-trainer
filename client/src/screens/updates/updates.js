// Updates: the admin's bulletins, read as release notes (what's new, what
// changed). Two marks are kept in localStorage, both the newest id they
// cover:
//   dropped  the newest update already shown as the drop-in note, so each
//            one drops in once
//   read     the newest update seen on /updates; anything newer puts a dot
//            on the menu button and on Updates in the menu
// On someone's first visit both marks start at the newest update: what
// changed before they arrived isn't news to them.
// The list is fetched once per page load and shared.
import { useEffect, useState } from "react";
import { bulletins } from "../../api.js";
import { settledIn } from "../visit.js";

const DROPPED = "graspr_updates_dropped";
const READ = "graspr_updates_read";
const OLD_HIDDEN = "graspr_news_hidden"; // the home page strip's mark, before /updates
const EVENT = "graspr:updates";

const num = (k) => {
  try { return Number(localStorage.getItem(k)) || 0; } catch { return 0; }
};
const put = (k, v) => {
  try { localStorage.setItem(k, String(v)); } catch { /* storage blocked */ }
  window.dispatchEvent(new Event(EVENT));
};

let list = null;
let loading = null;
function load() {
  if (list) return Promise.resolve(list);
  if (!loading) {
    loading = bulletins.list().then(
      (r) => {
        list = r.bulletins || [];
        startMarks(list);
        return list;
      },
      () => (list = [])
    );
  }
  return loading;
}

const newestId = (items) => items.reduce((m, b) => Math.max(m, Number(b.id)), 0);

const marked = () => {
  try { return [DROPPED, READ, OLD_HIDDEN].some((k) => localStorage.getItem(k) != null); } catch { return true; }
};
function startMarks(items) {
  if (marked() || settledIn()) return;
  const top = newestId(items);
  put(READ, top);
  put(DROPPED, top);
}

export function markDropped(id) {
  put(DROPPED, Math.max(num(DROPPED), Number(id)));
}
export function markAllRead(items) {
  const top = newestId(items);
  put(READ, Math.max(num(READ), top));
  put(DROPPED, Math.max(num(DROPPED), top));
}

// { items, unread, drop } : drop is the update to show as the note, if any
export function useUpdates() {
  const [items, setItems] = useState(list);
  const [, bump] = useState(0);
  useEffect(() => {
    let live = true;
    load().then((l) => live && setItems(l));
    const on = () => bump((n) => n + 1);
    window.addEventListener(EVENT, on);
    window.addEventListener("storage", on);
    return () => {
      live = false;
      window.removeEventListener(EVENT, on);
      window.removeEventListener("storage", on);
    };
  }, []);
  const all = items || [];
  const read = num(READ);
  const dropped = Math.max(num(DROPPED), num(OLD_HIDDEN));
  const top = all[0] || null;
  return {
    items,
    unread: all.filter((b) => Number(b.id) > read).length,
    drop: top && Number(top.id) > dropped ? top : null,
  };
}
