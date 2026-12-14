"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { sitemapXml } = require("./sitemap");
const { redirectFor } = require("./oldRoutes");

test("the sitemap lists the main pages and playable skills, and no old addresses", () => {
  const xml = sitemapXml("https://www.graspr.in/");
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace("https://www.graspr.in", ""));
  for (const p of ["/", "/qa", "/dilr", "/varc", "/mocks/sample", "/privacy"]) assert.ok(locs.includes(p), p);
  assert.ok(locs.includes("/practice/qa-squares"));
  assert.ok(locs.some((p) => p.startsWith("/practice/varc-")));
  assert.equal(new Set(locs).size, locs.length, "no duplicates");
  for (const p of locs) assert.equal(redirectFor(p), null, `${p} is an old address`);
  assert.ok(!xml.includes("//practice"), "no double slash");
});
