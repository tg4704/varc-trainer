// Checks the VARC content (M8): every item has the right shape, each skill
// has the count §6.2 asks for, and the copy follows the house rules.
//
// While the content is being written, run with VARC_PARTIAL=1 to skip the
// counts, or VARC_ONLY=varc-voice,varc-connect to check just some skills.
// `node content.test.js --overlaps` prints every pair of paragraphs from
// different skills that share more than 25% of their words.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const { COUNTS, problems, cardProblems } = require("./schema");

const PARTIAL = process.env.VARC_PARTIAL === "1";
const ONLY = process.env.VARC_ONLY ? process.env.VARC_ONLY.split(",") : null;
const SKILLS = Object.keys(COUNTS).filter((s) => !ONLY || ONLY.includes(s));
const load = (s) => (fs.existsSync(path.join(__dirname, `${s}.js`)) ? require(`./${s}`) : null);

// words that make copy read as machine-written
const AI_WORDS = /\b(delve|delves|crucial|pivotal|tapestry|vibrant|showcase|showcases|seamless|seamlessly|leverage|leverages|robust|testament|underscore|underscores|intricate|interplay|realm|multifaceted|nuanced landscape|in today's world|ever-evolving|navigate the complexities|furthermore|moreover|additionally)\b/i;

for (const skill of SKILLS) {
  test(`${skill}: every item has the right shape`, { skip: !load(skill) && PARTIAL }, () => {
    const mod = load(skill);
    assert.ok(mod, `${skill}.js is missing`);
    assert.ok(Array.isArray(mod.ITEMS), "exports ITEMS");
    assert.deepEqual(mod.ITEMS.flatMap((it) => problems(skill, it)), []);
    assert.deepEqual(cardProblems(skill, mod.CARD), []);
    assert.equal(new Set(mod.ITEMS.map((i) => i.id)).size, mod.ITEMS.length, "ids are unique");
  });

  test(`${skill}: at least ${COUNTS[skill]} items`, { skip: PARTIAL }, () => {
    const mod = load(skill);
    assert.ok(mod && mod.ITEMS.length >= COUNTS[skill], `${mod ? mod.ITEMS.length : 0} of ${COUNTS[skill]}`);
  });

  test(`${skill}: copy rules`, { skip: !load(skill) && PARTIAL }, () => {
    const mod = load(skill);
    assert.ok(mod);
    const text = JSON.stringify([mod.ITEMS, mod.CARD]);
    assert.ok(!/[—–]/.test(text), "no em or en dashes");
    assert.ok(!/ -- /.test(text), "no double hyphens");
    assert.ok(!/[“”‘’]/.test(text), "straight quotes only");
    const m = text.match(AI_WORDS);
    assert.ok(!m, `reads as machine-written: "${m && m[0]}"`);
  });

  test(`${skill}: answers are spread across positions`, { skip: !load(skill) && PARTIAL }, () => {
    const mod = load(skill);
    const idx = [];
    for (const it of mod.ITEMS) {
      if (Number.isInteger(it.answer) && Array.isArray(it.options)) idx.push(it.answer);
      if (it.need) idx.push(it.need.answer, it.word.answer);
      if (it.blanks) for (const b of it.blanks) idx.push(b.answer);
      if (it.asks && it.asks[0] && Array.isArray(it.asks[0].options)) for (const a of it.asks) idx.push(a.answer);
    }
    if (idx.length < 12) return;
    // no one position holds more than 40% of the answers
    for (let k = 0; k < 4; k++) assert.ok(idx.filter((i) => i === k).length <= idx.length * 0.4, `too many answers at option ${k + 1}`);
  });
}

// A right answer that is usually the longest option is a giveaway (the old
// Drills bank had this in 73% of questions). By chance it would be about 25%.
const LENGTH_TELL = ["varc-main-point", "varc-summary", "varc-para-job", "varc-blank"];
for (const skill of SKILLS.filter((s) => LENGTH_TELL.includes(s))) {
  test(`${skill}: the right option isn't usually the longest`, { skip: !load(skill) && PARTIAL }, () => {
    const mod = load(skill);
    const qs = [];
    for (const it of mod.ITEMS) {
      if (Array.isArray(it.options) && Number.isInteger(it.answer)) qs.push(it);
      if (it.asks && it.asks[0] && Array.isArray(it.asks[0].options)) qs.push(...it.asks);
      if (it.word) qs.push(it.word);
    }
    const longest = qs.filter((q) => q.options.every((o, i) => i === q.answer || o.length < q.options[q.answer].length)).length;
    assert.ok(longest <= qs.length * 0.4, `the right option is the longest in ${longest} of ${qs.length}`);
  });
}

// The same idea retold in another skill reads as a repeat to a student who
// does both. Two paragraphs from different skills may share at most 30% of
// their content words (counted against the shorter one). Paragraphs within
// one skill can share a passage on purpose (voice, connect).
const STOP = new Set("that this with from they their them have been were which when what than then there these those into because about would could should while where after before other only some such more most also over under very much many does just like even each both same your".split(" "));
const contentWords = (t) => new Set((t.toLowerCase().match(/[a-z]{4,}/g) || []).filter((w) => !STOP.has(w)));
function overlaps(limit) {
  const texts = [];
  for (const skill of Object.keys(COUNTS)) {
    const mod = load(skill);
    if (!mod) continue;
    for (const it of mod.ITEMS) {
      const t = it.para || (it.paras && it.paras.join(" ")) || (it.sentences && it.sentences.join(" "));
      if (t) texts.push({ skill, id: it.id, w: contentWords(t) });
    }
  }
  const out = [];
  for (let i = 0; i < texts.length; i++)
    for (let j = i + 1; j < texts.length; j++) {
      const a = texts[i], b = texts[j];
      if (a.skill === b.skill) continue;
      let n = 0;
      for (const w of a.w) if (b.w.has(w)) n++;
      const share = n / Math.min(a.w.size, b.w.size);
      if (share > limit) out.push(`${a.id} and ${b.id} (${Math.round(share * 100)}%)`);
    }
  return out;
}

test("no idea is retold in another VARC skill", { skip: PARTIAL }, () => {
  assert.deepEqual(overlaps(0.3), []);
});

test("no paragraph is used twice across the VARC skills", { skip: PARTIAL }, () => {
  const seen = new Map();
  for (const skill of Object.keys(COUNTS)) {
    const mod = load(skill);
    if (!mod) continue;
    for (const it of mod.ITEMS) {
      const texts = [it.para, ...(it.paras || []), it.sentences && it.sentences.join(" ")].filter(Boolean);
      for (const t of texts) {
        const key = t.slice(0, 60).toLowerCase();
        // voice and connect may ask several questions of one paragraph
        if (seen.has(key) && seen.get(key) !== skill) assert.fail(`${skill} ${it.id} reuses a paragraph from ${seen.get(key)}`);
        seen.set(key, skill);
      }
    }
  }
});

if (process.argv.includes("--overlaps")) console.log(overlaps(0.25).join("\n"));
