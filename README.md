# Review Desk

Web Application Development · Lab 04 Homework 3 · Đặng Hoài An (24520039)

Visit `/dossier/himass` or `/dossier/tanvuu`. These are fictional teaching records. All evidence and sanctions were written for the lab. The matrix shows imposed and reference durations in days, their difference and their ratio. The filing window lasts 72 hours from the first database seed. Restarting the service preserves that deadline.

The client uses the server's clock sample to derive the remaining time from an absolute deadline. Returning to the tab requests a fresh sample. The API independently enforces the cutoff. The form and API share one validator. A unique case/session index makes duplicate submissions return the original receipt. Each browser session can file once per case.

![Production application preview](checks/preview.webp)

## Run locally

Use Node.js 24 and a running MongoDB instance. From this branch, run these commands in PowerShell.

```powershell
npm.cmd ci
Copy-Item .env.example .env
npm.cmd run build
npm.cmd start
```

Open http://127.0.0.1:3001. Edit `MONGODB_URI` in `.env` if your local database uses another address. Express serves both the API and the production SPA. During development, keep the API running on port 3001 and run `npm.cmd run dev` in another terminal. The Vite server proxies `/api` to Express.

## Verify

```powershell
npm.cmd run lint
npm.cmd test -- --maxWorkers=2
npx.cmd playwright install chromium
npm.cmd run test:browser
```

Keep the production server above running for the browser check. Use a freshly seeded test database for repeatable checks. Set `BROWSER_CHANNEL=chrome` to use installed Chrome, or `TEST_URL` to select another local server. Browser checks exercise the production entry point and scan each tested state with axe. The original exercise sources and regression tests live under `src/`. This homework starts in `homework/main.jsx`.

Verified locally with Node 24 and Chrome. ESLint and the production build passed. Vitest passed 44 tests, including the inherited exercise regressions. The browser flow completed with no uncaught page errors or axe violations in its tested states.
