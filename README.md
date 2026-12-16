# Rebuild — local MVP v0.7

A mobile-first training journal, designed around consistency, flexible programming and symptom-aware progression. No account, server database, analytics or external API. The repository is designed for GitHub Pages as well as local use.

## Run it

**Fastest local preview:** unzip the Rebuild package. Double-click `launch.command` on macOS or run `python3 launch.py` from the extracted project directory. It opens the bundled production app at http://127.0.0.1:4173. No npm install, GitHub or external deployment needed. Python 3 is required.

Requires Node.js 20.19+ or 22.12+ (tested with Node 24).

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. For the production build and offline PWA:

```sh
npm run build
npm run preview -- --port 4173
```

Open http://127.0.0.1:4173. The archive stores illustration assets only once under public/exercises; launch.py copies them into the prebuilt dist folder on first start. To use on iPhone later, serve over HTTPS. The full library is not a single HTML file; the launcher keeps the same local origin for storage and offline support. If moving from the old standalone HTML file, use backup export/restore.

## Public welcome page and first-run setup

- Share the landing page at `https://sagar-13.github.io/rebuild/welcome.html` once v0.7 is deployed. In local preview use `http://127.0.0.1:4173/welcome.html`.
- The app remains at the existing root URL, with the same origin, local storage key, and PWA start URL. No data migration is necessary.
- The responsive landing page is a static Vite entry with actual screenshots from a synthetic local workout, a feature overview, three-step AI tutorial, privacy notes and FAQ. It has no tracking scripts or external font/CDN dependencies.
- First-time users see a three-choice setup screen: Create my own plan, Explore the starter plan, or Import an existing plan. The AI and import choices route directly to the Program tab (import opens its dialog). Existing users with a valid saved state skip setup even if they don't have the new flag.
- `rebuild:onboarding:v1` remembers the choice using localStorage. No default workout state is written until the first choice, so an unfinished onboarding reappears on reload. Clear site data only if you intentionally want to reset all local records. The Program tab remains available to change plans at any time.
- Settings links to the welcome page so existing users can share it.

## MVP decisions

- React 19, TypeScript, Vite, Lucide icons, Zod runtime validation, custom CSS. No router or UI framework; five stateful tabs.
- A dark olive / lime visual identity with restrained translucent surfaces, reduced-motion support, responsive layout, thumb-sized controls and CSS animations. Dark mode only for now.
- A neutral illustrative two-workout sample is preloaded. User routines are provided by JSON import, never embedded as personal defaults. Introduction phases are opt-in: a template can provide duration, a label, and a set cap; with zero introduction weeks the normal prescriptions apply immediately. Weeks are session-count based, not calendar-based. The plan continues until changed.
- Start another workout from Program if there is no active session. Last session advances the default rotation. Partial sessions count if you choose to finish.
- Sets track pounds (per dumbbell for dumbbell movements), reps or seconds, and completion. First-set weight fills matching or blank unfinished rows; divergent weights and completed rows are preserved. Reps or seconds start at the previous completed set or the target minimum. Tap +/− or enter a number directly. Pain is an exercise-level peak rating, default 0 for new sessions; effort is optional final-set RIR. Existing completed v0.1 sessions retain unknown pain as unknown and use legacy set-level data when present. Unilateral movements are logged once for both sides using the lower performance/higher pain; separate side logging is deferred.
- Next-load suggestions never automatically change resistance. Two stable exposures at top of rep range with consistent weight, exercise pain at or below threshold, recorded final-set RIR, and a same/better next-day check qualify for a conservative increase. Missing effort or recovery data blocks increases; pain is explicitly defaulted to zero in new exercise checks. A worse recovery check or pain above the program threshold recommends holding/reducing. These are programming heuristics, not medical recommendations. Sharp or burning pain warrants stopping and discussing with your clinician.
- A 12-hour minimum gate discourages immediate recovery entries; users should check the following day. One recovery response covers the entire session; per-joint tracking is deferred.
- Rest timer starts on completed sets and uses a wall-clock deadline. It supports extension and dismissal; background vibration/notifications are not guaranteed.
- Program import validates before confirmation. Session records snapshot their original program. Reusing an ID is treated as the same program for continuity; use a new ID if training changes substantially. No personal injury details are required. The schema accepts timed and manual exercises without requiring medical details.
- Versioned localStorage, no cross-device sync, and full backups. Settings supports one-tap clipboard copy (with selectable-text fallback) and dated JSON download. Save the copied data in a private note or file. Backup status records when a backup was prepared, not whether you actually saved it. A reminder appears after the first completed workout if no backup has been prepared, or 30 days after the last one; dismiss for seven days. Restore accepts pasted text or a file, validates and previews the program, workout count, completed sets, recovery checks and active session before explicit replacement (no merging). New-device onboarding includes Restore backup. Browser storage is not a secure vault and clearing cookies/site data can erase records. Do not use this as the only copy of important records.
- PWA manifest and service worker cache the production shell; service worker is disabled in development and file previews. Bump the cache version on major shell changes before eventual deployment.
- History lists workouts and heaviest completed set by exercise. Not a volume or adherence analysis dashboard.

