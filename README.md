# Field Index

Web Application Development · Lab 04 Homework 1 · Đặng Hoài An (24520039)

Open `/` for the four plates or `/notes` for their provenance. Try `/?category=Space&photoId=moon`. A filter updates the address bar. Opening a plate adds a history entry. Escape or Close returns to the previous filter, and Forward reopens the same plate. A direct link closes in place.

Image originals come from the [scikit-image 0.22 sample collection](https://github.com/scikit-image/scikit-image/tree/v0.22.0/skimage/data). The local WebP copies are 7–30 KB each. NASA and SpaceX supplied the portrait and launch-pad images. The [upstream image catalog](https://scikit-image.org/docs/stable/api/skimage.data.html) documents the individual samples.

![Production application preview](checks/preview.webp)

## Run locally

Use Node.js 24. From this branch, run these commands in PowerShell.

```powershell
npm.cmd ci
npm.cmd run build
npm.cmd run preview
```

Open http://127.0.0.1:4173. For development use `npm.cmd run dev`. A static host must serve `index.html` for client-side routes such as `/notes`.

## Verify

```powershell
npm.cmd run lint
npm.cmd test -- --maxWorkers=2
npx.cmd playwright install chromium
npm.cmd run test:browser
```

Keep the production server above running for the browser check. Set `BROWSER_CHANNEL=chrome` to use installed Chrome, or `TEST_URL` to select another local server. Browser checks exercise the production entry point and scan each tested state with axe. The original exercise sources and regression tests live under `src/`. This homework starts in `homework/main.jsx`.

Verified locally with Node 24 and Chrome. ESLint and the production build passed. Vitest passed 43 tests, including the inherited exercise regressions. The browser flow completed with no uncaught page errors or axe violations in its tested states.

The final isolated mobile Lighthouse run scored **100 Performance** and **100 Accessibility**. [Measurement and timings](checks/lighthouse-result.json).
