# QA Starter: Tasks CRUD + Playwright Scaffold

This repo is a follow-along starter for end-to-end testing with Playwright.

- `client/`: React + Vite frontend (JavaScript)
- `server/`: Express API backend (JavaScript, ES modules)
- `playwright.config.js`: pre-wired Playwright config (no tests included yet)

## What the app does

The app is a small Tasks CRUD demo backed by an in-memory store:

- View tasks
- Create tasks
- Delete tasks

The backend includes a toggleable failure mode for teaching test behavior:

- `BUG_MODE=0` (default): task creation works
- `BUG_MODE=1`: `POST /api/tasks` returns HTTP 500 with
  `Intentional demo bug: task creation broken`

## Ports

- Frontend (Vite): `http://localhost:5173` (`strictPort: true`)
- Backend (Express): `http://localhost:3000`

## Install dependencies

From repo root:

```bash
npm run install:all
```

## Run the app locally

Start frontend and backend together:

```bash
npm run dev
```

This runs:

- `npm run dev --prefix server`
- `npm run dev --prefix client`

## Playwright in class

Playwright tooling is already installed so students can focus on writing tests.

- Create tests in `e2e/` during the follow-along.
- Run headless tests with `npm run test:e2e`.
- Run UI mode with `npm run test:e2e:ui`.
- Open the HTML report with `npm run report:e2e`.

## Suggested first follow-along milestones

1. Add an `e2e/` folder and first smoke test.
2. Add create-task and delete-task scenarios.
3. Toggle `BUG_MODE=1` and observe failing behavior.
