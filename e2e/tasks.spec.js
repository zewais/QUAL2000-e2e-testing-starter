const { test, expect } = require("@playwright/test");

// Keep tests isolated by resetting server state before every test case.
test.beforeEach(async ({ request }) => {
  const response = await request.post("http://localhost:3000/api/reset");
  expect(response.ok()).toBeTruthy();
});

// Basic smoke test for page rendering and app bootstrap.
test("homepage loads and shows heading", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Playwright E2E Demo" })
  ).toBeVisible();
});

// Verifies end-to-end create flow (UI -> API -> UI refresh).
test("user can create a task", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Task Name").fill("Buy milk");
  await page.getByRole("button", { name: "Save" }).click();

  await expect(page.getByRole("status")).toContainText("Saved!");
  await expect(page.getByLabel("Task List")).toContainText("Buy milk");
});

// Verifies delete flow and visible list update.
test("user can delete a task", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Task Name").fill("Wash car");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByLabel("Task List")).toContainText("Wash car");

  await page.getByRole("button", { name: /delete/i }).first().click();
  await expect(page.getByLabel("Task List")).not.toContainText("Wash car");
});
