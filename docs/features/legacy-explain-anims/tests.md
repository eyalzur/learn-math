# A solution animation for every question — Tests

## Coverage
- AC1 → `tests/e2e/legacy-explain-anims.spec.ts` (written questions; every generator × 6 difficulties × 120)
- AC2 → the same: an animation exists only when it validates against the answer
- AC3/AC4 → previews/legacy-anims (visual) + existing explanation tests

## How to run
`npx playwright test tests/e2e/legacy-explain-anims.spec.ts --workers=1`; full suite per the project.

## Status
Pass, 2026-12-07 (local, `--workers=1`): e2e 553 passed · `test:cloud` 62 + 62 passed · `test:unit` pass · build + lint clean.
The first run failed 15 tests: the animations had hidden the topics' own drawings (fraction pie, vertical sum, shape, angle). Fixed by keeping them (AC4).
