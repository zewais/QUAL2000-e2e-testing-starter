# Follow-Along Guide: Build Playwright E2E + GitHub Actions CI

This guide walks students from a clean starter to the same E2E setup and CI behavior as:
`https://github.com/zewais/QUAL2000-e2e-testing`

## Outcome

By the end, you will have:

- `e2e/tasks.spec.js` (CRUD-style E2E tests)
- `e2e/date.spec.js` (date smoke test)
- `.github/workflows/e2e-playwright.yml` (CI pipeline for Playwright)
- Passing local and CI runs when `BUG_MODE=0`
- Failing create-task behavior when `BUG_MODE=1` (intentional demo bug)

## Prerequisites

- Node.js 20+ installed
- A GitHub repo created from this starter
- Dependencies installed

Run from repo root:

```bash
npm run install:all
```

## Step 1: Verify the app runs

```bash
npm run dev
```

Check:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:3000/api/health`

Stop the servers before running tests if needed.

## Step 2: Create the `e2e` folder

Create a new folder at repo root named `e2e`.

Expected path:

- `e2e/`

## Step 3: Create `e2e/tasks.spec.js`

Create file `e2e/tasks.spec.js` with this content:

```js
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
```

## Step 4: Create `e2e/date.spec.js`

Create file `e2e/date.spec.js` with this content:

```js
import { test, expect } from "@playwright/test";

const date = new Date().toLocaleDateString();

test("test", async ({ page }) => {
  await page.goto("http://localhost:5173/");
  // match regex to expect year text in the rendered date
  await expect(page.locator("#currentDate")).toContainText(/2026/);
});
```

Note:

- This mirrors the reference repo.
- The test currently checks for `2026` specifically.

## Step 5: Run tests locally

Headless:

```bash
npm run test:e2e
```

UI mode:

```bash
npm run test:e2e:ui
```

HTML report:

```bash
npm run report:e2e
```

## Step 6: Verify pass/fail demo mode

Pass mode:

```powershell
$env:BUG_MODE="0"; npm run test:e2e
```

Fail mode (intentional):

```powershell
$env:BUG_MODE="1"; npm run test:e2e
```

Expected in fail mode:

- `user can create a task` fails because server returns HTTP 500 on create.

## Step 7: Create GitHub Actions workflow

Create folder and file:

- `.github/workflows/e2e-playwright.yml`

Use this exact workflow content:

```yml
name: E2E (Playwright)

on:
  pull_request:
  push:
    branches:
      - main
      - master
  workflow_dispatch:

jobs:
  e2e:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Setup Node
        uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm

      - name: Install root dependencies
        run: npm ci

      - name: Install server dependencies
        run: npm ci --prefix server

      - name: Install client dependencies
        run: npm ci --prefix client

      - name: Install Playwright browsers
        run: npx playwright install --with-deps

      - name: Run E2E tests
        run: npm run test:e2e
        env:
          CI: "true"
          BUG_MODE: "0"

      - name: Upload Playwright HTML report
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: playwright-report
          path: playwright-report/
          retention-days: 14

      - name: Upload Playwright test results
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: test-results
          path: test-results/
          retention-days: 14
```

## Step 8: Push and validate CI

Commit and push:

```bash
git add .
git commit -m "Add Playwright E2E tests and CI workflow"
git push
```

Then confirm in GitHub Actions:

- Workflow `E2E (Playwright)` runs
- Job installs dependencies and Playwright browsers
- Tests run with `CI=true` and `BUG_MODE=0`
- Artifacts upload (`playwright-report`, `test-results`) even if tests fail

## Troubleshooting

- If Playwright browser errors occur locally:
```bash
npx playwright install
```
- If port conflicts happen, stop existing processes on `3000` or `5173`.
- If CI fails before tests, verify `package-lock.json` files exist for root, `client`, and `server`.

## Instructor Notes

- Keep this starter with no committed `e2e/` tests if students will write them live.
- Keep `playwright.config.js` and root scripts so setup stays fast in class.
- Keep these ignored in `.gitignore`:
  - `playwright-report/`
  - `test-results/`
  - `blob-report/`
  - `.playwright/`
