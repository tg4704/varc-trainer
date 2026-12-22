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

  // ── M5 habit layer (§3.6–§3.9) ──────────────────────────────────────────
  // The Daily Three: one row per IST date, the same three items for everyone.
  // items_json is a list of { slot, section, skillId, level?, seed?, itemId? }.
  await db.exec(`
    CREATE TABLE IF NOT EXISTS daily_challenges (
      date DATE PRIMARY KEY,
      items_json JSONB NOT NULL,
      created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  // One answer per owner per daily item. One try each: the unique indexes
  // are what stop a second attempt.
  await db.exec(`
    CREATE TABLE IF NOT EXISTS daily_answers (
      id BIGSERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      guest_id UUID REFERENCES guests(id) ON DELETE CASCADE,
      date DATE NOT NULL,
      slot SMALLINT NOT NULL,
      rep_id BIGINT REFERENCES reps(id) ON DELETE SET NULL,
      is_correct BOOLEAN NOT NULL,
      time_ms INTEGER NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      CHECK ((user_id IS NULL) <> (guest_id IS NULL))
    )
  `);
  await db.exec("CREATE UNIQUE INDEX IF NOT EXISTS uq_daily_answers_user ON daily_answers(user_id, date, slot) WHERE user_id IS NOT NULL");
  await db.exec("CREATE UNIQUE INDEX IF NOT EXISTS uq_daily_answers_guest ON daily_answers(guest_id, date, slot) WHERE guest_id IS NOT NULL");
  await db.exec("CREATE INDEX IF NOT EXISTS idx_daily_answers_date ON daily_answers(date, slot)");

  // A streak day: all three of that date's items answered (right or wrong).
  await db.exec(`
    CREATE TABLE IF NOT EXISTS daily_completions (
      id BIGSERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      guest_id UUID REFERENCES guests(id) ON DELETE CASCADE,
      date DATE NOT NULL,
      correct_count SMALLINT NOT NULL,
      completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      CHECK ((user_id IS NULL) <> (guest_id IS NULL))
    )
  `);
  await db.exec("CREATE UNIQUE INDEX IF NOT EXISTS uq_daily_completions_user ON daily_completions(user_id, date) WHERE user_id IS NOT NULL");
  await db.exec("CREATE UNIQUE INDEX IF NOT EXISTS uq_daily_completions_guest ON daily_completions(guest_id, date) WHERE guest_id IS NOT NULL");

  // Days a missed daily was covered: a freeze used up, or a repair bought.
  // Freezes held = freezes bought (points_ledger reason 'freeze') minus
  // freeze_used rows here. The streak itself is never stored (§3.7).
  await db.exec(`
    CREATE TABLE IF NOT EXISTS streak_events (
      id BIGSERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      guest_id UUID REFERENCES guests(id) ON DELETE CASCADE,
      date DATE NOT NULL,
      kind TEXT NOT NULL CHECK (kind IN ('freeze_used', 'repair')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      CHECK ((user_id IS NULL) <> (guest_id IS NULL))
    )
  `);
  await db.exec("CREATE UNIQUE INDEX IF NOT EXISTS uq_streak_events_user ON streak_events(user_id, date) WHERE user_id IS NOT NULL");
  await db.exec("CREATE UNIQUE INDEX IF NOT EXISTS uq_streak_events_guest ON streak_events(guest_id, date) WHERE guest_id IS NOT NULL");

  // Badges earned. The badge list itself lives in code (skills/badges.js).
  await db.exec(`
    CREATE TABLE IF NOT EXISTS user_badges (
      id BIGSERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      guest_id UUID REFERENCES guests(id) ON DELETE CASCADE,
      badge_id TEXT NOT NULL,
      earned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      CHECK ((user_id IS NULL) <> (guest_id IS NULL))
    )
  `);
  await db.exec("CREATE UNIQUE INDEX IF NOT EXISTS uq_user_badges_user ON user_badges(user_id, badge_id) WHERE user_id IS NOT NULL");
  await db.exec("CREATE UNIQUE INDEX IF NOT EXISTS uq_user_badges_guest ON user_badges(guest_id, badge_id) WHERE guest_id IS NOT NULL");
  await db.exec("CREATE INDEX IF NOT EXISTS idx_points_reason ON points_ledger(reason, ref)");

  // §3.19: users can keep themselves off the leaderboards (used from M9).
  await db.exec("ALTER TABLE users ADD COLUMN IF NOT EXISTS hide_from_leaderboards BOOLEAN NOT NULL DEFAULT FALSE");

  // §3.11: one discussion thread per daily date. Replies are one level deep
  // (parent_id points at a top-level post). slot tags a top-level post with
  // the item it's about (0 to 2), or NULL for the set as a whole. A post is
  // hidden at 3 reports (hidden_at) and deleted by its author or an admin
  // (deleted_at, deleted_by). Rows go with their user.
  await db.exec(`
    CREATE TABLE IF NOT EXISTS discussion_posts (
      id BIGSERIAL PRIMARY KEY,
      daily_date DATE NOT NULL,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      parent_id BIGINT REFERENCES discussion_posts(id) ON DELETE CASCADE,
      slot SMALLINT CHECK (slot BETWEEN 0 AND 2),
      body TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      hidden_at TIMESTAMPTZ,
      deleted_at TIMESTAMPTZ,
      deleted_by TEXT CHECK (deleted_by IN ('author', 'admin'))
    )
  `);
  await db.exec("CREATE INDEX IF NOT EXISTS idx_discussion_date ON discussion_posts(daily_date, created_at)");
  await db.exec("CREATE INDEX IF NOT EXISTS idx_discussion_user ON discussion_posts(user_id, created_at)");
  await db.exec(`
    CREATE TABLE IF NOT EXISTS post_reports (
      id BIGSERIAL PRIMARY KEY,
      post_id BIGINT NOT NULL REFERENCES discussion_posts(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      reason TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE (post_id, user_id)
    )
  `);

  // §3.12: the Weekly Sprint. One row per Sunday, with its 12 questions
  // (as references, like daily_challenges) and its window. finalized_at is
  // set once, after it closes, when ranks and points are worked out.
  await db.exec(`
    CREATE TABLE IF NOT EXISTS sprints (
      id SERIAL PRIMARY KEY,
      sprint_date DATE NOT NULL UNIQUE,
      opens_at TIMESTAMPTZ NOT NULL,
      closes_at TIMESTAMPTZ NOT NULL,
      items_json JSONB NOT NULL,
      finalized_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  // One entry per user per Sprint. answers_json maps question index to the
  // saved answer. The score is worked out on submit (or at the deadline)
  // but only shown once the Sprint closes. marks_json holds each
  // question's result for the results page.
  await db.exec(`
    CREATE TABLE IF NOT EXISTS sprint_entries (
      id BIGSERIAL PRIMARY KEY,
      sprint_id INTEGER NOT NULL REFERENCES sprints(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      deadline_at TIMESTAMPTZ NOT NULL,
      submitted_at TIMESTAMPTZ,
      answers_json JSONB NOT NULL DEFAULT '{}',
      marks_json JSONB,
      score INTEGER,
      correct SMALLINT,
      wrong SMALLINT,
      skipped SMALLINT,
      time_ms INTEGER,
      rank INTEGER,
      UNIQUE (sprint_id, user_id)
    )
  `);
  await db.exec("CREATE INDEX IF NOT EXISTS idx_sprint_entries_user ON sprint_entries(user_id)");

  // R1: a discussion thread belongs to a day's Daily Three or to a Sprint,
  // never both. A Sprint has 12 questions, so a post's slot runs 0 to 11;
  // the route checks a daily slot is 0 to 2.
  await db.exec("ALTER TABLE discussion_posts ADD COLUMN IF NOT EXISTS sprint_id INTEGER REFERENCES sprints(id) ON DELETE CASCADE");
  await db.exec("ALTER TABLE discussion_posts ALTER COLUMN daily_date DROP NOT NULL");
  await db.exec("ALTER TABLE discussion_posts DROP CONSTRAINT IF EXISTS discussion_posts_slot_check");
  await db.exec(`
    DO $$ BEGIN
      IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'discussion_posts_slot_range') THEN
        ALTER TABLE discussion_posts ADD CONSTRAINT discussion_posts_slot_range CHECK (slot BETWEEN 0 AND 11);
      END IF;
      IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'discussion_posts_one_thread') THEN
        ALTER TABLE discussion_posts ADD CONSTRAINT discussion_posts_one_thread CHECK ((daily_date IS NULL) <> (sprint_id IS NULL));
      END IF;
    END $$
  `);
  await db.exec("CREATE INDEX IF NOT EXISTS idx_discussion_sprint ON discussion_posts(sprint_id, created_at)");

  // §3.13: Mock Doctor. A mock someone took elsewhere (series, name, date,
  // any scores), and one row per question they lost in it.
  await db.exec(`
    CREATE TABLE IF NOT EXISTS mock_logs (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      series TEXT NOT NULL,
      mock_name TEXT NOT NULL,
      taken_on DATE NOT NULL,
      scores_json JSONB NOT NULL DEFAULT '{}',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  await db.exec("CREATE INDEX IF NOT EXISTS idx_mock_logs_user ON mock_logs(user_id, taken_on)");
  await db.exec(`
    CREATE TABLE IF NOT EXISTS mock_log_items (
      id BIGSERIAL PRIMARY KEY,
      mock_log_id INTEGER NOT NULL REFERENCES mock_logs(id) ON DELETE CASCADE,
      position SMALLINT NOT NULL,
      section TEXT NOT NULL CHECK (section IN ('qa', 'dilr', 'varc')),
      topic_key TEXT NOT NULL,
      outcome TEXT NOT NULL CHECK (outcome IN ('wrong', 'skipped', 'unreached')),
      reason TEXT NOT NULL,
      time_sec INTEGER
    )
  `);
  await db.exec("CREATE INDEX IF NOT EXISTS idx_mock_log_items_log ON mock_log_items(mock_log_id, position)");
  // R1: a DILR set or an RC passage is one row, with how many of its questions were lost
  await db.exec("ALTER TABLE mock_log_items ADD COLUMN IF NOT EXISTS qty SMALLINT NOT NULL DEFAULT 1 CHECK (qty BETWEEN 1 AND 6)");

  // §3.15: feedback from the tab on every page (kind 'general') and the
  // one-time "what would make you come back tomorrow?" (kind 'comeback').
  // Guests can send it; it follows them into their account on sign-in.
  await db.exec(`
    CREATE TABLE IF NOT EXISTS feedback (
      id BIGSERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      guest_id UUID REFERENCES guests(id) ON DELETE CASCADE,
      kind TEXT NOT NULL DEFAULT 'general' CHECK (kind IN ('general', 'comeback', 'topic')),
      route TEXT NOT NULL DEFAULT '/',
      skill_id TEXT,
      rating SMALLINT CHECK (rating BETWEEN 1 AND 5),
      body TEXT NOT NULL DEFAULT '',
      contact TEXT,
      read_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      CHECK ((user_id IS NULL) <> (guest_id IS NULL))
    )
  `);
  // R1: "Can't find your topic?" on Mock Doctor files feedback of its own kind
  await db.exec("ALTER TABLE feedback DROP CONSTRAINT IF EXISTS feedback_kind_check");
  await db.exec("ALTER TABLE feedback ADD CONSTRAINT feedback_kind_check CHECK (kind IN ('general', 'comeback', 'topic'))");
  await db.exec("CREATE INDEX IF NOT EXISTS idx_feedback_created ON feedback(created_at DESC)");

  // §3.15: "Report a problem" on a question someone answered. Keyed by the
  // rep, so the server knows exactly which question it was (the item, or
  // the skill, level and seed it was made from). One report per rep.
  await db.exec(`
    CREATE TABLE IF NOT EXISTS item_flags (
      id BIGSERIAL PRIMARY KEY,
      rep_id BIGINT UNIQUE,
      item_id INTEGER REFERENCES items(id) ON DELETE SET NULL,
      skill_id TEXT NOT NULL,
      level SMALLINT,
      seed BIGINT,
      context TEXT,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      guest_id UUID REFERENCES guests(id) ON DELETE CASCADE,
      reason TEXT NOT NULL CHECK (reason IN ('wrong', 'confusing', 'typo', 'other')),
      note TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'resolved')),
      resolution TEXT,
      resolved_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      resolved_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      CHECK ((user_id IS NULL) <> (guest_id IS NULL))
    )
  `);
  await db.exec("CREATE INDEX IF NOT EXISTS idx_item_flags_status ON item_flags(status, created_at DESC)");

  // For Admin, then Funnel: when a guest first answered a question, first
  // hit a login wall (and which), and signed in. Dates only, no IP.
  await db.exec("ALTER TABLE guests ADD COLUMN IF NOT EXISTS first_rep_at TIMESTAMPTZ");
  await db.exec("ALTER TABLE guests ADD COLUMN IF NOT EXISTS walled_at TIMESTAMPTZ");
  await db.exec("ALTER TABLE guests ADD COLUMN IF NOT EXISTS wall_why TEXT");
  await db.exec("ALTER TABLE guests ADD COLUMN IF NOT EXISTS merged_at TIMESTAMPTZ");
  await db.exec("CREATE INDEX IF NOT EXISTS idx_guests_created ON guests(created_at)");
  await db.exec("CREATE INDEX IF NOT EXISTS idx_guests_walled ON guests(walled_at) WHERE walled_at IS NOT NULL");

  // An admin can switch a bank question off from Admin, then Items. The
  // start-up loader leaves a question switched off this way alone.
  await db.exec("ALTER TABLE items ADD COLUMN IF NOT EXISTS turned_off_at TIMESTAMPTZ");
  await db.exec("ALTER TABLE items ADD COLUMN IF NOT EXISTS turned_off_by INTEGER REFERENCES users(id) ON DELETE SET NULL");
  // Admin, then Items counts the answers to each bank question
  await db.exec("CREATE INDEX IF NOT EXISTS idx_reps_item ON reps(item_id) WHERE item_id IS NOT NULL");

  // Keeping exam-ready skills exam-ready (skills/sharpness.js). fresh_at is
  // when a top-level skill was last checked; sharp_at when it earned Sharp.
  await db.exec("ALTER TABLE user_skills ADD COLUMN IF NOT EXISTS fresh_at TIMESTAMPTZ");
  await db.exec("ALTER TABLE user_skills ADD COLUMN IF NOT EXISTS sharp_at TIMESTAMPTZ");
  // skills already at the top before this existed: checked when last practised
  await db.exec(`
    UPDATE user_skills us SET fresh_at = COALESCE(
      (SELECT MAX(r.created_at) FROM reps r
        WHERE r.skill_id = us.skill_id AND r.context = 'practice'
          AND (r.user_id = us.user_id OR r.guest_id = us.guest_id)),
      us.mastered_at, us.updated_at)
    WHERE us.fresh_at IS NULL AND (us.unlocked_level >= 5 OR us.mastered_at IS NOT NULL)
  `);
  // A passed check on a skill that was due or rusty. One row per skill per
  // IST day; a day with one counts towards the streak like a finished daily.
  await db.exec(`
    CREATE TABLE IF NOT EXISTS sharp_checks (
      id BIGSERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      guest_id UUID REFERENCES guests(id) ON DELETE CASCADE,
      skill_id TEXT NOT NULL,
      date DATE NOT NULL,
      was TEXT NOT NULL CHECK (was IN ('due', 'rusty')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      CHECK ((user_id IS NULL) <> (guest_id IS NULL))
    )
  `);
  await db.exec("CREATE UNIQUE INDEX IF NOT EXISTS uq_sharp_checks_user ON sharp_checks(user_id, skill_id, date) WHERE user_id IS NOT NULL");
  await db.exec("CREATE UNIQUE INDEX IF NOT EXISTS uq_sharp_checks_guest ON sharp_checks(guest_id, skill_id, date) WHERE guest_id IS NOT NULL");

  // Raising it ends every login made before (auth.js, signToken).
  await db.exec("ALTER TABLE users ADD COLUMN IF NOT EXISTS token_version INTEGER NOT NULL DEFAULT 0");
  await db.exec("CREATE INDEX IF NOT EXISTS idx_users_username_lower ON users (LOWER(username))");
  // The two questions asked after a first round (skills/goals.js)
  for (const t of ["users", "guests"]) {
    await db.exec(`ALTER TABLE ${t} ADD COLUMN IF NOT EXISTS cat_year SMALLINT`);
    await db.exec(`ALTER TABLE ${t} ADD COLUMN IF NOT EXISTS weak_section TEXT`);
  }

  // Mixed sets (skills/mixed.js): ten questions from someone's mastered
  // skills against one clock. step sets how tight the clock is. At most one
  // set can be running at a time.
  await db.exec(`
    CREATE TABLE IF NOT EXISTS mixed_sets (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      step SMALLINT NOT NULL,
      items_json JSONB NOT NULL,
      answers_json JSONB NOT NULL DEFAULT '{}',
      marks_json JSONB,
      started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      deadline_at TIMESTAMPTZ NOT NULL,
      submitted_at TIMESTAMPTZ,
      correct SMALLINT,
      wrong SMALLINT,
      skipped SMALLINT,
      time_ms INTEGER,
      passed BOOLEAN
    )
  `);
  await db.exec("CREATE INDEX IF NOT EXISTS idx_mixed_sets_user ON mixed_sets(user_id, id DESC)");
  await db.exec("CREATE UNIQUE INDEX IF NOT EXISTS uq_mixed_sets_running ON mixed_sets(user_id) WHERE submitted_at IS NULL");

  // A deleted account's payment records are kept, without the person.
  await db.exec("ALTER TABLE payments ALTER COLUMN user_id DROP NOT NULL");
  await db.exec("ALTER TABLE subscriptions ALTER COLUMN user_id DROP NOT NULL");
}

module.exports = { createRevampTables };
