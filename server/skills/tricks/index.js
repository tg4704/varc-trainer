// The QA Shortcuts (MVP_PLAN.md §4.2), built from the prototype's data in
// ./prototype-data.js:
//
//   items()        the bank rows: each trick's PYQs (reworded, at exam length)
//                  and its 8 practice questions, plus one Spot the trick row
//                  per question. Seeded into `items` on startup (bank.js).
//   trickCard(id)  what a trick's skill page shows: how to spot it, the
//                  method in 3 steps and the 3 worked examples.
//   formulasPage() the /qa/formulas sheet: every trick's sign and rule, the
//                  formulas to know cold and the common traps.
const { makeRng } = require("../../lib/rng");
const { getSkill } = require("../registry");
const { TRICKS, PYQ_Q, PR, KEY, FORMULAS, TRAPS } = require("./prototype-data");

const BY_CODE = new Map(TRICKS.map((t) => [t.id, t]));
const skillIdFor = (code) => `qa-trick-${code.toLowerCase()}`;
const CODE_FOR = new Map(TRICKS.map((t) => [skillIdFor(t.id), t.id]));
const nameOf = (code) => getSkill(skillIdFor(code)).name;

const LEVEL = { Easy: "easy", Medium: "medium", Hard: "hard" };
const stripTita = (text) => text.replace(/\s*\(TITA\)\s*$/, "");

// "CAT 2021 Slot 3 Q1" → where it's from, and the solved paper on Cracku
// (the link the prototype used, one page per year and slot).
function pyqSource(src) {
  const m = /^CAT (\d{4}) Slot (\d) Q(\d+)$/.exec(src);
  if (!m) throw new Error(`Unreadable PYQ source: ${src}`);
  const [, year, slot, q] = m;
  return {
    ref: `CAT ${year}, slot ${slot}, question ${q}`,
    url: `https://cracku.in/cat-${year}-slot-${slot}-quant-question-paper-solved`,
  };
}

// One question as a bank item. A null options list means a typed answer.
function asItem(q, text, extra = {}) {
  const typed = q.o === null;
  return {
    format: typed ? "tita-number" : "mcq",
    payload: typed ? { text, sentence: true, ...extra } : { text, options: q.o, ...extra },
    answer: typed ? { value: Number(q.a) } : { index: q.a },
  };
}

// ── Spot the trick ───────────────────────────────────────────────────────
// Wrong options are either tricks that look nothing like the right one (the
// easier items) or the ones people mix it up with (the rest). Two tricks
// fit too many questions to be fair as wrong options: plugging in the
// options works on almost any multiple choice question, and a special value
// on almost any question whose options are formulas.
const CONFUSE = {
  OPT: ["WRK", "INV", "TSD"],
  SPV: ["SYM", "GEO", "CMB"],
  INT: ["DOM", "GRA", "EXT"],
  EXT: ["SYM", "INT", "GRA"],
  SYM: ["EXT", "CMB", "SPV"],
  DIG: ["CYC", "EXT", "SPV"],
  TSD: ["WRK", "ALL", "OPT"],
  ALL: ["INV", "MUL", "REP"],
  REP: ["MUL", "ALL", "INV"],
  INV: ["ALL", "WRK", "CMB"],
  WRK: ["TSD", "INV", "OPT"],
  MUL: ["REP", "ALL", "INV"],
  DOM: ["INT", "GRA", "CYC"],
  GRA: ["INT", "DOM", "EXT"],
  CMB: ["SYM", "SPV", "INV"],
  CYC: ["DIG", "DOM", "MUL"],
  GEO: ["SPV", "SYM", "GRA"],
};
const NUMBERS_ONLY = /^[\d\s.,:%₹−+\-/()√]+$/;

function fairDistractor(code, q) {
  if (code === "OPT") return q.o === null;
  if (code === "SPV") return q.o === null || q.o.every((o) => NUMBERS_ONLY.test(o));
  return true;
}

function hashString(s) {
  let h = 2166136261;
  for (const ch of s) h = Math.imul(h ^ ch.codePointAt(0), 16777619);
  return h >>> 0;
}

