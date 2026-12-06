# חשבונדו — Tests

## Coverage
`tests/cloud/app-name-splash.spec.ts`:
- 1, 2, 6 → `1–2: opening the kids app shows the splash — the name and the professor — and it is gone after about 1.5s`
- 3 → `3: under reduced motion the splash shows the name without movement`
- 4, 5 → `4–5: the shortcuts and titles are named חשבונדו (kids) and חשבונדו — הורים (parents)`;
  also `tests/e2e/pwa-install.spec.ts` (the old site's manifest and iOS title)
- 7 → `7: at 390×664 the splash fits`; WebKit checked on the preview.

## How to run
`npm run test:cloud` and the full suite per `kb/process/run-tests.md`.

## Status
Pass, 2026-12-06 (local, `--workers=1`): e2e 551 passed · `test:cloud` 55 + 55 passed · `test:unit` pass.
