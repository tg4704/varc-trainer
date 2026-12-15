// Mock Doctor's rules (MVP_PLAN.md §3.13), with no database, so they can be
// unit tested: checking what was typed in, the report on one mock, the
// skills to practise, and the trend across mocks.
"use strict";

const M = require("./mockMap");

const NAME_MAX = 80;
const ROWS_MAX = 120;
const TIME_MAX = 60 * 60; // seconds on one question
const SCORE_KEYS = ["overall", "qa", "dilr", "varc"];
const RECOMMEND = 5;
const QTY_MAX = 6; // questions lost from one DILR set or RC passage

const clean = (s) =>
  String(s ?? "")
    .replace(/[\u0000-\u001F\u007F​-‏‪-‮⁦-⁩]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

// The mock itself: series, name, date, and any scores.
function cleanMock(raw, today) {
  if (!raw || typeof raw !== "object") return { error: "Missing the mock" };
  const series = raw.series;
  if (!M.isSeries(series)) return { error: "Pick the test series" };
  const name = clean(raw.name);
  if (!name) return { error: "Give the mock a name, like AIMCAT 2612" };
  if ([...name].length > NAME_MAX) return { error: `Keep the name under ${NAME_MAX} characters` };
  const takenOn = String(raw.takenOn || "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(takenOn) || Number.isNaN(Date.parse(`${takenOn}T00:00:00Z`))) {
    return { error: "Pick the date you took it" };
  }
  if (takenOn > today) return { error: "That date is in the future" };
  if (takenOn < "2020-01-01") return { error: "That date is too far back" };
  const scores = {};
  const src = raw.scores && typeof raw.scores === "object" ? raw.scores : {};
  for (const k of SCORE_KEYS) {
    const s = src[k];
    if (!s || typeof s !== "object") continue;
    const out = {};
    if (s.score !== null && s.score !== undefined && s.score !== "") {
      const v = Number(s.score);
      if (!Number.isFinite(v) || v < -100 || v > 300) return { error: `The ${label(k)} score doesn't look right` };
      out.score = Math.round(v * 100) / 100;
    }
    if (s.percentile !== null && s.percentile !== undefined && s.percentile !== "") {
      const v = Number(s.percentile);
      if (!Number.isFinite(v) || v < 0 || v > 100) return { error: `A percentile is between 0 and 100 (${label(k)})` };
      out.percentile = Math.round(v * 100) / 100;
    }
    if (Object.keys(out).length) scores[k] = out;
  }
  return { mock: { series, name, takenOn, scores } };
}

const label = (k) => (k === "overall" ? "overall" : M.SECTION_LABEL[k]);

// The lost questions. Rows with no topic are blank rows and are dropped.
// A question you didn't reach counts as "took too long" if no reason is
// given; any other row needs one. A DILR set or an RC passage is one row
// with how many of its questions you lost (qty); anything else is one
// question a row.
function cleanItems(raw) {
  if (!Array.isArray(raw)) return { error: "Missing the questions" };
  const items = [];
  for (const [n, r] of raw.entries()) {
    if (!r || typeof r !== "object" || !r.topic) continue;
    const row = `Row ${n + 1}`;
    const t = M.topic(r.topic);
    if (!t) return { error: `${row}: pick a topic` };
    if (r.section && r.section !== t.section) return { error: `${row}: that topic isn't in ${M.SECTION_LABEL[r.section] || "that section"}` };
    if (!M.isOutcome(r.outcome)) return { error: `${row}: was it wrong, skipped, or not reached?` };
    let reason = r.reason || (r.outcome === "unreached" ? "slow" : null);
    if (!M.isReason(reason)) return { error: `${row}: pick a reason` };
    let timeSec = null;
    if (r.timeSec !== null && r.timeSec !== undefined && r.timeSec !== "") {
      const v = Math.round(Number(r.timeSec));
      if (!Number.isFinite(v) || v < 0 || v > TIME_MAX) return { error: `${row}: the time should be under an hour` };
      timeSec = v;
    }
    let qty = 1;
    if (M.isGroup(t.key) && r.qty !== null && r.qty !== undefined && r.qty !== "") {
      qty = Number(r.qty);
      if (!Number.isInteger(qty) || qty < 1 || qty > QTY_MAX) {
        return { error: `${row}: say how many of its questions you lost, 1 to ${QTY_MAX}` };
      }
    }
    items.push({ section: t.section, topic: t.key, outcome: r.outcome, reason, timeSec, qty });
    if (items.length > ROWS_MAX) return { error: `At most ${ROWS_MAX} questions in one mock` };
  }
  return { items };
}

// questions in a row: a set or passage counts each question it cost you
const qtyOf = (x) => x.qty || 1;
const total = (list) => list.reduce((a, x) => a + qtyOf(x), 0);
const count = (list, key) => {
  const out = {};
  for (const x of list) out[x[key]] = (out[x[key]] || 0) + qtyOf(x);
  return out;
};

const topicOrder = new Map(M.TOPICS.map((t, i) => [t.key, i]));

// Skills to practise, best first. Each lost question votes for its topic's
// skills (the first fits best) and for any skills its reason points to.
function recommend(items, limit = RECOMMEND) {
  const votes = new Map();
  const vote = (skill, w, kind, key, q) => {
    if (!votes.has(skill)) votes.set(skill, { skillId: skill, score: 0, topics: {}, reasons: {}, first: Infinity });
    const v = votes.get(skill);
    v.score += w;
    v[kind][key] = (v[kind][key] || 0) + q;
    if (kind === "topics") v.first = Math.min(v.first, topicOrder.get(key));
  };
  for (const it of items) {
    const t = M.topic(it.topic);
    const q = qtyOf(it);
    t.skills.forEach((s, i) => vote(s, q * Math.max(0.4, 1 - 0.2 * i), "topics", t.key, q));
    const r = M.REASONS.find((x) => x.key === it.reason);
    for (const s of r.adds?.[it.section] || []) vote(s, q * 0.7, "reasons", r.key, q);
  }
  const ranked = [...votes.values()].sort((a, b) => b.score - a.score || a.first - b.first || a.skillId.localeCompare(b.skillId));
  // At most 2 from one section at first, so a section with fewer losses
  // still gets a skill; then fill up in order.
  const picked = new Set();
  const per = {};
  for (const v of ranked) {
    const sec = v.skillId.split("-")[0];
    if (picked.size < limit && (per[sec] || 0) < 2) {
      picked.add(v);
      per[sec] = (per[sec] || 0) + 1;
    }
  }
  for (const v of ranked) if (picked.size < limit) picked.add(v);
  return ranked
    .filter((v) => picked.has(v))
    .map((v) => ({
      skillId: v.skillId,
      topics: Object.entries(v.topics)
        .map(([key, n]) => ({ key, label: M.topic(key).label, n }))
        .sort((a, b) => b.n - a.n),
      reasons: Object.entries(v.reasons)
        .map(([key, n]) => ({ key, label: M.REASONS.find((r) => r.key === key).label, n }))
        .sort((a, b) => b.n - a.n),
    }));
}

// The report on one mock.
function report(items) {
  const byOutcome = { wrong: 0, skipped: 0, unreached: 0, ...count(items, "outcome") };
  const grid = M.SECTIONS.map((section) => {
    const mine = items.filter((i) => i.section === section);
    const byReason = Object.fromEntries(M.REASONS.map((r) => [r.key, 0]));
    for (const i of mine) byReason[i.reason] += qtyOf(i);
    return { section, lost: total(mine), byReason };
  });
  const reasons = M.REASONS.map((r) => ({ key: r.key, label: r.label, n: total(items.filter((i) => i.reason === r.key)) }))
    .filter((r) => r.n)
    .sort((a, b) => b.n - a.n);
  const topics = Object.entries(count(items, "topic"))
    .map(([key, n]) => {
      const t = M.topic(key);
      const why = Object.entries(count(items.filter((i) => i.topic === key), "reason"))
        .map(([rk, rn]) => ({ key: rk, label: M.REASONS.find((r) => r.key === rk).label, n: rn }))
        .sort((a, b) => b.n - a.n);
      return { key, label: t.label, section: t.section, n, reasons: why };
    })
    .sort((a, b) => b.n - a.n || topicOrder.get(a.key) - topicOrder.get(b.key));
  const timed = items.filter((i) => i.timeSec !== null && i.timeSec !== undefined);
  return {
    lost: total(items),
    byOutcome,
    grid,
    reasons,
    topTopics: topics.slice(0, 3),
    recommend: recommend(items),
    time: timed.length ? { sec: timed.reduce((a, i) => a + i.timeSec, 0), of: total(timed) } : null,
  };
}

// Across mocks, oldest first: one line each, and what moved between the
// last two.
function trend(mocks) {
  const rows = [...mocks]
    .sort((a, b) => a.takenOn.localeCompare(b.takenOn) || a.id - b.id)
    .map((m) => {
      const r = count(m.items, "reason");
      const top = Object.entries(r).sort((a, b) => b[1] - a[1])[0];
      return {
        id: m.id,
        name: m.name,
        takenOn: m.takenOn,
        lost: total(m.items),
        bySection: Object.fromEntries(M.SECTIONS.map((s) => [s, total(m.items.filter((i) => i.section === s))])),
        topReason: top ? { key: top[0], label: M.REASONS.find((x) => x.key === top[0]).label, n: top[1] } : null,
        percentile: m.scores?.overall?.percentile ?? null,
        reasons: r,
      };
    });
  if (rows.length < 2) return { rows, changes: [] };
  const [prev, last] = rows.slice(-2);
  const changes = M.REASONS.map((r) => ({ key: r.key, label: r.label, from: prev.reasons[r.key] || 0, to: last.reasons[r.key] || 0 }))
    .filter((c) => c.from !== c.to)
    .sort((a, b) => Math.abs(b.to - b.from) - Math.abs(a.to - a.from))
    .slice(0, 3);
  return { rows: rows.map(({ reasons, ...r }) => r), changes };
}

// The sample a guest sees: a made-up mock, run through the same report.
const SAMPLE = {
  mock: { series: "aimcat", name: "Sample mock", takenOn: "2026-11-29", scores: { overall: { score: 71, percentile: 88.4 }, qa: { score: 19 }, dilr: { score: 22 }, varc: { score: 30 } } },
  items: [
    ["qa", "qa-number", "wrong", "slip", 150],
    ["qa", "qa-number", "wrong", "method", 210],
    ["qa", "qa-arith", "wrong", "slip", 120],
    ["qa", "qa-algebra", "skipped", "method", 60],
    ["qa", "qa-geometry", "wrong", "misread", 180],
    ["qa", "qa-number", "unreached", "slow", null],
    ["qa", "qa-tsd", "wrong", "slow", 300],
    ["dilr", "dilr-grouping", "wrong", "slow", 660, 2],
    ["dilr", "dilr-di", "wrong", "slip", 150],
    ["dilr", "dilr-games", "unreached", "slow", null, 4],
    ["varc", "varc-rc-inference", "wrong", "trap", 170, 2],
    ["varc", "varc-jumble", "wrong", "guess", 60],
    ["varc", "varc-rc-main", "wrong", "misread", 100],
  ].map(([section, topic, outcome, reason, timeSec, qty = 1]) => ({ section, topic, outcome, reason, timeSec, qty })),
};

module.exports = { NAME_MAX, ROWS_MAX, QTY_MAX, SCORE_KEYS, total, cleanMock, cleanItems, report, recommend, trend, SAMPLE };
