// What someone told us about their CAT: the year they're taking it, and the
// section that needs the most work. Asked once, after their first round, and
// changed on the Profile page. It decides where "Start here" points and which
// exam the countdown counts to.
//
//   cat_year      the year, or 0 for "not sure yet"
//   weak_section  qa | dilr | varc, or "all" for "all about the same"
//   NULL in either means it hasn't been answered
// loaded when it's needed, so the sums can be unit tested without a database
const db = () => require("../db");

const WEAK = ["qa", "dilr", "varc", "all"];
// Where to begin in each section: the first skill, all open to guests.
const FIRST_SKILL = { qa: "qa-squares", dilr: "dilr-translate", varc: "varc-main-point" };

// CAT is on the last Sunday of November. The next one is this year's until
// that day is over (IST), then next year's.
function nextCatYear(now = new Date()) {
  const ist = new Date(now.getTime() + 5.5 * 3600 * 1000);
  const y = ist.getUTCFullYear();
  const d = new Date(Date.UTC(y, 10, 30));
  d.setUTCDate(30 - d.getUTCDay());
  return ist.getTime() < d.getTime() + 864e5 ? y : y + 1;
}

const yearsOnOffer = (now) => [nextCatYear(now), nextCatYear(now) + 1];

// A year that has gone by counts as unanswered, so it's asked again.
function shape(row, now = new Date()) {
  const y = row?.cat_year;
  return {
    catYear: y === 0 || (y && y >= nextCatYear(now)) ? y : null,
    weakSection: WEAK.includes(row?.weak_section) ? row.weak_section : null,
  };
}

const table = (owner) => (owner.kind === "user" ? ["users", owner.userId] : ["guests", owner.guestId]);

async function read(owner) {
  if (!owner) return shape(null);
  const [t, id] = table(owner);
  return shape(await db().get(`SELECT cat_year, weak_section FROM ${t} WHERE id = $1`, [id]));
}

// Only what's in `patch` changes.
async function save(owner, patch) {
  const [t, id] = table(owner);
  const row = await db().get(
    `UPDATE ${t} SET cat_year = CASE WHEN $2 THEN $3::smallint ELSE cat_year END,
                     weak_section = CASE WHEN $4 THEN $5 ELSE weak_section END
     WHERE id = $1 RETURNING cat_year, weak_section`,
    [id, patch.catYear !== undefined, patch.catYear ?? null, patch.weakSection !== undefined, patch.weakSection ?? null]
  );
  return shape(row);
}

module.exports = { WEAK, FIRST_SKILL, nextCatYear, yearsOnOffer, shape, read, save };
