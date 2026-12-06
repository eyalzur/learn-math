# The kids' app does not bounce like a web page — Architecture

## Overview
`overscroll-behavior: none` on `html` and `body` while the kids' app is mounted.

## Affected Files / Components
- `src/cloud/KidsApp.tsx` — adds/removes class `kids-app` on `<html>` on mount/unmount.
- `src/cloud/cloud.css` — `html.kids-app, html.kids-app body { overscroll-behavior: none; }`.
- `tests/cloud/kids-no-bounce.spec.ts` — new.

## Data / State Changes
None.

## Technical Approach
A class on the root (not `:has()`) so only the kids' app is affected and it is removed on unmount.

## Edge Cases
iOS Safari before 16 ignores `overscroll-behavior` on the root and keeps bouncing — accepted.

## Risks / Tradeoffs
Also disables pull-to-refresh in the kids' app (the app refreshes its own data).

## Open Questions
None.

## Implementation Notes
Built as planned.
