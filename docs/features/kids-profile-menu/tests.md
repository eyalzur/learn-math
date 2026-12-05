# Kids' profile menu — Tests

## Coverage
All in `tests/cloud/kids-profile-menu.spec.ts` unless noted.
- 1 (map, avatar and grade sign only) → `1: home shows the map, the avatar and the grade sign…`
- 2 (map behaviours unchanged) → the existing `tests/cloud/school-world.spec.ts`, now switching
  grade through the menu
- 3 (avatar fixed, ≥ 44px, named) → `3: the avatar stays top-right while scrolling…`
- 4 (menu: three options, three ways to close) → `4: the menu has three options in order…`
- 5 (back one step) → `5: closing or cancelling a dialog goes back to the menu…`
- 6–8 (profile update, kept after reload and in the parents' app, empty name refused) →
  `6–8: the child changes name and avatar…`; server rules → `api/test/service.test.ts` ›
  `the child updates their name and avatar, before and after a parent links them`
- 9–11 (grade dialog: 8 grades in their styles, current marked, picking changes the map, new styles)
  → `9–11: the grade dialog shows eight grades…`; every style on the map →
  `tests/cloud/school-world.spec.ts` › `M1/M2: the building follows the grade's style…`
- 12 (settings) → `tests/cloud/levels-and-grades.spec.ts` › `M8: the kids app has no pace setting`
  (opens settings from the menu)
- 13 (not linked yet) → `13: a child not linked yet can open the menu…` and
  `levels-and-grades.spec.ts` › `M1: a child not linked yet can switch grade too…`
- 14 (390×664, dialogs fit) → `14: at 390×664 the corner pieces do not overlap…`; WebKit checked by
  hand on the preview (Playwright WebKit).

## How to run
`npm run test:cloud` (both paywall modes) · `cd api && npm test` · the full suite per
`kb/process/run-tests.md`.

## Status
Pass, 2026-12-06 (local, `--workers=1`): e2e 551 passed · `test:cloud` 51 + 51 passed (paywall off/on) · `test:unit` pass · `api` 26 pass.
