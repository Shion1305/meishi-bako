import { defineConfig } from "@playwright/test";

const baseURL = process.env.E2E_BASE_URL ?? "http://127.0.0.1:3000";

export default defineConfig({
  testDir: "tests",
  use: { baseURL, trace: "retain-on-failure" },
  forbidOnly: !!process.env.CI,
  webServer: process.env.E2E_BASE_URL ? undefined : {
    command: "pnpm -w dev",
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 90_000,
  },
});
