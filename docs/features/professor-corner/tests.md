# Professor in the corner — Tests

## Coverage
- AC1 + AC2 → `tests/cloud/professor-corner.spec.ts` › corner + nothing hidden
- AC3 → `tests/cloud/professor-corner.spec.ts` › the explanation plays by itself
- AC4 → `tests/cloud/school-world.spec.ts` › M5 (level-up result card: star jump)
- AC5 → `tests/cloud/professor-reactions.spec.ts` › AC6 (still pose)
- AC6 → the e2e suite (old app) unchanged and green

## How to run
`npm run test:cloud`; full: `npm run build && npm run lint && npx playwright test --workers=1`

## Status
Pass, 2026-12-07 (local, `--workers=1`): e2e 551 passed · `test:cloud` 62 + 62 passed · `test:unit` pass · build + lint clean.
