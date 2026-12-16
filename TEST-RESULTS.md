# MVP test results

Verified in the isolated local workspace with Node 24 and headless Chromium.

- Strict TypeScript + Vite production build: PASS.
- Node model tests: 4/4 PASS (intro volume and rotation, import validation, recovery-gated progression, malformed backup rejection).
- Browser smoke test: PASS (desktop dashboard, start session, enter set fields, complete set, timer starts, active state survives page reload, finish session, recovery check, automatic rotation, history, invalid JSON rejected, valid JSON imported while preserving history, service worker control, offline page reload, mobile layouts at 390 px without horizontal overflow).
- Standalone HTML preview: PASS (opened from disk, logged reps, reloaded and verified persistence in Chromium).
- Visual QA: inspected desktop dashboard and mobile dashboard/logging screenshots.
- Actual iOS Safari / Add to Home Screen: not tested.
- Backup export/restore UI is implemented and backup shape has a model test; a complete browser backup roundtrip has not been tested.
- Local production preview served on port 4173 in the isolated execution environment. Server is not a public deployment or a process on the user's Mac.

Browser scripts: start the production preview, then run `node tests/smoke.cjs` in another terminal. The test uses a bundled Linux Chromium binary; macOS may require changing the launch path to a locally installed Playwright browser. Test screenshots are emitted one directory above the project.

## v0.2 follow-up

- TypeScript + production build: PASS (asset-inlining produces a larger ~1.17 MB JS chunk; intentional for standalone and offline use).
- Model tests: 6/6 PASS, including weight propagation and zero-pain/legacy-data handling.
- Browser smoke test: PASS with first-set weight autofill, rep increment, per-exercise pain and RIR selection and persistence, bundled demonstration rendering, rotation, timer, history, import and offline reload.
- Visual check: all 33 frames reviewed; variants marked in technique view.
- iOS Safari device-specific check still pending.

## v0.3 follow-up

- 708 unique catalog exercises and 1,231 WebP image frames: verified every referenced source file exists.
- TypeScript + Vite bundle: PASS. Catalog metadata is in shell; WebP images are lazy static files.
- Model tests: 9/9 PASS (including catalog matching, filtering and counts).
- Existing browser smoke tests: PASS (logging, imports, history, reload, offline).
- Catalog browser test: PASS (search, mobile layout, technique images, exact imported-name match, manual selection, 33 starter images cached and visible offline).
- Mobile screenshot inspected. Actual iPhone/Safari installation remains untested.
- Production preview served via launch.py on loopback only; no deployment or external git operations.

## v0.4 follow-up

- TypeScript + production build: PASS (raw JS ~784 kB, gzip ~181 kB).
- Model tests: 10/10 PASS, including schema-validated AI sample and plain/fenced JSON parsing.
- Headless Chromium mobile AI onboarding test: PASS (first-use dashboard shortcut, clipboard, prompt schema, example download, preview/confirmation, fenced JSON import, persistence, no horizontal overflow).
- Existing smoke test: PASS (workout logging, timer, history, import preserving history, persistence, service worker and offline).
- Mobile Create with AI screenshot inspected; iOS Safari clipboard and PWA installation still not tested.
