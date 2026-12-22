// Bank questions that practice shouldn't hand out right now, because
// practice shows the answer: the ones in today's Daily Three, and in a
// Sprint that hasn't closed yet. Read at most once a minute.
const db = require("../db");
const { istToday } = require("./streakMath");

const TTL_MS = 60 * 1000;
let cache = { at: 0, day: "", ids: [] };

async function reservedItems() {
  const day = istToday();
  if (cache.day === day && Date.now() - cache.at < TTL_MS) return cache.ids;
  const rows = await db.all(
    `SELECT items_json FROM daily_challenges WHERE date = $1::date
     UNION ALL SELECT items_json FROM sprints WHERE closes_at > NOW()`,
    [day]
  );
  const ids = [...new Set(rows.flatMap((r) => r.items_json).map((i) => i.itemId).filter(Number.isInteger))];
  cache = { at: Date.now(), day, ids };
  return ids;
}

module.exports = { reservedItems };
