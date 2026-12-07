# Home page and privacy policy — Tests

## Coverage
- AC1, AC2 → `tests/e2e/google-branding-pages.spec.ts` (pages load, links, the listed sections and contact).
- AC3 → reviewed by hand against the code (design.md).

## How to run
`npx playwright test tests/e2e/google-branding-pages.spec.ts --workers=1`; full suite per the project.

## Status
Pass, 2026-12-08 (local, `--workers=1`): e2e 555 passed (one test that depends on random questions failed once with two test runs overlapping; it then passed 15 of 15 alone) · `test:cloud` 65 + 65 passed · `api` 29 passed · `test:unit` pass · build + lint clean.
