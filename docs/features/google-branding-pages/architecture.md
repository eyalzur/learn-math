# Home page and privacy policy — Architecture

## Overview
Static files in `public/`, copied as-is by Vite to `dist/` and served by GitHub Pages under /learn-math/.

## Affected Files / Components
- `public/about.html`, `public/privacy.html` (new).

## Data / State Changes
None.

## Technical Approach
Self-contained HTML with inline CSS; no app code, no scripts.

## Edge Cases
If the stored data changes (e.g. a real payment provider replaces the billing stub), privacy.html must change with it.

## Risks / Tradeoffs
Google may require the *domain* (eyalzur.github.io) to be verified in Search Console; that is an account step after merge.

## Open Questions
None.

## Implementation Notes
Built as planned.
