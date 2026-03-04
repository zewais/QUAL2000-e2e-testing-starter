const { defineConfig } = require("@playwright/test");

module.exports = defineConfig({
  testDir: "./e2e",
  reporter: [["html", { open: "never" }]],
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  use: {
    baseURL: "http://localhost:5173",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },
  // Start backend and frontend automatically for local and CI test runs.
  webServer: [
    {
      command: "npm run dev --prefix server",
      port: 3000,
      env: {
        PORT: "3000",
        BUG_MODE: process.env.BUG_MODE || "0",
      },
      reuseExistingServer: !(process.env.CI || process.env.BUG_MODE === "1"),
    },
    {
      command: "npm run dev --prefix client",
      port: 5173,
      reuseExistingServer: !process.env.CI,
    },
  ],
});
