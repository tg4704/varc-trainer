// Builds docs/skills-guide.html: every skill, what it trains, how its
// questions are made, and real sample questions taken from the code that
// makes them. Run it again whenever a skill or its content changes:
//
//   node scripts/build-skills-guide.js
//
// Needs no database. "Spot the trap" is built from the Drills questions
// table, so its sample is written in here instead.
"use strict";

const fs = require("fs");
const path = require("path");
const { SKILLS, SECTIONS, generatorFor, isRapid } = require("../server/skills/registry");
const { makeRng } = require("../server/lib/rng");
const { codeItems } = require("../server/skills/seeded");
const { answerText } = require("../server/skills/formats");

const ROOT = path.join(__dirname, "..");
const OUT = path.join(ROOT, "docs", "skills-guide.html");

const esc = (s) =>
  String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// ── Level descriptions, read from each generator's header comment ──
function levelsFromHeader(id) {
  const src = fs.readFileSync(path.join(ROOT, "server/skills/generators", `${id}.js`), "utf8");
  const head = [];
  for (const line of src.split("\n")) {
    if (!line.startsWith("//")) break;
    head.push(line.replace(/^\/\/ ?/, ""));
  }
  const levels = {};
  let cur = null;
  for (const raw of head) {
    const m = raw.match(/^\s{2,}L([1-5])\s+(.*)$/);
    if (m) {
      cur = Number(m[1]);
      levels[cur] = m[2];
    } else if (cur && /^\s{6,}\S/.test(raw)) {
      levels[cur] += "  " + raw.trim();
    } else {
      cur = null;
    }
  }
  for (const k of Object.keys(levels)) {
    levels[k] = levels[k]
      .replace(/\s+par\s+[\d.]+s/g, "")
      .trim()
      .replace(/\s{2,}/g, ", ")
      .replace(/,\s*,/g, ",")
      .replace(/(\d)\s*\u2013\s*(\d)/g, "$1 to $2")
      .replace(/\u2013/g, " to ");
  }
  return levels;
}

// ── Rendering one question ──
function explain(parts) {
  if (!parts) return "";
  return (Array.isArray(parts) ? parts : [parts])
    .map((p) => (typeof p === "string" ? esc(p) : p && p.hl ? `<mark>${esc(p.hl)}</mark>` : ""))
    .join("");
}

function seats(f) {
  const n = f.n;
  const cells = Array.from({ length: n }, (_, i) => {
    const who = Object.keys(f.at || {}).find((k) => f.at[k] === i);
    return `<span class="seat${who ? " on" : ""}">${who || ""}</span>`;
  });
  return `<span class="seats">${cells.join("")}${f.either ? '<em class="either">either way round</em>' : ""}</span>`;
}

