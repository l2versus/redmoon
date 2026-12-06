import { defineConfig } from "@playwright/test";

const baseURL = process.env.REDMOON_TEST_URL ?? "http://localhost:3000";

export default defineConfig({
  testDir: "./tests",
  use: {
    baseURL,
    browserName: process.env.REDMOON_TEST_WEBKIT === "1" ? "webkit" : "chromium",
    channel: process.env.REDMOON_BROWSER_CHANNEL,
    trace: "retain-on-failure",
  },
  webServer: {
    command: "npm run dev -- --hostname localhost --port 3000",
    url: baseURL,
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
