// /sitemap.xml, built from the skill list so a new playable skill is listed
// without anyone editing a file. Only pages anyone can open without signing
// in go here; robots.txt (client/public) keeps crawlers off the rest.
"use strict";

const { SKILLS, generatorFor } = require("../skills/registry");
const { SEEDED_SKILLS } = require("../skills/seeded");

const PAGES = [
  ["/", "1.0"],
  ["/qa", "0.9"],
  ["/dilr", "0.9"],
  ["/varc", "0.9"],
  ["/qa/formulas", "0.8"],
  ["/sprint", "0.6"],
  ["/leaderboard", "0.5"],
  ["/mocks/sample", "0.6"],
  ["/login", "0.4"],
  ["/privacy", "0.3"],
  ["/terms", "0.3"],
  ["/cookies", "0.2"],
];

const playable = (s) => (s.kind === "levelled" ? !!generatorFor(s.id) : SEEDED_SKILLS.has(s.id));

function sitemapXml(base) {
  const root = base.replace(/\/+$/, "");
  const urls = [
    ...PAGES,
    ...SKILLS.filter(playable).map((s) => [`/practice/${s.id}`, "0.7"]),
  ];
  const body = urls
    .map(([p, pr]) => `  <url>\n    <loc>${root}${p}</loc>\n    <priority>${pr}</priority>\n  </url>`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}

module.exports = { PAGES, sitemapXml };