function figure(f) {
  if (!f) return "";
  switch (f.kind) {
    case "passage":
      return `<div class="fig passage">${f.paras
        .map((p) => `<p>${(Array.isArray(p) ? p : [p]).map((s) => (typeof s === "string" ? esc(s) : `<u>${esc(s.text || s.mark || "")}</u>`)).join(" ")}</p>`)
        .join("")}</div>`;
    case "numbered":
      return `<ol class="fig numbered">${f.items.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>`;
    case "puzzle": {
      let board = "";
      if (f.board && f.board.kind === "grid") board = `<p class="note">Comes with a grid to fill in: ${esc(f.board.rows.join(", "))} against ${esc(f.board.cols.map((c) => c.name).join(", "))}.</p>`;
      if (f.board && f.board.kind === "row") board = `<p class="note">Comes with a row of ${f.board.seats} seats to fill in.</p>`;
      if (f.board && f.board.kind === "circle") board = `<p class="note">Comes with a round table of ${f.board.seats} seats to fill in.</p>`;
      return `<div class="fig puzzle"><p>${esc(f.setup)}</p><ol>${f.clues.map((c) => `<li>${esc(c)}</li>`).join("")}</ol>${board}</div>`;
    }
    case "venn":
      return `<p class="fig note">Comes with a Venn diagram of ${esc(f.sets.join(", "))} to fill in.</p>`;
    case "table":
      return `<div class="fig tablewrap"><p class="cap">${esc(f.title)}</p><table><thead><tr>${f.cols.map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${f.rows
        .map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`)
        .join("")}</tbody></table></div>`;
    case "bars":
      return `<div class="fig tablewrap"><p class="cap">${esc(f.title)} (${esc(f.unit)}), drawn as a bar chart in the app</p><table><thead><tr><th></th>${f.cats.map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${f.series
        .map((s) => `<tr><th>${esc(s.name)}</th>${s.values.map((v) => `<td>${esc(v)}</td>`).join("")}</tr>`)
        .join("")}</tbody></table></div>`;
    case "dset":
      return `<div class="fig dset">${f.sets
        .map(
          (s) =>
            `<div class="set"><p class="cap">${esc(s.title)} <span class="tag">${esc(s.type)}</span></p><p>${esc(s.setup)}</p>${
              s.data && s.data.kind === "clues" ? `<ul>${s.data.items.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>` : '<p class="note">Plus a table or chart of data.</p>'
            }${s.questions ? `<p class="note">${s.questions.length} questions follow.</p>` : ""}</div>`
        )
        .join("")}</div>`;
    default:
      return "";
  }
}

function question(item) {
  const p = item.prompt;
  const parts = [];
  if (p.lead) parts.push(`<p class="lead">${esc(p.lead)}</p>`);
  parts.push(figure(p.figure));
  if (item.format === "tita-number" && !p.sentence) parts.push(`<p class="big">${esc(p.text)} = ?</p>`);
  else if (item.format === "yes-no") parts.push(`<p class="big">${esc(p.text)}</p><p class="opts-inline">${esc(p.yes)} or ${esc(p.no)}?</p>`);
  else parts.push(`<p class="q">${esc(p.text)}</p>`);

  if (item.format === "tita-number") parts.push(`<p class="note">Type the answer${p.suffix ? ` (in ${esc(p.suffix.trim())})` : ""}.</p>`);
  if (p.options) {
    const figs = p.optionFigs;
    parts.push(`<ol class="opts" type="A">${p.options.map((o, i) => `<li>${figs ? seats(figs[i]) : esc(o)}</li>`).join("")}</ol>`);
    if (item.format === "pick") parts.push(`<p class="note">Pick ${p.pick}.</p>`);
  }
  if (p.questions) {
    parts.push(
      `<ol class="subqs">${p.questions
        .map((q) => `<li><p>${esc(q.text)}</p><ol class="opts" type="A">${q.options.map((o) => `<li>${esc(o)}</li>`).join("")}</ol></li>`)
        .join("")}</ol>`
    );
  }
  if (p.statements) {
    parts.push(`<ol class="stmts">${p.statements.map((s) => `<li>${esc(s)}</li>`).join("")}</ol><p class="note">Sort each into: ${esc(p.buckets.join(", "))}.</p>`);
  }
  if (p.sentences) {
    parts.push(`<ol class="stmts">${p.sentences.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>`);
  }
  if (item.format === "sequence" && !p.figure) {
    parts.push(`<ol class="stmts">${p.items.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>`);
  }

  let ans = answerText(item.format, p, item.answer);
  if (item.format === "mcq") ans = String.fromCharCode(65 + item.answer.index) + (p.optionFigs ? "" : ". " + p.options[item.answer.index]);
  return `<div class="question">${parts.join("")}<details class="answer"><summary>Show the answer and the working</summary><p class="ans">Answer: <b>${esc(
    ans
  )}</b></p><p class="work">${explain(item.explanation)}</p></details></div>`;
}

// bank items keep the prompt in `payload`
const asItem = (row) => ({ format: row.format, prompt: row.payload, answer: row.answer, explanation: row.explanation });

// ── Per skill text: how its questions are made ──
const GROUP_HOW = {
  "Mental Gym":
    "Built by code, fresh every time. A small program picks the numbers for the level you're on, works out the answer and writes the working. There's no list to run out of, and the same seed always rebuilds the same question, which is how the server checks your answer.",
  Shortcuts:
    "From a written bank. Each shortcut has its CAT past-paper questions, reworded to exam length, and 8 practice questions written to need that trick. Every question has its working.",
  DILR:
    "Built by code, fresh every time. The puzzle levels make a random arrangement, write clues for it, and run a solver to make sure the clues lead to exactly one answer before you see it. From level 4, a second check works the set the way a person would, one clue at a time, and keeps it only if those single clues stall and one assumed case is needed to finish, as in a real CAT set. The data levels make a fresh table or chart and ask about it.",
  Reading:
    "From a written bank. Each item was written for Graspr (original paragraphs, not copied from any paper), with a reason for every wrong option. Automatic checks make sure every item has one right answer, the right length, and a reason for each trap.",
  Jumbles:
    "From a written bank of original paragraphs, cut into sentences. Checks make sure only one order works.",
  Vocabulary:
    "From a written bank of original sentences and paragraphs, with the reason each wrong word doesn't fit.",
};
const SKILL_HOW = {
  "qa-spot-trick":
    "From a written bank: every Shortcuts question is reused here, but instead of solving it you name the trick that cracks it. The three wrong choices are other tricks.",
  "dilr-set-select":
    "From a written bank: 31 original DILR sets in the CAT style (grids, arrangements, Venns, tables and charts), each one checked to really give its answers. Items show one set and ask how you'd take it, or show four and ask which two to start with.",
  "dilr-cases":
    "Built by code, fresh every time. The program makes a set whose single clues stall, then picks an option that fails and checks with the solver which clue it breaks: take that clue away and the option fits, take any of the other choices away and it still fails.",
  "varc-trap":
    "Built from the Drills question bank, the RC questions from the old Graspr. The right answer is shown, and you pick which wrong option was built as the trap, then see what kind of trap it was.",
};

const WHAT_YOU_DO = {
  "tita-number": "type a number",
  "yes-no": "yes or no",
  mcq: "pick one option",
  multi: "answer two or more parts",
  buckets: "sort statements into must, could and cannot",
  pick: "pick two of four",
  tap: "tap the sentences that fit",
  sequence: "type the order, like 2413",
};

// ── Collect everything ──
const bank = codeItems();
const bySkill = new Map();
for (const row of bank) {
  if (!bySkill.has(row.skill_id)) bySkill.set(row.skill_id, []);
  bySkill.get(row.skill_id).push(row);
}

const TRAP_SAMPLE = {
  format: "mcq",
  prompt: {
    lead: "A short paragraph, a question about it, and its four options with the right answer marked.",
    text: "The right answer is C. Which wrong option was built to catch you?",
    options: ["Option A", "Option B", "Option D", "None of them is a trap"],
  },
  answer: { index: 1 },
  explanation: ["After you pick, the app shows which option was the trap and names its kind, for example ", { hl: "too extreme" }, ", out of scope, true but unstated, or only partly right."],
};

const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);

function skillCard(s) {
  const gen = generatorFor(s.id);
  const rows = bySkill.get(s.id) || [];
  const how = SKILL_HOW[s.id] || GROUP_HOW[s.group] || "";
  const kindTag = s.kind === "levelled" ? "Built by code" : "Written bank";
  let body = "";

  if (gen) {
    const lv = levelsFromHeader(s.id);
    const formats = new Set();
    const levelRows = [1, 2, 3, 4, 5]
      .map((l) => {
        const item = gen.generate(l, makeRng(1000 + l * 7));
        formats.add(item.format);
        const rapid = isRapid(s, l);
        return `<details class="level"${l === 1 ? " open" : ""}><summary><span class="lvl">L${l}</span><span class="lvdesc">${esc(lv[l] || "")}</span><span class="par">${gen.pars[l - 1]}s${rapid ? " · rapid fire" : ""}</span></summary>${question(item)}</details>`;
      })
      .join("");
    body = `<p class="meta"><b>You answer:</b> ${cap([...formats].map((f) => WHAT_YOU_DO[f]).join("; "))}. <b>A round:</b> ${
      isRapid(s, 1) ? "10 quick questions at the rapid-fire levels, 5 otherwise" : "5 questions"
    }.</p><p class="levels-h">The five levels, each with a real sample. The time is the par: the median time you need to move up.</p>${levelRows}`;
  } else {
    let sample;
    let stats = "";
    if (s.id === "varc-trap") {
      sample = TRAP_SAMPLE;
      stats = `<p class="meta"><b>In the bank:</b> one item per standalone Drills question (24 today). <b>Par:</b> ${s.par}s.</p>`;
    } else if (rows.length) {
      const n = (d) => rows.filter((r) => r.difficulty === d).length;
      const pyq = rows.filter((r) => r.pyq_ref).length;
      const formats = cap([...new Set(rows.map((r) => r.format))].map((f) => WHAT_YOU_DO[f]).join("; "));
      stats = `<p class="meta"><b>In the bank:</b> ${rows.length} questions (${n("easy")} easy, ${n("medium")} medium, ${n("hard")} hard)${
        pyq ? `, ${pyq} of them CAT past-paper questions` : ""
      }. <b>You answer:</b> ${formats}. <b>Par:</b> ${s.par}s.</p>`;
      const pickRow = rows.find((r) => r.difficulty === "medium") || rows[0];
      sample = asItem(pickRow);
      if (pickRow.pyq_ref) stats += `<p class="meta">This sample is from <b>${esc(pickRow.pyq_ref)}</b>.</p>`;
    }
    const m = s.mastery || { window: 15, need: 12 };
    body = `${stats}<p class="meta"><b>Mastered when:</b> ${m.need} of your last ${m.window} are right and your median time is at or under par. Questions come unseen first, easy to hard.</p>${
      sample ? `<p class="levels-h">A real sample:</p>${question(sample)}` : ""
    }`;
  }

  return `<article class="skill" id="${s.id}"><header><p class="grp">${esc(s.group)} <span class="kind ${s.kind}">${kindTag}</span></p><h3>${esc(s.name)}</h3><p class="desc">${esc(
    s.desc
  )}</p></header><p class="how"><b>How the questions are made.</b> ${esc(how)}</p>${body}</article>`;
}

const SECTION_INTRO = {
  qa: "Mental Gym builds calculation speed with questions made by code at five levels. Shortcuts teaches one exam trick per skill from a bank of written and past-paper questions, and Spot the trick checks you can recognise them.",
  dilr: "The skills go in order, each building on the one before: read a clue, find where to start, solve grids and arrangements, test a case when the clues stall, sort what must and could be true, then min-max, Venns and quick DI sums. Set selection practises choosing which sets to attempt.",
  varc: "All VARC skills use a written bank. Reading skills take RC apart into small habits (main point, what a paragraph does, whose voice, inference, traps). Jumbles and Vocabulary match the CAT verbal question types.",
};

const sectionsHtml = SECTIONS.map((sec) => {
  const list = SKILLS.filter((s) => s.section === sec.key);
  const groups = [...new Set(list.map((s) => s.group))];
  const toc = groups
    .map((g) => `<p class="tocg">${esc(g)}</p><ul>${list.filter((s) => s.group === g).map((s) => `<li><a href="#${s.id}">${esc(s.name)}</a></li>`).join("")}</ul>`)
    .join("");
  return `<section class="sec sec-${sec.key}" id="sec-${sec.key}"><div class="sechead"><h2>${esc(sec.label)} <span>${esc(sec.name)}</span></h2><p>${esc(
    SECTION_INTRO[sec.key]
  )}</p><p class="count">${list.length} skills</p><nav class="toc">${toc}</nav></div>${list.map(skillCard).join("")}</section>`;
}).join("");

const levelled = SKILLS.filter((s) => s.kind === "levelled").length;
const banked = SKILLS.length - levelled;
const bankTotal = bank.filter((r) => SKILLS.some((s) => s.id === r.skill_id)).length;

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Graspr skills: what each one trains and how its questions are made</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Imbue:opsz,wght@10..100,400..700&family=Figtree:wght@400..800&family=Big+Shoulders+Display:wght@800..900&family=Source+Serif+4:opsz,wght@8..60,400..600&display=swap">
<style>
:root{--paper:#E6E3DA;--hi:#F3F1EB;--ink:#1A2131;--ink2:#474D5C;--ink3:#5F6472;--hl:#DCEF5E;--pen:#2342A0;--qa:#2B6E4A;--dilr:#3A3E44;--varc:#6A2321;--line:rgba(26,33,49,.14)}
*{box-sizing:border-box}
html{scroll-behavior:smooth;scroll-padding-top:70px}
body{margin:0;background:var(--paper);color:var(--ink);font:16px/1.55 Figtree,system-ui,sans-serif}
a{color:var(--pen)}
.top{position:sticky;top:0;z-index:5;background:rgba(230,227,218,.94);backdrop-filter:blur(6px);border-bottom:1px solid var(--line)}
.top div{max-width:1040px;margin:0 auto;padding:10px 20px;display:flex;gap:18px;align-items:center;flex-wrap:wrap}
.top b{font-family:Imbue,serif;font-size:22px;font-weight:500;margin-right:auto}
.top a{text-decoration:none;font-weight:650;color:var(--ink2)}
.top a:hover{color:var(--ink)}
main{max-width:1040px;margin:0 auto;padding:0 20px 80px}
.hero{padding:48px 0 18px}
.hero h1{font-family:Imbue,serif;font-weight:450;font-size:clamp(38px,6vw,60px);line-height:1.02;margin:0 0 14px;letter-spacing:-.015em}
.hero p{max-width:64ch;color:var(--ink2);font-size:18px;margin:0 0 10px}
.two{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin:26px 0}
.card{background:var(--hi);border:1px solid var(--line);border-radius:10px;padding:20px 22px}
.card h2{font-family:Imbue,serif;font-weight:500;font-size:27px;margin:0 0 8px}
.card p,.card li{color:var(--ink2)}
.card ul{padding-left:20px;margin:8px 0 0}
.card .n{font-family:"Big Shoulders Display",sans-serif;font-weight:900;font-size:44px;line-height:1;color:var(--ink);margin:0 0 6px}
.wide{margin:0 0 18px}
.flow{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-top:10px}
.flow div{border-left:3px solid var(--hl);padding:2px 0 2px 12px}
.flow b{display:block;color:var(--ink)}
.sec{margin-top:56px}
.sechead{border-top:3px solid var(--ink);padding-top:16px;margin-bottom:18px}
.sec-qa .sechead{border-color:var(--qa)}.sec-dilr .sechead{border-color:var(--dilr)}.sec-varc .sechead{border-color:var(--varc)}
.sechead h2{font-family:"Big Shoulders Display",sans-serif;font-weight:900;font-size:52px;line-height:1;margin:0 0 8px}
.sechead h2 span{font-family:Figtree,sans-serif;font-weight:600;font-size:18px;color:var(--ink3);margin-left:8px;vertical-align:middle}
.sechead>p{max-width:70ch;color:var(--ink2);margin:0 0 6px}
.count{font-weight:700}
.toc{columns:3 220px;column-gap:26px;margin:14px 0 6px;font-size:15px}
.toc .tocg{font-weight:750;margin:0 0 2px;break-after:avoid}
.toc ul{list-style:none;padding:0;margin:0 0 12px;break-inside:avoid}
.toc a{text-decoration:none;color:var(--ink2)}
.toc a:hover{color:var(--pen);text-decoration:underline}
.skill{background:var(--hi);border:1px solid var(--line);border-radius:10px;padding:22px 24px;margin:16px 0}
.skill header{margin-bottom:10px}
.grp{margin:0;font-size:13px;font-weight:700;color:var(--ink3);display:flex;gap:10px;align-items:center}
.kind{font-size:12px;font-weight:700;padding:2px 9px;border-radius:99px;border:1px solid var(--line);background:#fff}
.kind.levelled{background:var(--hl);border-color:transparent;color:var(--ink)}
.skill h3{font-family:Imbue,serif;font-weight:500;font-size:30px;line-height:1.1;margin:4px 0 4px}
.desc{margin:0;font-size:17px}
.how{background:#fff;border-radius:8px;padding:10px 14px;color:var(--ink2);margin:12px 0}
.how b{color:var(--ink)}
.meta{margin:6px 0;color:var(--ink2)}
.meta b{color:var(--ink)}
.levels-h{margin:16px 0 6px;font-weight:700}
.level{border-top:1px solid var(--line)}
.level summary{display:grid;grid-template-columns:44px 1fr auto;gap:12px;align-items:baseline;padding:10px 2px;cursor:pointer;list-style:none}
.level summary::-webkit-details-marker{display:none}
.level summary:hover .lvdesc{color:var(--ink)}
.lvl{font-family:"Big Shoulders Display",sans-serif;font-weight:900;font-size:22px}
.lvdesc{color:var(--ink2)}
.par{font-size:13px;font-weight:700;color:var(--ink3);white-space:nowrap}
.level[open] summary .lvl{background:var(--hl);border-radius:4px;padding:0 4px;justify-self:start}
.question{background:#fff;border:1px solid var(--line);border-radius:8px;padding:16px 18px;margin:4px 0 14px}
.question p{margin:0 0 8px}
.lead{color:var(--ink3);font-size:14px}
.q{font-weight:650}
.big{font-family:"Big Shoulders Display",sans-serif;font-weight:900;font-size:34px;line-height:1.1}
.opts-inline{color:var(--ink2)}
.opts,.stmts,.subqs{margin:4px 0 8px;padding-left:24px}
.opts li,.stmts li{margin:3px 0}
.subqs>li{margin-bottom:8px}
.subqs>li>p{font-weight:650;margin:0}
.note{color:var(--ink3);font-size:14px}
.fig{margin:0 0 12px}
.passage,.puzzle,.dset .set{font-family:"Source Serif 4",serif;background:var(--hi);border-radius:6px;padding:12px 16px}
.passage p{margin:0 0 8px}
.passage u{text-decoration-color:var(--pen);text-decoration-thickness:2px;background:rgba(220,239,94,.45)}
.puzzle ol,.dset ul{margin:6px 0 0;padding-left:22px}
.numbered{font-family:"Source Serif 4",serif;background:var(--hi);border-radius:6px;padding:12px 16px 12px 38px}
.dset{display:grid;gap:10px}
.cap{font-family:Figtree,sans-serif;font-weight:700;margin:0 0 4px}
.tag{font-size:12px;font-weight:700;background:#fff;border:1px solid var(--line);border-radius:99px;padding:1px 8px;margin-left:6px}
.tablewrap{overflow-x:auto}
table{border-collapse:collapse;font-size:14px}
th,td{border:1px solid var(--line);padding:4px 10px;text-align:right}
th:first-child,td:first-child{text-align:left}
thead th{background:var(--hi)}
.seats{display:inline-flex;gap:4px;align-items:center;vertical-align:middle}
.seat{width:26px;height:26px;border:1.5px solid var(--ink3);border-radius:4px;display:inline-grid;place-items:center;font-weight:700;font-size:13px}
.seat.on{background:var(--hl);border-color:var(--ink)}
.either{font-size:13px;color:var(--ink3);margin-left:6px}
.answer{margin-top:8px;border-top:1px dashed var(--line);padding-top:8px}
.answer summary{cursor:pointer;font-weight:700;color:var(--pen);display:inline-block}
.answer summary:hover{text-decoration:underline}
.answer summary:focus-visible,.level summary:focus-visible{outline:2.5px solid var(--pen);outline-offset:2px;border-radius:3px}
.ans{margin:8px 0 4px}
.work{color:var(--ink2)}
mark{background:var(--hl);color:var(--ink);padding:0 2px;border-radius:2px}
footer{margin-top:60px;color:var(--ink3);font-size:14px}
@media (max-width:760px){.two,.flow{grid-template-columns:1fr}.level summary{grid-template-columns:38px 1fr}.par{grid-column:2}.skill{padding:18px 16px}}
</style>
</head>
<body>
<div class="top"><div><b>Graspr skills</b><a href="#how">How questions are made</a><a href="#sec-qa">QA</a><a href="#sec-dilr">DILR</a><a href="#sec-varc">VARC</a></div></div>
<main>
<section class="hero">
<h1>Every skill, what it trains, and the questions you'll see</h1>
<p>Graspr has ${SKILLS.length} skills across QA, DILR and VARC. Each one trains a single small habit that CAT questions are built from. Below, each skill has a plain description, how its questions are made, and real sample questions taken from the app's own code, with the answer and working hidden until you open them.</p>
</section>

<div id="how" class="two">
<div class="card"><p class="n">${levelled}</p><h2>Built by code</h2><p>Mental Gym and the DILR skills. A small program makes a new question every time, at the level you're on, and writes its working. They never run out and never repeat in a predictable way.</p><ul><li>Five levels per skill, each with a target time (par).</li><li>DILR puzzles are run through a solver first, so every puzzle has exactly one answer.</li><li>The same seed always rebuilds the same question, so the server can check answers without storing them.</li></ul></div>
<div class="card"><p class="n">${bankTotal}</p><h2>Written bank</h2><p>Shortcuts, Spot the trick, Set selection and every VARC skill. These questions were written and checked before launch, and they live in the code, so a restart never loses or duplicates them.</p><ul><li>${banked} skills, each with easy, medium and hard questions.</li><li>Shortcuts include CAT past-paper questions, reworded to exam length.</li><li>Automatic tests check each item: one right answer, a reason for every wrong option, the right length. An admin can switch any question off.</li></ul></div>
</div>

<div class="card wide"><h2>How you move up</h2>
<div class="flow">
<div><b>Levelled skills</b>Move up a level when 8 of your last 10 at that level are right and your median time is at or under par. "Last 10" on the skill card shows this.</div>
<div><b>Bank skills</b>Mastered when most of your recent answers are right inside par (12 of the last 15; 8 of 10 for each shortcut). Unseen questions come first, easy to hard.</div>
<div><b>Daily Three and Sprint</b>Code picks them automatically from these same skills, the same for everyone. Admins can preview and change the coming days.</div>
</div></div>

<div class="card wide"><h2>How the Daily Three and the Weekly Sprint are picked</h2>
<div class="flow">
<div><b>Daily Three</b>One QA, one DILR and one VARC question each day. Each place takes the skill used longest ago, not one from the last 5 days, so every skill comes round in about two weeks.</div>
<div><b>Difficulty</b>Daily: levelled skills at L2 or L3, bank skills a medium question never used in a daily before. No rapid-fire levels, no Spot the trick or Set selection.</div>
<div><b>Sprint (Sundays)</b>12 questions: 2 Mental Gym at L4 or L5 and 2 shortcuts; 2 puzzles, a Venn or min-max and a DI sum; main point, inference, jumble and near-synonym. Hard questions first, never one from a daily.</div>
</div></div>

${sectionsHtml}

<footer>Made from the code with <code>node scripts/build-skills-guide.js</code>. The samples are real questions the app would serve; run the script again after changing a skill and this page updates.</footer>
</main>
</body>
</html>
`;

fs.writeFileSync(OUT, html);
console.log(`wrote ${path.relative(ROOT, OUT)}: ${SKILLS.length} skills, ${(html.length / 1024).toFixed(0)} KB`);
