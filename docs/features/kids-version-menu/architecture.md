# Version and what's new in the kids' app — Architecture

## Overview
A new `news` view in `KidMenu`, rendered with the existing `Shell`, reading `CHANGELOG` and `APP_VERSION`.

## Affected Files / Components
- `src/cloud/KidMenu.tsx` — `news` view, menu row, `MenuRow.detail` accepts a node (for the `<bdi>`).
- `src/cloud/world.css` — `.kid-news-*` card styles.
- `tests/e2e/kids-version-menu.spec.ts` — the menu row and the dialog, in the demo kids' app.
- `previews/kids-version-menu/` — preview with the real components.

## Data / State Changes
None. `changelog.ts` and `version.ts` import nothing, so no import cycle.

## Technical Approach
Same panel mechanics as the other menu dialogs (go/back, Escape, backdrop, slide animation).

## Edge Cases
The list grows every version: the dialog body scrolls (`.kid-dialog-body`).

## Risks / Tradeoffs
None.

## Open Questions
None.

## Implementation Notes
Built as planned. Found on the way: `.kid-dialog` was content-box, so its 32px padding came on top of `max-height` and every menu dialog with a long body touched the screen edges; now border-box.
