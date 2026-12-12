#!/usr/bin/env node
// npm run gen:dilr: samples and timings for the DILR generators (M6).
//
// DILR items are made live from a seed, like QA's, so there's no batch to
// store. This script is how to look at them: it times each level and prints
// a few real items per level as Markdown, for a spot check.
//
//   npm run gen:dilr                       every DILR skill, timings only
//   npm run gen:dilr -- dilr-grid --n 3    3 samples per level, to the screen
//   npm run gen:dilr -- --write            write docs/samples/<skill>.md
//   npm run gen:dilr -- --bench 200        time 200 items per level
const fs = require("fs");
const path = require("path");
const { performance } = require("perf_hooks");
const { makeRng } = require("../../lib/rng");
const { SKILLS, generatorFor } = require("../registry");
const { answerText } = require("../formats");

const args = process.argv.slice(2);
const flag = (name, dflt) => {
  const i = args.indexOf(`--${name}`);
  return i < 0 ? dflt : Number(args[i + 1]);
};
const write = args.includes("--write");
const n = flag("n", write ? 2 : 0);
const bench = flag("bench", 60);
const picked = args.filter((a, i) => !a.startsWith("--") && !(i > 0 && args[i - 1].startsWith("--") && args[i - 1] !== "--write"));
const ids = (picked.length ? picked : SKILLS.filter((k) => k.section === "dilr").map((k) => k.id)).filter((id) => generatorFor(id));

const ms = (x) => `${x < 10 ? x.toFixed(1) : Math.round(x)}ms`;
const working = (parts) => parts.map((p) => (typeof p === "string" ? p : `**${p.hl}**`)).join("").replace(/\n/g, " ");

function timings(gen) {
  const rows = [];
  for (let level = 1; level <= 5; level++) {
    const t = [];
    for (let s = 0; s < bench; s++) {
      const t0 = performance.now();
      gen.generate(level, makeRng(1e6 + s));
      t.push(performance.now() - t0);
    }
    t.sort((a, b) => a - b);
    const avg = t.reduce((a, b) => a + b, 0) / t.length;
    rows.push({ level, avg, p95: t[Math.floor(t.length * 0.95)], max: t[t.length - 1] });
  }
  return rows;
}

function figureMd(f) {
  if (!f) return "";
  if (f.kind === "puzzle") return `${f.setup}\n\n${f.clues.map((c, i) => `${i + 1}. ${c}`).join("\n")}\n\n`;
  if (f.kind === "table") {
    const head = `| ${f.cols.join(" | ")} |\n| ${f.cols.map(() => "---").join(" | ")} |`;
    return `${f.title ? `Table: **${f.title}**\n\n` : ""}${head}\n${f.rows.map((r) => `| ${r.join(" | ")} |`).join("\n")}\n\n`;
  }
  const kind = { bars: "Bar chart", lines: "Line chart", pie: "Pie chart", venn: "Venn diagram" }[f.kind] || f.kind;
  const title = `${kind}${f.title ? `: **${f.title}**` : ""}${f.unit ? ` (${f.unit})` : ""}\n\n`;
  if (f.kind === "bars" || f.kind === "lines") {
    const rows = f.series.map((s) => `| ${s.name} | ${s.values.join(" | ")} |`).join("\n");
    return `${title}| Series | ${f.cats.join(" | ")} |\n| --- | ${f.cats.map(() => "---").join(" | ")} |\n${rows}\n\n`;
  }
  if (f.kind === "pie") return `${title}| Slice | Value |\n| --- | --- |\n${f.slices.map((x) => `| ${x.name} | ${x.value} |`).join("\n")}\n\n`;
  if (f.kind === "venn") {
    const name = (k) => (k === "out" ? "none" : [...k].map((c) => f.sets[Number(c)]).join(" + "));
    const vals = Object.entries(f.values || {}).map(([k, v]) => `${name(k)}: ${v}`).join("; ");
    return `${title}Sets: ${f.sets.join(", ")}. ${vals ? `Given: ${vals}.` : "No regions given."}${f.total !== undefined ? ` Total ${f.total}.` : ""}\n\n`;
  }
  return `*(a ${f.kind} figure)*\n\n`;
}

function itemMd(gen, level, seed) {
  const it = gen.generate(level, makeRng(seed));
  const p = it.prompt;
  let out = `### L${level}, seed ${seed} (${it.format})\n\n${figureMd(p.figure)}`;
  if (p.lead) out += `*${p.lead}*\n\n`;
  out += `**Question:** ${p.text}\n\n`;
  if (it.format === "tita-number") out += `*(typed answer${p.suffix ? `, in ${p.suffix}` : ""})*\n\n`;
  if (it.format === "mcq") out += p.options.map((o, i) => `${i + 1}. ${o}${i === it.answer.index ? " ✓" : ""}`).join("\n") + "\n\n";
  if (it.format === "multi") {
    out += p.questions.map((q, k) => `${k + 1}. ${q.text} (${q.options.join(", ")})`).join("\n") + "\n\n";
  }
  if (it.format === "buckets") out += p.statements.map((s, k) => `${k + 1}. ${s}`).join("\n") + "\n\n";
  out += `**Answer:** ${answerText(it.format, p, it.answer)}\n\n**Working:** ${working(it.explanation)}\n\n`;
  return out;
}

for (const id of ids) {
  const gen = generatorFor(id);
  const rows = timings(gen);
  console.log(`\n${id}  (${bench} items per level)`);
  for (const r of rows) console.log(`  L${r.level}  avg ${ms(r.avg)}  p95 ${ms(r.p95)}  max ${ms(r.max)}`);
  if (!n) continue;
  let md = `# ${id}: sample items\n\nReal output of \`server/skills/generators/${id}.js\`, ${n} per level, made by \`npm run gen:dilr -- ${id} --write\`. `;
  md += `Each one is rebuilt from its seed with \`gen.generate(level, makeRng(seed))\`. The highlighted line of the working is in bold, and ✓ marks the right option.\n\n`;
  md += `| Level | Par | Average to make | Slowest of ${bench} |\n| --- | --- | --- | --- |\n`;
  md += rows.map((r) => `| ${r.level} | ${gen.pars[r.level - 1]}s | ${ms(r.avg)} | ${ms(r.max)} |`).join("\n") + "\n\n";
  for (let level = 1; level <= 5; level++) {
    md += `## Level ${level}\n\n`;
    for (let k = 0; k < n; k++) md += itemMd(gen, level, 101 + level * 10 + k);
  }
  if (write) {
    const file = path.join(__dirname, "../../../docs/samples", `${id}.md`);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, md);
    console.log(`  wrote ${path.relative(process.cwd(), file)}`);
  } else {
    console.log(`\n${md}`);
  }
}