// The same question always gets the same options in the same order.
function spotOptions(code, q, confusable) {
  const rng = makeRng(hashString(q.id));
  const fair = (c) => c !== code && fairDistractor(c, q);
  const near = CONFUSE[code].filter(fair);
  const far = TRICKS.map((t) => t.id).filter((c) => fair(c) && !CONFUSE[code].includes(c) && !CONFUSE[c].includes(code));
  const pool = confusable ? [...rng.shuffle(near), ...rng.shuffle(far)] : rng.shuffle(far);
  const codes = rng.shuffle([code, ...pool.slice(0, 3)]);
  return { options: codes.map(nameOf), index: codes.indexOf(code) };
}

const lowerFirst = (s) => s.charAt(0).toLowerCase() + s.slice(1);

function spotItem(t, q, kind, text) {
  // worked examples and easy practice questions get far-off wrong options
  const easy = kind === "ex" || q.lvl === "Easy";
  const { options, index } = spotOptions(t.id, q, !easy);
  return {
    skill_id: "qa-spot-trick",
    difficulty: easy ? "easy" : q.lvl === "Hard" || kind === "pyq" ? "hard" : "medium",
    format: "mcq",
    payload: { text, options, lead: "Which trick cracks it? Don't solve it, just name the trick." },
    answer: { index },
    explanation: [`It's `, { hl: nameOf(t.id) }, `. What gives it away: ${lowerFirst(KEY[t.id].see)}.`],
    source: "authored",
    pyq_ref: kind === "pyq" ? q.src : null,
    seed_key: `spot:${q.id}`,
  };
}

// ── The bank items ───────────────────────────────────────────────────────
let itemsCache = null;
function items() {
  if (itemsCache) return itemsCache;
  const out = [];
  for (const t of TRICKS) {
    const skillId = skillIdFor(t.id);
    for (const q of t.pyq) {
      const src = pyqSource(q.src);
      const text = PYQ_Q[q.id];
      const it = asItem(q, text, { src });
      out.push({
        skill_id: skillId,
        difficulty: "medium",
        format: it.format,
        payload: it.payload,
        answer: it.answer,
        explanation: [q.s],
        source: "pyq_reworded",
        pyq_ref: q.src,
        seed_key: `trick:${q.id}`,
      });
      out.push(spotItem(t, q, "pyq", text));
    }
    for (const q of PR[t.id]) {
      const it = asItem(q, q.q);
      out.push({
        skill_id: skillId,
        difficulty: LEVEL[q.lvl],
        format: it.format,
        payload: it.payload,
        answer: it.answer,
        explanation: [q.s],
        source: "authored",
        pyq_ref: null,
        seed_key: `trick:${q.id}`,
      });
      out.push(spotItem(t, q, "pr", q.q));
    }
    for (const q of t.ex) out.push(spotItem(t, q, "ex", stripTita(q.q)));
  }
  itemsCache = out;
  return out;
}

// ── Skill pages ──────────────────────────────────────────────────────────

function trickCard(skillId) {
  const code = CODE_FOR.get(skillId);
  if (!code) return null;
  const t = BY_CODE.get(code);
  return {
    kind: "trick",
    intro: t.short,
    spot: t.spot,
    how: t.how,
    examples: t.ex.map((q) => ({
      level: LEVEL[q.lvl],
      text: stripTita(q.q),
      options: q.o,
      // numbered like the options in a drill
      answer: q.o === null ? q.a : `${q.o[q.a]} (option ${q.a + 1})`,
      working: [q.s],
    })),
    pyqs: t.pyq.length,
    years: [...new Set(t.pyq.map((q) => q.src.slice(4, 8)))].sort(),
  };
}

const hasTrickCard = (skillId) => CODE_FOR.has(skillId);

// "21 S3 Q1 · 24 S1 Q20" → ["CAT 2021, slot 3", "CAT 2024, slot 1"]
const shortRefs = (s) =>
  s.split("·").map((r) => {
    const m = /(\d{2}) S(\d) Q(\d+)/.exec(r);
    return m ? `CAT 20${m[1]}, slot ${m[2]}, Q${m[3]}` : r.trim();
  });

function formulasPage() {
  return {
    tricks: TRICKS.map((t) => ({
      skillId: skillIdFor(t.id),
      name: nameOf(t.id),
      see: KEY[t.id].see,
      rule: KEY[t.id].rule,
      pyqs: shortRefs(KEY[t.id].pyq),
    })),
    formulas: FORMULAS.map(([name, rule]) => ({ name, lines: rule.split(" · ") })),
    traps: TRAPS,
  };
}

module.exports = { items, trickCard, hasTrickCard, formulasPage, pyqSource, skillIdFor, CONFUSE, TRICKS, PR };
