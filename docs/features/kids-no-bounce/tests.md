# The kids' app does not bounce like a web page — Tests

## Coverage
- AC1 → `tests/cloud/kids-no-bounce.spec.ts` › AC1 (computed `overscroll-behavior-y` is `none` on html and body)
- AC2 → every cloud map test still scrolls and taps schools
- AC3 → `tests/cloud/kids-no-bounce.spec.ts` › AC3 (parents' app `auto`); old app: e2e suite unchanged

## How to run
`npm run build && npm run lint && npx playwright test --workers=1` · `npm run test:cloud`

## Status
Pass, 2026-12-06 (local, `--workers=1`): e2e 551 passed · `test:cloud` 60 + 60 passed · build + lint clean.
