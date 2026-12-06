# A solution animation for every question — Tests

## Coverage
- AC1 → `tests/e2e/legacy-explain-anims.spec.ts` (written questions; every generator × 6 difficulties × 120)
- AC2 → the same: an animation exists only when it validates against the answer
- AC3/AC4 → previews/legacy-anims (visual) + existing explanation tests

## How to run
`npx playwright test tests/e2e/legacy-explain-anims.spec.ts --workers=1`; full suite per the project.

## Status
See below (filled after the full run).
