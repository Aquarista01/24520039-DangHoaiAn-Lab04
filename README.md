# First Impressions

Web Application Development · Lab 04 Homework 2 · Đặng Hoài An (24520039)

Use the on-screen buttons, drag the card, or focus it and press Left, Right, Up or Backspace. Likes earn 10 points. Passing and skipping each cost 5. Each browser session has its own deck. Reloading resumes the same history.

The API reads profiles from MongoDB in rank order. `GET /api/deck` returns the session revision and history. `POST /api/swipe` takes an action, expected revision and (for a swipe) the current profile ID. A conditional write increments the revision and changes the stack atomically. A stale request receives HTTP 409. The client reloads the current stack before accepting the next action.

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
