// Tables for the skill-gym revamp (MVP_PLAN.md §3.19). All additive: the old
// tables are left alone, and every statement here is safe to run on every
// start. Called from db.js's init, which passes its own `db` wrapper in (this
// file can't require db.js without a cycle).
//
// "Owner" tables carry a user_id and a guest_id, and exactly one of them is
// set. A guest's rows move to the account when they sign in (skills/merge.js).

async function createRevampTables(db) {
  // A visitor who hasn't signed in. The id is a random UUID the browser makes
  // and keeps (graspr_guest_id), sent as X-Guest-Id. No IP is stored.
  await db.exec(`
    CREATE TABLE IF NOT EXISTS guests (
      id UUID PRIMARY KEY,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      merged_into_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL
    )
  `);

  // Written items for bank skills (generated skills make theirs on the fly
  // and never touch this table, apart from offline DILR batches later).
  await db.exec(`
    CREATE TABLE IF NOT EXISTS items (
      id SERIAL PRIMARY KEY,
      skill_id TEXT NOT NULL,
      difficulty TEXT NOT NULL DEFAULT 'medium',
      format TEXT NOT NULL,
      payload_json JSONB NOT NULL,
      answer_json JSONB NOT NULL,
      explanation_json JSONB,
      source TEXT NOT NULL DEFAULT 'authored',
      pyq_ref TEXT,
      seed_key TEXT UNIQUE,
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  await db.exec("CREATE INDEX IF NOT EXISTS idx_items_skill ON items(skill_id) WHERE is_active");

  // One answered question. Nothing is stored until the answer comes in; the
  // rep token's nonce is unique, so each token can be answered once.
  await db.exec(`
    CREATE TABLE IF NOT EXISTS reps (
      id BIGSERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      guest_id UUID REFERENCES guests(id) ON DELETE CASCADE,
      skill_id TEXT NOT NULL,
      level SMALLINT,
      item_id INTEGER REFERENCES items(id),
      seed BIGINT,
      context TEXT NOT NULL DEFAULT 'practice',
      response_json JSONB,
      is_correct BOOLEAN NOT NULL,
      time_ms INTEGER NOT NULL,
      token_nonce TEXT NOT NULL UNIQUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      CHECK ((user_id IS NULL) <> (guest_id IS NULL))
    )
  `);
  await db.exec("CREATE INDEX IF NOT EXISTS idx_reps_user_skill ON reps(user_id, skill_id, id DESC) WHERE user_id IS NOT NULL");
  await db.exec("CREATE INDEX IF NOT EXISTS idx_reps_guest_skill ON reps(guest_id, skill_id, id DESC) WHERE guest_id IS NOT NULL");

  // Where an owner stands on a skill. level = the level being practised,
  // unlocked_level = the highest reached (levels never go down).
  // mastered_at is for bank skills.
  await db.exec(`
    CREATE TABLE IF NOT EXISTS user_skills (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      guest_id UUID REFERENCES guests(id) ON DELETE CASCADE,
      skill_id TEXT NOT NULL,
      level SMALLINT NOT NULL DEFAULT 1,
      unlocked_level SMALLINT NOT NULL DEFAULT 1,
      mastered_at TIMESTAMPTZ,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      CHECK ((user_id IS NULL) <> (guest_id IS NULL))
    )
  `);
  await db.exec("CREATE UNIQUE INDEX IF NOT EXISTS uq_user_skills_user ON user_skills(user_id, skill_id) WHERE user_id IS NOT NULL");
  await db.exec("CREATE UNIQUE INDEX IF NOT EXISTS uq_user_skills_guest ON user_skills(guest_id, skill_id) WHERE guest_id IS NOT NULL");

  // Append-only; the balance is the sum. M2 writes rep and level-up points;
  // M5 adds the daily, streak and spending rows.
  await db.exec(`
    CREATE TABLE IF NOT EXISTS points_ledger (
      id BIGSERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      guest_id UUID REFERENCES guests(id) ON DELETE CASCADE,
      delta INTEGER NOT NULL,
      reason TEXT NOT NULL,
      ref TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      CHECK ((user_id IS NULL) <> (guest_id IS NULL))
    )
  `);
  await db.exec("CREATE INDEX IF NOT EXISTS idx_points_user ON points_ledger(user_id, created_at) WHERE user_id IS NOT NULL");
  await db.exec("CREATE INDEX IF NOT EXISTS idx_points_guest ON points_ledger(guest_id, created_at) WHERE guest_id IS NOT NULL");

  // Email-code sign-in (§3.16): a code can be for an address that has no
  // account yet, so otp_tokens rows may now carry an email instead of a user.
  await db.exec("ALTER TABLE otp_tokens ALTER COLUMN user_id DROP NOT NULL");
  await db.exec("ALTER TABLE otp_tokens ADD COLUMN IF NOT EXISTS email TEXT");
  await db.exec("CREATE INDEX IF NOT EXISTS idx_otp_email ON otp_tokens(email, purpose) WHERE email IS NOT NULL");

  // §3.19: users can keep themselves off the leaderboards (used from M9).
  await db.exec("ALTER TABLE users ADD COLUMN IF NOT EXISTS hide_from_leaderboards BOOLEAN NOT NULL DEFAULT FALSE");
}

module.exports = { createRevampTables };
