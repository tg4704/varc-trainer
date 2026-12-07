// Bank skills: written items in the `items` table (MVP_PLAN.md §3.3).
// Served unseen first, easy to hard; once everything has been seen, the one
// answered longest ago comes back first.
const { ownerWhere } = require("../lib/owner");

// Items that ship with the code. Inserted on startup under a stable seed_key,
// so a restart never duplicates them and an admin edit to a row is kept.
// M4 replaces the qa-trick-mul set with the full port of the QA Shortcut
// Trainer prototype.
const SEED_ITEMS = [
  {
    seed_key: "qa-trick-mul:m1-1",
    skill_id: "qa-trick-mul",
    difficulty: "easy",
    text: "A price rises 20% and then falls 20%. What's the net change?",
    options: ["No change", "4% lower", "2% lower", "4% higher"],
    index: 1,
    work: ["Multiply the two changes: ", { hl: "1.20 × 0.80 = 0.96" }, ". The price ends at 96% of where it started, so it's 4% lower."],
  },
  {
    seed_key: "qa-trick-mul:m1-2",
    skill_id: "qa-trick-mul",
    difficulty: "easy",
    text: "A town grows 10% a year for two years. What's the total growth?",
    options: ["20%", "21%", "22%", "11%"],
    index: 1,
    work: ["Each year multiplies the size by 1.10, so two years give ", { hl: "1.10 × 1.10 = 1.21" }, ". That's 21% growth, not 20%."],
  },
  {
    seed_key: "qa-trick-mul:m1-3",
    skill_id: "qa-trick-mul",
    difficulty: "medium",
    text: "A salary is cut by 25%. By what percent must it rise to get back to where it was?",
    options: ["25%", "30%", "33⅓%", "50%"],
    index: 2,
    work: ["After the cut the salary is 0.75 of what it was. Getting back needs ", { hl: "1 ÷ 0.75 = 4/3" }, ", which is a rise of 33⅓%."],
  },
  {
    seed_key: "qa-trick-mul:m1-4",
    skill_id: "qa-trick-mul",
    difficulty: "medium",
    text: "What single discount equals two discounts of 10% and 20%, one after the other?",
    options: ["30%", "28%", "27%", "25%"],
    index: 1,
    work: ["You pay ", { hl: "0.90 × 0.80 = 0.72" }, " of the price, so the single discount is 28%."],
  },
  {
    seed_key: "qa-trick-mul:m1-5",
    skill_id: "qa-trick-mul",
    difficulty: "hard",
    text: "An item is marked 40% above its cost price and then sold at a 25% discount on the marked price. What is the profit, as a percentage of the cost price?",
    options: ["5%", "10%", "12.5%", "15%"],
    index: 0,
    work: ["Turn each change into a multiplier and multiply them: ", { hl: "1.40 × 0.75 = 1.05" }, ". The item sells for 1.05 times its cost, so the profit is 5% of the cost."],
  },
];

async function seedBankItems(db) {
  for (const it of SEED_ITEMS) {
    await db.run(
      `INSERT INTO items (skill_id, difficulty, format, payload_json, answer_json, explanation_json, source, seed_key)
       VALUES ($1, $2, 'mcq', $3, $4, $5, 'authored', $6)
       ON CONFLICT (seed_key) DO NOTHING`,
      [
        it.skill_id,
        it.difficulty,
        JSON.stringify({ text: it.text, options: it.options }),
        JSON.stringify({ index: it.index }),
        JSON.stringify(it.work),
        it.seed_key,
      ]
    );
  }
}

// Picks the next item for this owner. `exclude` is the items already handed
// out in the current drill (the client prefetches, so the server can't tell
// from reps alone). If the bank is smaller than that, repeats are allowed.
async function pickItem(db, skillId, owner, exclude = []) {
  const ids = exclude.filter(Number.isInteger).slice(0, 50);
  const ow = owner ? ownerWhere(owner, 3, "r") : null;
  const lastRep = ow ? `(SELECT MAX(r.id) FROM reps r WHERE r.item_id = i.id AND ${ow.sql})` : "NULL::bigint";
  const sql = `
    SELECT * FROM (
      SELECT i.id, i.format, i.payload_json, i.difficulty, ${lastRep} AS last_rep
      FROM items i
      WHERE i.skill_id = $1 AND i.is_active AND NOT (i.id = ANY($2::int[]))
    ) x
    ORDER BY (last_rep IS NULL) DESC,
             CASE WHEN last_rep IS NOT NULL THEN 0
                  WHEN difficulty = 'easy' THEN 0 WHEN difficulty = 'medium' THEN 1 ELSE 2 END,
             last_rep ASC NULLS FIRST,
             random()
    LIMIT 1`;
  const params = ow ? [skillId, ids, ow.param] : [skillId, ids];
  const row = await db.get(sql, params);
  if (row || !ids.length) return row;
  return pickItem(db, skillId, owner, []);
}

async function countItems(db) {
  const rows = await db.all("SELECT skill_id, COUNT(*) AS n FROM items WHERE is_active GROUP BY skill_id");
  return new Map(rows.map((r) => [r.skill_id, r.n]));
}

module.exports = { seedBankItems, pickItem, countItems, SEED_ITEMS };
