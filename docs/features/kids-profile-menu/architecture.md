# Kids' profile menu — Architecture

## Overview
The approved preview's components are wired into the kids' app (`/next/`): `SchoolWorld` keeps only
the map, the grade sign and a `corner` slot; `KidMenu` (the avatar and its panels) fills it. Updating
the name and avatar needs one new server ability, `childUpdateProfile`.

## Affected Files / Components
- `src/cloud/KidMenu.tsx` (new, from the design phase) — avatar button, menu, profile / grade /
  settings panels, back-one-step navigation and the panel animations.
- `src/cloud/SchoolWorld.tsx` — header removed; new props `gradeLabel` (the sign) and `corner`.
- `src/cloud/world.css` — header styles replaced by the avatar button, the grade sign and the panels.
- `src/cloud/worldArt.ts` — `GRADE_ART` for all 8 grades (new treehouse / wooden / library /
  observatory images in `src/assets/world/themes/`), `GRADE_THEME` + `themeOf`.
- `src/cloud/ChildApp.tsx` — passes `gradeLabel` and `corner={<KidMenu …/>}`; the old greeting,
  grade-row and gear props and its own `SettingsDialog` go away (the menu owns settings now).
- `src/cloud/server/service.ts` — `childUpdateProfile(d, who, { name, avatar })`.
- `src/cloud/server/types.ts` — `CloudApi.childUpdateProfile`.
- `src/cloud/httpApi.ts`, `src/cloud/localApi.ts` — the client side (`PUT /child/profile`).
- `api/src/app.ts` — the route `PUT /child/profile`.
- `api/test/service.test.ts` — unit test for the new service function.
- `tests/cloud/*` — tests that looked for the greeting or the grade row now use the menu.

## Data / State Changes
- No new stored fields: `childUpdateProfile` rewrites `name` and `avatar` on the existing child
  document (linked or not), so the parents' app shows the new name too.
- Validation as in registration: name trimmed, 1–20 characters (`bad_name`), avatar a string ≤ 30.
- `ChildApp` replaces `me.child` with the returned `ChildMe` after a save.

## Technical Approach
- `childUpdateProfile` uses `requireChild` (finds the document wherever it lives) and `cleanName`,
  writes `{ ...c, name, avatar }`, returns `childMe`.
- `KidMenu.onSaveProfile(name, avatar)` → `api.childUpdateProfile` → `setMe`; a rejected promise
  shows the panel's "not saved" line and keeps the panel open.
- The grade sign and the avatar are `position: fixed`, kept on the 480px map column with
  `max(10px, calc(50% - 230px))`.

## Edge Cases
- Unlinked child (locked map, code panel): the menu still opens and works; the lock panel stays.
- Offline: saving fails visibly; choosing a grade already handles offline (`setOffline`).
- Nothing to set (`hasAnySettings` false): no settings row.

## Risks / Tradeoffs
- The API server must be redeployed for the new route; merging to `main` deploys it.
- Old cloud tests rely on the greeting text; they are rewritten to open the menu.

## Open Questions
None.

## Implementation Notes
Built as planned, plus:
- **Panel layers above the lock panel.** The lock panel of a child not linked yet is `z-index: 40`
  and covered the panels' buttons; the dim and the panel layers are now 54/55 (above the cloud
  overlays at 50).
- **A tap on the dim steps back** like a tap outside the card: while a panel is still growing out of
  the avatar, the tap lands on the dim, not the layer.
- **Escape** is handled once in `KidMenu` for every panel (the shared settings dialog has none).
- Old cloud tests that looked for the greeting line and the grade row now go through the menu
  (`expectKidName`, `chooseGrade` in `tests/cloud/helpers.ts`); tests of the removed header
  (one compact row, the sideways-scrolling grade row) were deleted with it.
- Version 1.76.0 with a changelog entry.
