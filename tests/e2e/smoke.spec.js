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

  // The first visit is kept quiet: no cookie question, no old news dropping in
  // and no tour until there's a reason for them.
  test("a first visit has nothing popping up over it", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("link", { name: "Try a one-minute round" })).toBeVisible();
    await page.waitForTimeout(2500);
    await expect(page.locator(".p-consent, .p-drop, .p-tour__card")).toHaveCount(0);
  });

  test("a guest's first round shows the working after a wrong answer", async ({ page }) => {
    test.skip(!hasDb(), "needs DATABASE_URL");
    await page.goto("/drill/qa-squares");
    await page.locator(".p-rapid__in").fill("1");
    await page.waitForTimeout(700);
    await page.keyboard.press("Enter");
    await expect(page.getByText("The answer is")).toBeVisible();
    await expect(page.getByRole("button", { name: "Next question" })).toBeVisible();
  });

  test("a new account gets its own home page and a tour that lets go", async ({ page }) => {
    test.skip(!hasDb(), "needs DATABASE_URL");
    const user = await createVerifiedUser({ skip: () => {} });
    try {
      await page.addInitScript((token) => localStorage.setItem("varc_token", token), user.token);
      await page.goto("/");
      await expect(page.getByRole("heading", { level: 1 })).toContainText("Hello");
      await expect(page.locator(".p-tour__card")).toContainText("1 of 3");
      // going to another page ends the tour, and it isn't started again
      await page.evaluate(() => document.querySelector('a[href="/dilr"]').click());
      await expect(page).toHaveURL(/\/dilr$/);
      await expect(page.locator(".p-tour__card")).toHaveCount(0);
      await page.goto("/");
      await expect(page.getByRole("heading", { level: 1 })).toContainText("Hello");
      await page.waitForTimeout(1500);
      await expect(page.locator(".p-tour__card")).toHaveCount(0);
    } finally {
      await deleteUser(user);
    }
  });

  // One wide thing in the top bar makes every page slide sideways, so this
  // looks at the narrowest phone still in use.
  test("no page is wider than a small phone", async ({ page }) => {
    test.skip(!hasDb(), "needs DATABASE_URL");
    const user = await createVerifiedUser({ skip: () => {} });
    try {
      await page.setViewportSize({ width: 320, height: 640 });
      for (const token of [null, user.token]) {
        await page.goto("/privacy");
        await page.evaluate((t) => (t ? localStorage.setItem("varc_token", t) : localStorage.removeItem("varc_token")), token);
        for (const path of ["/", "/qa", "/dilr", "/varc", "/progress", "/leaderboard"]) {
          await page.goto(path);
          await page.waitForTimeout(700);
          const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
          expect(over, `${path} ${token ? "logged in" : "guest"}`).toBeLessThanOrEqual(0);
        }
      }
    } finally {
      await deleteUser(user);
    }
  });

  test("QA suggests a few skills, then lists the rest", async ({ page }) => {
    test.skip(!hasDb(), "needs DATABASE_URL");
    const user = await createVerifiedUser({ skip: () => {} });
    try {
      await page.addInitScript((token) => localStorage.setItem("varc_token", token), user.token);
      await page.goto("/qa");
      await expect(page.getByRole("heading", { name: "All skills" })).toBeVisible();
      expect(await page.locator(".p-grid .p-tb").count()).toBeLessThanOrEqual(3);
      await expect(page.locator(".p-parts li")).toHaveCount(29);
    } finally {
      await deleteUser(user);
    }
  });
});

test.afterAll(async () => {
  await closeDb();
});
