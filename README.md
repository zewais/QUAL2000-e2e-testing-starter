# Playwright E2E Demo: Tasks CRUD

This repo is a ready-to-teach end-to-end testing demo with:

- `client/`: React + Vite frontend (JavaScript)
- `server/`: Express API backend (JavaScript, ES modules)
- `e2e/`: Playwright tests (JavaScript)
- `.github/workflows/e2e-playwright.yml`: CI pipeline for E2E tests

## What the app does

The app is a small Tasks CRUD demo backed by an in-memory store:

- View tasks
- Create tasks
- Delete tasks

The backend includes a toggleable failure mode for teaching CI behavior:

- `BUG_MODE=0` (default): task creation works
- `BUG_MODE=1`: `POST /api/tasks` returns HTTP 500 with:
  - `Intentional demo bug: task creation broken`

## Ports

- Frontend (Vite): `http://localhost:5173` (`strictPort: true`)
- Backend (Express): `http://localhost:3000`

## Install dependencies

From repo root:

```bash
npm install
npm install --prefix server
npm install --prefix client
```

## Run the app locally

Start both frontend and backend together:

```bash
npm run dev
```

This uses `concurrently` to run:

- `npm run dev --prefix server`
- `npm run dev --prefix client`

## Run E2E tests

Run headless tests:

```bash
npm run test:e2e
```

Run Playwright UI mode:

```bash
npm run test:e2e:ui
```

Open the HTML report:

```bash
npm run report:e2e
```

## Demo failing vs passing CI behavior

Pass mode:

```bash
$env:BUG_MODE="0"; npm run test:e2e
```

Fail mode (intentional):

```bash
$env:BUG_MODE="1"; npm run test:e2e
```

In fail mode, the create-task test should fail because the server intentionally returns 500 on task creation.

## How tests stay deterministic

- Tests reset backend state before each test with `POST http://localhost:3000/api/reset`.
- Playwright `webServer` starts both app servers automatically.
- Tests use stable selectors:
  - `getByRole`
  - `getByLabel`
  - `getByText` (available pattern; current suite primarily uses role/label)
- No `waitForTimeout` is used.

## CI workflow

GitHub Actions workflow: `.github/workflows/e2e-playwright.yml`

Triggers:

- Pull requests
- Pushes to `main` and `master`
- Manual dispatch

What it does:

1. Installs root, server, and client dependencies
2. Installs Playwright browsers with deps
3. Runs E2E with `CI=true` and `BUG_MODE=0`
4. Uploads artifacts even on failure:
   - `playwright-report/`
   - `test-results/`
