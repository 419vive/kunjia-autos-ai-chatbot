import { expect, test, type ConsoleMessage, type Page } from "@playwright/test";
import { INNER_PAGES, runUrlChecks } from "./urlChecks.mjs";

const WALK_IN_STEPS = ["店門口", "走進店內", "近看車輛"] as const;

const IGNORED_CONSOLE = [
  /Content Security Policy/i,
  /googleads\.g\.doubleclick\.net/i,
  /googletagmanager\.com/i,
  /googleadservices\.com/i,
  /connect\.facebook\.net/i,
];

function isIgnoredConsole(text: string) {
  return IGNORED_CONSOLE.some((pattern) => pattern.test(text));
}

async function collectHomepageErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (error) => {
    errors.push(`pageerror: ${error.message}`);
  });
  page.on("console", (message: ConsoleMessage) => {
    if (message.type() !== "error") return;
    const text = message.text();
    if (isIgnoredConsole(text)) return;
    errors.push(`console: ${text}`);
  });
  return errors;
}

test.describe("public URL checks", () => {
  test("key pages, sitemap, and robots respond", async ({ baseURL }) => {
    const results = await runUrlChecks(baseURL || "http://127.0.0.1:3000");
    expect(results.length).toBeGreaterThan(0);
  });
});

test.describe("homepage smoke", () => {
  test("loads, shows LINE, and walk-in tabs switch", async ({ page }) => {
    const errors = await collectHomepageErrors(page);
    const response = await page.goto("/", { waitUntil: "domcontentloaded" });
    expect(response?.status()).toBe(200);
    await expect(page.locator("body")).toContainText("崑家");

    const lineLink = page.locator('a[href*="line.me"], a[href="/line"], a[href^="/line?"]');
    await expect(lineLink.first()).toBeVisible();

    for (const label of WALK_IN_STEPS) {
      await expect(page.getByRole("tab", { name: label })).toBeVisible();
    }

    for (const label of WALK_IN_STEPS) {
      const tab = page.getByRole("tab", { name: label });
      await tab.click();
      await expect(tab).toHaveAttribute("aria-selected", "true");
    }

    await page.waitForTimeout(1500);
    expect(errors, errors.join("\n")).toEqual([]);
  });

  test("inner pages render an h1", async ({ page }) => {
    for (const path of INNER_PAGES) {
      const response = await page.goto(path, { waitUntil: "domcontentloaded" });
      expect(response?.status(), path).toBe(200);
      await expect(page.locator("h1").first(), path).toBeVisible();
    }
  });

  test("no horizontal overflow at 375px", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.locator("body")).toContainText("崑家");
    const overflow = await page.evaluate(() => {
      const doc = document.documentElement;
      return {
        scrollWidth: Math.max(doc.scrollWidth, document.body.scrollWidth),
        clientWidth: doc.clientWidth,
      };
    });
    expect(overflow.scrollWidth, JSON.stringify(overflow)).toBeLessThanOrEqual(overflow.clientWidth + 1);
  });
});
