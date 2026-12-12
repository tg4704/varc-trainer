// Badges (MVP_PLAN.md §3.9). The list lives here in code; user_badges only
// records who earned which and when. award() is called after the things
// that can earn one, with the kinds of badge worth checking, so a drill
// answer doesn't run the daily checks and the other way round.
const db = require("../db");
const { ownerCols, ownerWhere } = require("../lib/owner");
const { SKILLS, SECTIONS, getSkill, generatorFor } = require("./registry");

const STREAKS = [7, 30, 50, 100, 200, 365];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

// Fixed badges. Skill-master and perfect-month badges are made up on the fly
// (master:<skillId>, month:<YYYY-MM>), see describe().
const FIXED = [
  { id: "first-rep", name: "First rep", desc: "Answered your first question." },
  { id: "first-daily", name: "First daily", desc: "Finished your first Daily Three." },
  ...STREAKS.map((n) => ({ id: `streak-${n}`, name: `${n}-day streak`, desc: `Kept a streak going for ${n} days.` })),
  ...SECTIONS.map((s) => ({ id: `explorer-${s.key}`, name: `Explorer: ${s.label}`, desc: `Tried every ${s.label} skill.` })),
  { id: "sprint-first", name: "First Sprint", desc: "Took part in a Weekly Sprint." },
  { id: "sprint-top10", name: "Sprint top 10", desc: "Finished in the top 10 of a Weekly Sprint." },
  { id: "mocks-5", name: "Mock Doctor x5", desc: "Logged 5 mocks in Mock Doctor." },
];
const BY_ID = new Map(FIXED.map((b) => [b.id, b]));

function describe(id) {
  if (BY_ID.has(id)) return BY_ID.get(id);
  if (id.startsWith("master:")) {
    const skill = getSkill(id.slice(7));
    if (!skill) return null;
    return { id, name: `Skill master: ${skill.name}`, desc: skill.kind === "levelled" ? "Reached level 5." : "Mastered it." };
  }
  if (id.startsWith("month:")) {
    const [y, m] = id.slice(6).split("-").map(Number);
    if (!y || !m || m > 12) return null;
    return { id, name: `Perfect month: ${MONTHS[m - 1]} ${y}`, desc: "Finished every Daily Three in the month." };
  }
  return null;
}

// The skills that count for Explorer: everything in the section that can be
// played right now (a generator, or written questions).
async function playableIn(section) {
  const rows = await db.all("SELECT DISTINCT skill_id FROM items WHERE is_active");
  const banked = new Set(rows.map((r) => r.skill_id));
  return SKILLS.filter((s) => s.section === section && (s.kind === "levelled" ? !!generatorFor(s.id) : banked.has(s.id))).map((s) => s.id);
}

// Which badges this owner qualifies for now, among the kinds asked about.
async function qualifying(owner, kinds, ctx = {}) {
  const w = ownerWhere(owner);
  const out = [];
  if (kinds.includes("rep")) {
    const any = await db.get(`SELECT 1 AS ok FROM reps WHERE ${w.sql} LIMIT 1`, [w.param]);
    if (any) out.push("first-rep");
    const masters = await db.all(
      `SELECT skill_id FROM user_skills WHERE ${w.sql} AND (unlocked_level >= 5 OR mastered_at IS NOT NULL)`,
      [w.param]
    );
    for (const m of masters) out.push(`master:${m.skill_id}`);
    if (ctx.section) {
      const tried = await db.all(
        `SELECT DISTINCT skill_id FROM reps WHERE ${w.sql} AND split_part(skill_id, '-', 1) = $2`,
        [w.param, ctx.section]
      );
      const triedSet = new Set(tried.map((r) => r.skill_id));
      const all = await playableIn(ctx.section);
      if (all.length && all.every((id) => triedSet.has(id))) out.push(`explorer-${ctx.section}`);
    }
  }
  if (kinds.includes("daily")) {
    out.push("first-daily");
    for (const n of STREAKS) if ((ctx.streak || 0) >= n) out.push(`streak-${n}`);
    if (ctx.date) {
      // a perfect month is checked on its last day, once that daily is done
      const [y, m, d] = ctx.date.split("-").map(Number);
      const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
      if (d === last) {
        const row = await db.get(
          `SELECT COUNT(*) AS n FROM daily_completions WHERE ${w.sql} AND date >= $2::date AND date <= $3::date`,
          [w.param, `${ctx.date.slice(0, 8)}01`, ctx.date]
        );
        if (row.n >= last) out.push(`month:${ctx.date.slice(0, 7)}`);
      }
    }
  }
  if (kinds.includes("sprint")) {
    out.push("sprint-first");
    if (ctx.rank && ctx.rank <= 10) out.push("sprint-top10");
  }
  if (kinds.includes("mock") && (ctx.mocks || 0) >= 5) out.push("mocks-5");
  return out;
}

// Records any new badges and returns them (name and description) so the
// screen can show them.
async function award(owner, kinds, ctx = {}) {
  const ids = await qualifying(owner, kinds, ctx);
  if (!ids.length) return [];
  const [u, g] = ownerCols(owner);
  const fresh = [];
  for (const id of ids) {
    const r = await db.run(
      "INSERT INTO user_badges (user_id, guest_id, badge_id) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING",
      [u, g, id]
    );
    if (r.rowCount) fresh.push(describe(id));
  }
  return fresh.filter(Boolean);
}

async function list(owner) {
  const w = ownerWhere(owner);
  const rows = await db.all(`SELECT badge_id, earned_at FROM user_badges WHERE ${w.sql} ORDER BY earned_at`, [w.param]);
  return rows.map((r) => ({ ...describe(r.badge_id), earnedAt: r.earned_at })).filter((b) => b.id);
}

module.exports = { FIXED, STREAKS, describe, award, list, qualifying };
