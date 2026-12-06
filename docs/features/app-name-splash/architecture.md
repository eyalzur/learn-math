# חשבונדו — Architecture

## Overview
A `Splash` overlay mounted once by `KidsApp` over the kids' screens, a reusable `Professor`
component that plays pose frames, and the name changed in the manifests, page titles and copy.

## Affected Files / Components
- `src/cloud/Splash.tsx`, `src/cloud/splash.css` (new) — the splash: wordmark, math signs, the
  professor saying hello, 1.5s, fades out.
- `src/cloud/Professor.tsx`, `src/cloud/professor.css` (new) — `<Professor mood=…/>`: hello, talk,
  happy, jump, sad, ohno, idle. Frames in `src/assets/world/professor/*.webp` (one canvas and
  baseline, cut from `assets/ai-art/gemini/professor/poses-1.jpg`).
- `src/cloud/KidsApp.tsx` — `KidsApp` renders the screens (`KidsScreens`, the old body) plus the
  splash until it ends; welcome heading and install hint say "חשבונדו".
- `src/cloud/CodeCard.tsx` — WhatsApp texts say "חשבונדו".
- `public/manifest.json`, `public/manifest-kids.json`, `public/manifest-parents.json`, `index.html`,
  `parents/index.html` — names, short names, `<title>`, `apple-mobile-web-app-title`.
- Tests: `tests/cloud/app-name-splash.spec.ts` (new); name checks in `tests/e2e/pwa-install.spec.ts`
  and `tests/cloud/parent-subscription.spec.ts`.

## Data / State Changes
None stored. `KidsApp` holds `splash: boolean` (true on mount).

## Technical Approach
- The splash is `position: fixed; z-index: 100` and blocks taps while it shows, so nothing under it
  is pressed by accident; the app mounts and loads beneath it at the same time.
- `Professor` keeps every frame in the DOM and toggles which is visible (no decode flicker); a
  `setInterval` per mood steps the frames, and a CSS animation per mood adds the body motion.
  Reduced motion: first frame, no interval, no CSS motion.
- The wordmark is real text, one `<span>` per letter (Hebrew has no joining, so per-letter spans keep
  the shapes), in Playpen Sans Hebrew (already loaded by `index.html`).

## Edge Cases
- Reduced motion: the splash still shows the name and the professor, standing.
- The old app at `/learn-math/` (cloud mode off) gets the new title and manifest name but no splash.

## Risks / Tradeoffs
- Every page load in the tests waits up to 1.5s for the splash before a click (Playwright waits for
  the overlay to go). Accepted: it is what a child sees.

## Open Questions
None.

## Implementation Notes
Built as planned. One test (`parent-subscription.spec.ts` › subscription ends…) tapped the stop
panel's ↻ right after the parent paid; with the splash in the way the app's own reload saw the
payment first and the ↻ was gone, so the test now waits for the splash to end before the parent
pays. Version 1.77.0 with a changelog entry. The wordmark letters and the "שלום!" bubble
use `paint-order: stroke fill` for the white outline (Chromium and WebKit checked).
