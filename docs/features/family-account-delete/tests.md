# Deleting the whole family account — Tests

## Coverage
- AC1 → `tests/cloud/family-account-delete.spec.ts` › 1
- AC2 → › 2
- AC3 → › 3, and `api/test/service.test.ts` › "deleting the family removes everything of it and nothing of another family", `api/test/http.test.ts` › "DELETE /parent/household …"
- AC4 → `api/test/service.test.ts` › "the admin tool finds a family by parent email …"
- AC5 → `tests/e2e/google-branding-pages.spec.ts` (page content) and by reading.

## How to run
`cd api && npm test`; `npm run test:cloud`; full suite per the project.

## Status
Pass, 2026-12-08 (local, `--workers=1`): e2e 555 passed (one test that depends on random questions failed once with two test runs overlapping; it then passed 15 of 15 alone) · `test:cloud` 65 + 65 passed · `api` 29 passed · `test:unit` pass · build + lint clean.
