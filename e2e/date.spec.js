import { test, expect } from "@playwright/test";

const date = new Date().toLocaleDateString();

test("test", async ({ page }) => {
  await page.goto("http://localhost:5173/");
  //match regex to expect 2026 in the text
  await expect(page.locator("#currentDate")).toContainText(/2026/);
});
