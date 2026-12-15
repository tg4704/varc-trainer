// Marks on a guest for Admin, then Funnel (MVP_PLAN.md §3.15): when they
// first answered a question and when they first hit a login wall. Signing
// in sets merged_at (merge.js). Each is written once and never blocks the
// request it rides on: a failure here is logged and forgotten.
const db = require("../db");

const WALLS = new Set(["limit", "answers", "sprint", "mocks", "discuss", "locked"]);

function noteFirstRep(owner) {
  if (!owner || owner.kind !== "guest") return;
  db.run("UPDATE guests SET first_rep_at = NOW() WHERE id = $1 AND first_rep_at IS NULL", [owner.guestId]).catch((e) =>
    console.warn("[funnel] first rep", e.message)
  );
}

function noteWall(owner, why) {
  if (!owner || owner.kind !== "guest" || !WALLS.has(why)) return Promise.resolve(false);
  return db
    .run("UPDATE guests SET walled_at = NOW(), wall_why = $2 WHERE id = $1 AND walled_at IS NULL", [owner.guestId, why])
    .then((r) => r.rowCount > 0)
    .catch((e) => {
      console.warn("[funnel] wall", e.message);
      return false;
    });
}

module.exports = { WALLS, noteFirstRep, noteWall };
