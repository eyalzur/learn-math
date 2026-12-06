# The professor reacts in practice and on a level-up — Tests

## Coverage
- AC1 + AC3 (right answers: cheer, ≥3 poses and lines, ≤3 words, no extra tap) → `tests/cloud/professor-reactions.spec.ts` › AC1+3
- AC2 + AC3 + AC4 (wrong answers: kind lines, varied, "הבא" still gets the tap) → `tests/cloud/professor-reactions.spec.ts` › AC2+3+4
- AC5 (map level-up: jump + "עלית רמה!" with lesson and level) → `tests/cloud/school-world.spec.ts` › M5
- AC6 (reduced motion) → `tests/cloud/professor-reactions.spec.ts` › AC6
- AC7 (390×664, Chromium + WebKit) → preview screenshots (design phase) + the cloud suite's 390×664 viewport
- AC8 (old app unchanged) → the e2e suite, unchanged and green

## How to run
`npm run build && npm run lint && npx playwright test --workers=1` · `npm run test:cloud` · `npm run test:unit`

## Status
Pass, 2026-12-06 (local, `--workers=1`): e2e 551 passed (one unrelated test flaked once, green on rerun) · `test:cloud` 58 + 58 passed · `test:unit` pass · build + lint clean.
