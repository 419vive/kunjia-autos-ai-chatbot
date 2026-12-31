import { defineConfig, devices } from "@playwright/test";

const baseURL = process.env.PLAYWRIGHT_BASE_URL || "http://127.0.0.1:3000";
const startLocalServer = !process.env.PLAYWRIGHT_BASE_URL;

export default defineConfig({
  testDir: "./tests/smoke",
  testMatch: "**/*.spec.ts",
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  timeout: 45_000,
  expect: { timeout: 10_000 },
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "mobile",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
      },
    },
    {
      name: "desktop",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1440, height: 900 },
      },
    },
  ],
  webServer: startLocalServer
    ? {
        command: "npm start",
        url: "http://127.0.0.1:3000/",
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
        env: {
          ...process.env,
          NODE_ENV: "production",
          PORT: "3000",
          JWT_SECRET: "ci-dummy-jwt-secret",
          // env.ts requires DATABASE_URL. An invalid dummy URL trips the
          // existing getDb() fallback (Failed to connect / Invalid URL) so
          // inventory queries return [] instead of needing a real MySQL.
          DATABASE_URL: "ci-dummy-not-a-real-database",
          GOOGLE_AI_API_KEY: "ci-dummy-google-ai-key",
          FORCE_RULE_BASED_REPLY: "1",
        },
      }
    : undefined,
});
