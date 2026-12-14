"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { OLD_ROUTES, redirectFor } = require("./oldRoutes");

test("old addresses go to the closest new page", () => {
  assert.equal(redirectFor("/dashboard"), "/progress");
  assert.equal(redirectFor("/dashboard/"), "/progress");
  assert.equal(redirectFor("/coach"), "/varc");
  assert.equal(redirectFor("/coach/practice"), "/varc");
  assert.equal(redirectFor("/my-questions/12"), "/progress");
  assert.equal(redirectFor("/register"), "/login");
  assert.equal(redirectFor("/pricing"), "/");
});

test("new pages and lookalikes are left alone", () => {
  for (const p of ["/", "/progress", "/profile", "/practice/qa-squares", "/coaching", "/dashboards", "/login", "/varc"]) {
    assert.equal(redirectFor(p), null, p);
  }
});

test("the client's list matches the server's", () => {
  const fs = require("fs");
  const path = require("path");
  const app = fs.readFileSync(path.join(__dirname, "../../client/src/App.jsx"), "utf8");
  const block = app.slice(app.indexOf("export const OLD_ROUTES"), app.indexOf("];", app.indexOf("export const OLD_ROUTES")));
  const pairs = [...block.matchAll(/\["([^"]+)", "([^"]+)"\]/g)].map((m) => [m[1], m[2]]);
  assert.deepEqual(pairs.sort(), OLD_ROUTES.map((r) => [...r]).sort());
});
