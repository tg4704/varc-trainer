// Minimal E2E smoke — proves the harness works end-to-end (real browser,
// real server, real DB) without trying to drive the full OTP-verification UI
// flow. Auth is seeded directly: mint a real JWT for a DB-backed fixture
// user and inject it into localStorage under the same key api.js reads
// (`varc_token`), then load an authenticated route directly. Faster and far
// less flaky than clicking through Login every run, and just as real a test
// of "does the authenticated app actually render" — the token still has to
// pass the server's real verification on every request.
"use strict";

const { test, expect } = require("@playwright/test");
const { createVerifiedUser, deleteUser, hasDb } = require("../support/fixtures");
const { closeDb } = require("../support/db");

test.describe("smoke", () => {
  test("home page loads for a logged-out visitor", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/Graspr/i);
  });

  // The revamp's /login (MVP_PLAN.md §3.16) leads with Google + an email code;
  // password sign-in for existing accounts sits behind "Use a password instead".
  test("login page offers an email code, and password sign-in behind a link", async ({ page }) => {
    await page.goto("/login");
    await expect(page.locator('input[type="email"]').first()).toBeVisible();
    await page.getByRole("button", { name: "Use a password instead" }).click();
    await expect(page.locator('input[type="text"]').first()).toBeVisible();
    await expect(page.locator('input[type="password"]').first()).toBeVisible();
  });

  test("a seeded JWT reaches a signed-in page (profile shows the account, not the login wall)", async ({ page }) => {
    test.skip(!hasDb(), "needs DATABASE_URL");
    // hasDb() already confirmed above — requireDb()'s internal skip path
    // (t.skip(...)) is unreachable here, so a no-op stub is all this needs.
    const user = await createVerifiedUser({ skip: () => {} });
    try {
      // Navigate first so localStorage has an origin to attach to, then seed
      // the token and reload into the real authenticated boot path.
      await page.goto("/login");
      await page.evaluate((token) => localStorage.setItem("varc_token", token), user.token);
      await page.goto("/profile");
      await expect(page).not.toHaveURL(/\/login/);
      await expect(page.getByText(user.username).first()).toBeVisible();
    } finally {
      await deleteUser(user);
    }
  });
});

test.afterAll(async () => {
  await closeDb();
});
