# Version and what's new in the kids' app — Tests

## Coverage
- AC1 → `tests/cloud/kids-version-menu.spec.ts` › 1
- AC2 → › 2
- AC3 → › 3 (button, Escape, outside tap)
- AC4 → › 4 (list scrolls inside, "חזרה" fully on screen, the card keeps its margin)
- `kids-profile-menu.spec.ts` › 4 updated: "מה חדש" is the menu's last row.

## How to run
`npm run test:cloud`; full suite per the project.

## Status
Pass, 2026-12-07 (local, `--workers=1`): e2e 553 passed · `test:cloud` 66 + 66 passed · `test:unit` pass · build + lint clean.
