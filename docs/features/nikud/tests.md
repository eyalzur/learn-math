# ניקוד לטקסט הלימוד — Tests

## Coverage (`tests/e2e/nikud.spec.ts`)
- AC 1 — "grade א׳ by default: the question and its explanation are vowelled"; "grade ב׳ by default: a word problem is vowelled"
- AC 2 — "grade ו׳ by default: no nikud"
- AC 3, 4 — "'אף פעם' turns nikud off in grade א׳, and it stays off after a reload"; "'תמיד' turns nikud on in grade ח׳ too"
- AC 8 — "buttons and the settings dialog have no nikud"
- AC 5, 7 — "every Hebrew word of grade א׳–ב׳ learning text gets nikud, and nothing else changes" (all written questions + 400 generated per level, explanations and captions)
- AC 6 — speech and answer checking read the question object, which is never changed; the existing read-aloud and practice specs pass unchanged.

## Changes to existing tests
- `playwright.config.ts`: `VITE_NIKUD_DEFAULT=never` for the test server (see architecture.md).

## How to run
`npm run build && npm run lint && npx playwright test --workers=1`

## Status
2026-12-05: full suite 473 passed, 2 skipped (after the `nikud-option` class fix: pace + nikud specs 12/12); unit 19/19.
