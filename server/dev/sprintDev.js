// Try the Weekly Sprint on any day, on a local or staging database.
// The real Sprint only runs on Sundays (IST), so this makes a practice one.
//
//   npm run sprint:dev open    a practice Sprint, open now for 2 hours
//   npm run sprint:dev close   close it, so its results open
//   npm run sprint:dev drop    delete it, its entries and the points it gave
//
// The practice Sprint is dated 7 Jan 2001 so it never clashes with a real
// one. It picks its 12 questions the same way a real Sprint does. Refuses
// to run against production.
"use strict";

require("dotenv").config();

const DATE = "2001-01-07";

async function main() {
  if (process.env.NODE_ENV === "production") throw new Error("Not on production.");
  const db = require("../db");
  const sprint = require("../skills/sprint");
  const cmd = process.argv[2];
  const row = await db.get("SELECT id FROM sprints WHERE sprint_date = $1::date", [DATE]);

  if (cmd === "open") {
    if (row) await drop(db, row.id);
    const items = await sprint.compose(DATE);
    const r = await db.get(
      `INSERT INTO sprints (sprint_date, opens_at, closes_at, items_json)
       VALUES ($1::date, NOW() - INTERVAL '1 minute', NOW() + INTERVAL '2 hours', $2) RETURNING id`,
      [DATE, JSON.stringify(items)]
    );
    console.log(`Practice Sprint ${r.id} is open for 2 hours. Go to /sprint to enter it.`);
  } else if (cmd === "close") {
    if (!row) return console.log("There's no practice Sprint. Run: npm run sprint:dev open");
    await db.run("UPDATE sprints SET closes_at = NOW() - INTERVAL '1 second' WHERE id = $1", [row.id]);
    console.log(`Practice Sprint ${row.id} is closed. Its results are at /sprint/${row.id}.`);
  } else if (cmd === "drop") {
    if (!row) return console.log("There's no practice Sprint to delete.");
    await drop(db, row.id);
    console.log(`Practice Sprint ${row.id} is deleted.`);
  } else {
    console.log("Use: npm run sprint:dev open | close | drop");
  }
}

async function drop(db, id) {
  await db.run("DELETE FROM points_ledger WHERE reason = 'sprint' AND ref LIKE $1", [`${id}:%`]);
  await db.run("DELETE FROM sprints WHERE id = $1", [id]);
}

main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e.message);
    process.exit(1);
  });
