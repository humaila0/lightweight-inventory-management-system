import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  timeout: 30000,
  retries: 1,
  workers: 1,
  use: {
    baseURL: "http://localhost:5173",
    headless: true,
    screenshot: "only-on-failure",
    trace: "off",
  },
  reporter: [
    ["list"],
    ["allure-playwright", { resultsDir: "allure-results" }],
  ],
  webServer: [
    {
      command: "npm start",
      cwd: "../backend",
      url: "http://localhost:3001/api/health",
      reuseExistingServer: true,
      timeout: 120000,
    },
    {
      command: "npm run dev",
      cwd: "../frontend",
      url: "http://localhost:5173",
      reuseExistingServer: true,
      timeout: 120000,
    },
  ],
});
