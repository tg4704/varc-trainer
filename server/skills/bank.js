// Bank skills: written items in the `items` table (MVP_PLAN.md §3.3).
// Served unseen first, easy to hard; once everything has been seen, the one
// answered longest ago comes back first.
const { ownerWhere } = require("../lib/owner");

// Items that ship with the code: the QA Shortcuts bank (M4), ported from the
// QA Shortcut Trainer prototype by ./tricks. Upserted on startup in one
// statement under a stable seed_key, so a restart never duplicates them, and
// the code's copy wins: if the question, working, difficulty or PYQ source
// changed in the code, the row is brought in line on the next restart (rows
// that already match aren't touched). The answer goes with the options, so
// a reorder in the code can't leave a row marking the wrong option; past
// attempts keep the verdict they were given. There is no admin item editor
// yet; when one is built it will need a flag on the row so an edited item
// can opt out of this update. An admin can switch a question off (M13);
// that sets turned_off_at, which the MANAGED update below respects.
//
// From M7 the Set selection items (dilr/sets/items.js) go in the same way.
// Their quads are chosen from the sets, so a change to a set can retire a
// quad: a "setsel:" row whose key is no longer in the code is switched off
// (kept, since reps point at it), and switched back on if it returns.
//
// From M8 the VARC items go in the same way (varc/items.js): the written
// skills under "varc:" keys, and Spot the trap built from the Drills
// questions under "trap:" keys, which follows the questions table (a
// question switched off there switches its trap item off here).
const { trapItems } = require("./varc/items");
const { codeItems, SEEDED_SKILLS } = require("./seeded");

// Rows under these seed-key prefixes are switched on only while the code
// (or, for trap:, the questions table) still makes them.
// From 16 Dec the written DILR sets go in too, under "dilrw:", with their
// level as the difficulty ("L1" to "L5"); see dilr/written.
const MANAGED = ["setsel:", "varc:", "trap:", "dilrw:"];

async function seedBankItems(db) {
  const all = [...codeItems(), ...(await trapItems(db))];
  const rows = all.map((i) => ({
    skill_id: i.skill_id,
    difficulty: i.difficulty,
    format: i.format,
    payload_json: i.payload,
    answer_json: i.answer,
    explanation_json: i.explanation,
    source: i.source,
    pyq_ref: i.pyq_ref,
    seed_key: i.seed_key,
  }));
  await db.run(
    `INSERT INTO items (skill_id, difficulty, format, payload_json, answer_json, explanation_json, source, pyq_ref, seed_key)
     SELECT skill_id, difficulty, format, payload_json, answer_json, explanation_json, source, pyq_ref, seed_key
     FROM jsonb_to_recordset($1::jsonb) AS x(
       skill_id TEXT, difficulty TEXT, format TEXT, payload_json JSONB, answer_json JSONB,
       explanation_json JSONB, source TEXT, pyq_ref TEXT, seed_key TEXT)
     ON CONFLICT (seed_key) DO UPDATE SET
       payload_json = EXCLUDED.payload_json,
       answer_json = EXCLUDED.answer_json,
       explanation_json = EXCLUDED.explanation_json,
       difficulty = EXCLUDED.difficulty,
       pyq_ref = EXCLUDED.pyq_ref
     WHERE items.payload_json IS DISTINCT FROM EXCLUDED.payload_json
        OR items.answer_json IS DISTINCT FROM EXCLUDED.answer_json
        OR items.explanation_json IS DISTINCT FROM EXCLUDED.explanation_json
        OR items.difficulty IS DISTINCT FROM EXCLUDED.difficulty
        OR items.pyq_ref IS DISTINCT FROM EXCLUDED.pyq_ref`,
    [JSON.stringify(rows)]
  );
  // The five placeholder percent questions from M2 make way for the port.
  // Kept as rows (reps point at them), just no longer served.
  await db.run("UPDATE items SET is_active = FALSE WHERE seed_key LIKE 'qa-trick-mul:m1-%' AND is_active");
  const keys = all.map((i) => i.seed_key);
  // A question an admin switched off (turned_off_at) stays off.
  for (const prefix of MANAGED) {
    await db.run(
      `UPDATE items SET is_active = (seed_key = ANY($1::text[]) AND turned_off_at IS NULL)
       WHERE seed_key LIKE $2 AND is_active IS DISTINCT FROM (seed_key = ANY($1::text[]) AND turned_off_at IS NULL)`,
      [keys, `${prefix}%`]
    );
  }
}

// Picks the next item for this owner. `exclude` is the items already handed
// out in the current drill (the client prefetches, so the server can't tell
// from reps alone). If the bank is smaller than that, repeats are allowed.
// `difficulty`, when given, keeps to items of that difficulty (a written
// DILR level, "L3").
// `reserved` (today's daily, an open Sprint) is only given up if there's nothing else.
async function pickItem(db, skillId, owner, exclude = [], difficulty = null, reserved = []) {
  const ids = [...exclude.filter(Number.isInteger).slice(0, 50), ...reserved];
  const ow = owner ? ownerWhere(owner, 3, "r") : null;
  const lastRep = ow ? `(SELECT MAX(r.id) FROM reps r WHERE r.item_id = i.id AND ${ow.sql})` : "NULL::bigint";
  const sql = `
    SELECT * FROM (
      SELECT i.id, i.format, i.payload_json, i.difficulty, ${lastRep} AS last_rep
      FROM items i
      WHERE i.skill_id = $1 AND i.is_active AND NOT (i.id = ANY($2::int[]))
        ${difficulty ? `AND i.difficulty = $${ow ? 4 : 3}` : ""}
    ) x
    ORDER BY (last_rep IS NULL) DESC,
             CASE WHEN last_rep IS NOT NULL THEN 0
                  WHEN difficulty = 'easy' THEN 0 WHEN difficulty = 'medium' THEN 1 ELSE 2 END,
             last_rep ASC NULLS FIRST,
             random()
    LIMIT 1`;
  const params = ow ? [skillId, ids, ow.param] : [skillId, ids];
  if (difficulty) params.push(difficulty);
  const row = await db.get(sql, params);
  if (row || !ids.length) return row;
  return pickItem(db, skillId, owner, [], difficulty, exclude.length ? reserved : []);
}

async function countItems(db) {
  const rows = await db.all("SELECT skill_id, COUNT(*) AS n FROM items WHERE is_active GROUP BY skill_id");
  return new Map(rows.map((r) => [r.skill_id, r.n]));
}

module.exports = { seedBankItems, pickItem, countItems, SEEDED_SKILLS };