## Exercise illustrations

Exercise data by [RepDB (repdb.co)](https://repdb.co). All 708 exercises and 1,231 static WebP frames from its free tier are included in the Rebuild app (about 22 MB on disk). No premium samples are bundled. See EXERCISE-IMAGE-LICENSE.md for the full terms. Use the assets inside the app; do not redistribute them as a standalone dataset.

- Library tab with searchable names, muscles, body areas and equipment, lazy-loaded thumbnails, detailed illustrations and catalog cues.
- Matching is conservative: explicit visualId, known exercise aliases, or exact normalized name/slug. No speculative fuzzy matches; unmatched custom exercises retain their own cues.
- Program tab lets you correct, assign or remove the visualization without changing training prescriptions or past session snapshots. A matching change affects future sessions, not an already-started session.
- A few demonstrations are explicitly labelled equipment variants (tibialis, hip thrust, chest-supported row). Prescribed cues take priority.
- The active/current program's images are automatically cached by the production service worker. Other library images cache as viewed. Uncached illustrations need an active local server on first use.
- Catalog metadata is bundled with the app shell so the search works offline. Images are separate static assets; no external calls or API keys are required. Vite warns about the raw JS size (~0.78 MB); gzip is ~0.18 MB.
- For program JSON, set visualId to the catalog slug (e.g. db-bench-press), omit it to match by name, or use "none" to suppress images.

## Import format

The Program tab includes a Create with AI card with a copyable prompt, a previewable/downloadable sample JSON template, and a direct import shortcut. New users can access it from the Today dashboard. The prompt asks about their goals, schedule, equipment, experience, and optional restrictions before returning a schema-compatible JSON program. No AI integration, API keys or account is needed: users paste the prompt into their preferred AI assistant. Try example fills the confirmation dialog without changing the current plan until confirmed. The example illustrates the format rather than a complete training recommendation.

See `src/program.ts` for the starter routine and `src/ai-template.ts` for the neutral sample and prompt. The canonical format is defined in `src/model.ts`. Version 1 remains backward compatible. It has program settings, workout IDs and prescriptions, and exercise definitions keyed by exercise ID. Each prescription specifies either a rep range or holdSeconds, plus sets, optional restSeconds/RIR and progression choice (double/manual/none). The optional introductionWeeks (default 0), introductionLabel, and introductionMaxSets (default 2 for a legacy introduction) fields customize any introductory phase. Existing local plans and session snapshots are preserved. Import a JSON object or a single JSON Markdown code fence. Importing preserves existing workout history.

## Tests

`npm test`: model tests for introduction volume, rotation, validation, and progression safety. `npm run build`: strict TypeScript check and production bundle. A browser smoke test is included separately; browser runtime availability may vary. See TEST-RESULTS.md for the actual run status.

## Next review

Confirm the look and logging interactions, exercise selections and rehab schedule. Potential additions: light theme, separate side measurements, more exact exercise illustrations for variants, keyboard shortcuts, per-exercise next-day tracking, actual iPhone/Safari install test, and richer trend charts. This package was prepared locally; no remote publication was performed in the assistant environment.


## Publish to GitHub Pages (first-time setup)

On a Mac authenticated as sagar-13, open Terminal in this extracted project and run `bash publish.command`. Review the PUBLIC repository notice and type PUBLISH if you agree. This creates a new public sagar-13/rebuild repository, pushes project source to main, then publishes the built app to gh-pages. It refuses to overwrite an existing repository. It uses the existing GitHub CLI session and never prints or copies credentials. The app runs under /rebuild/ using relative asset paths. Site URL: https://sagar-13.github.io/rebuild/. The code and demo program are public; browser workout records are not included. Export a backup from the old local app and restore it on the new URL if necessary.

The publication command is intentionally first-run only. Future releases can build locally with npm ci && npm run build, push source changes to main, then commit the updated dist files to the existing gh-pages branch (with .nojekyll). GitHub Pages automatically redeploys that branch.
