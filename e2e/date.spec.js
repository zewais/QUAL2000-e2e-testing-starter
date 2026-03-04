import { test, expect } from "@playwright/test";

test("test", async ({ page }) => {
  await page.goto("http://localhost:5173/");
  await expect(page.locator("#currentDate")).toContainText(
    `${new Date.toLocaleDateString()}`,
  );
});
