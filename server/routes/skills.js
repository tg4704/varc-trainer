// GET /api/skills and GET /api/skills/:id (MVP_PLAN.md §3.20): the registry
// plus where the caller (user or guest) stands on each skill.
const express = require("express");
const router = express.Router();
const db = require("../db");
const { identify, ownerWhere } = require("../lib/owner");
const { SKILLS, SECTIONS, getSkill, generatorFor, isRapid, drillSize, guestLimit, guestOpen } = require("../skills/registry");
const { statsFor, statsForOne, resumeNotes } = require("../skills/progress");
const { SEEDED_SKILLS } = require("../skills/bank");
const { nextUp } = require("../skills/path");
const { techniqueFor, hasTechnique } = require("../skills/techniques");
const { trickCard, hasTrickCard, formulasPage } = require("../skills/tricks");
const { setSelectCard, hasSetSelectCard } = require("../skills/dilr/sets/card");
const { varcCard, hasVarcCard } = require("../skills/varc/items");

// Has a method to read (a technique card, or a QA Shortcut's trick card), so
// its skill page is worth a look before starting.
const hasMethod = (id) => (hasTechnique(id) && !!generatorFor(id)) || hasTrickCard(id) || hasSetSelectCard(id) || hasVarcCard(id);

const publicSkill = (s) => ({
  id: s.id,
  section: s.section,
  group: s.group,
  name: s.name,
  desc: s.desc,
  kind: s.kind,
  noLevels: !!s.noLevels,
  method: hasMethod(s.id),
  guestOpen: guestOpen(s),
});

// How many reps a guest has used on a skill, against their limit (D6).
async function guestUsage(owner, skill, level) {
  if (!owner || owner.kind !== "guest") return null;
  const w = ownerWhere(owner, 1);
  const row = await db.get(
    `SELECT COUNT(*) AS n FROM reps WHERE ${w.sql} AND skill_id = $2 AND context = 'practice'`,
    [w.param, skill.id]
  );
  const limit = guestLimit(skill, level);
  return { limit, used: row.n, left: Math.max(0, limit - row.n) };
}

// Whether this person is shown the answer after practising this skill: users
// always, a guest on the first skill they ever practised.
async function guestSeesAnswers(owner, skillId) {
  if (owner?.kind === "user") return true;
  if (!owner) return false;
  const first = await db.get(
    "SELECT skill_id FROM reps WHERE guest_id = $1 AND context = 'practice' ORDER BY id LIMIT 1",
    [owner.guestId]
  );
  return !first || first.skill_id === skillId;
}

router.get("/", identify, async (req, res, next) => {
  try {
    const section = SECTIONS.some((s) => s.key === req.query.section) ? req.query.section : null;
    const list = section ? SKILLS.filter((s) => s.section === section) : SKILLS;
    const [stats, resume] = await Promise.all([statsFor(req.owner, list), resumeNotes(req.owner)]);
    // what to do next in a section with a long list (QA), leaving out the
    // skill its "where you left off" note already points at
    const guest = req.owner?.kind !== "user";
    const path = section
      ? nextUp(section, list, stats, { except: resume[section]?.skillId, open: (s) => !guest || guestOpen(s) })
      : [];
    res.json({
      path,
      viewer: req.owner?.kind || "guest",
      sections: SECTIONS,
      skills: list.map((s) => ({ ...publicSkill(s), stats: stats.get(s.id) })),
      resume: section ? { [section]: resume[section] || null } : resume,
    });
  } catch (e) {
    next(e);
  }
});

// The QA formula sheet (/qa/formulas): each trick's sign and rule, the
// formulas to know cold and the usual traps. Same for everyone.
router.get("/formulas", (req, res) => {
  res.json(formulasPage());
});

router.get("/:id", identify, async (req, res, next) => {
  try {
    const skill = getSkill(req.params.id);
    if (!skill) return res.status(404).json({ error: "No such skill" });
    const stats = await statsForOne(req.owner, skill.id);
    const level = stats.unlocked;
    res.json({
      skill: publicSkill(skill),
      stats,
      rapid: isRapid(skill, level),
      // what it takes to level up (levelled) or master (bank), for the result page
      rule: skill.kind === "levelled" ? { window: 10, need: 8 } : skill.mastery || { window: 15, need: 12 },
      drillSize: drillSize(skill, level),
      guest: await guestUsage(req.owner, skill, level),
      next: suggestNext(skill),
      // the method, level by level (or the trick's card), with worked
      // examples; open to guests (§1)
      technique: techniqueFor(skill, generatorFor(skill.id)) || trickCard(skill.id) || setSelectCard(skill.id) || varcCard(skill.id),
    });
  } catch (e) {
    next(e);
  }
});

// One suggested next skill for the result screen (§3.4): the next playable
// skill after this one in its section, wrapping round.
function suggestNext(skill) {
  const same = SKILLS.filter((s) => s.section === skill.section);
  const i = same.findIndex((s) => s.id === skill.id);
  const order = [...same.slice(i + 1), ...same.slice(0, i)];
  const pick = order.find((s) => playableNow(s));
  return pick ? { id: pick.id, name: pick.name, desc: pick.desc, method: hasMethod(pick.id) } : null;
}

// Cheap check without a DB round trip: generated skills with a generator, or
// the bank skills that ship with seed items. Good enough for a suggestion.
const playableNow = (s) => (s.kind === "levelled" ? !!generatorFor(s.id) : SEEDED_SKILLS.has(s.id));

module.exports = router;
module.exports.guestUsage = guestUsage;
module.exports.guestSeesAnswers = guestSeesAnswers;
