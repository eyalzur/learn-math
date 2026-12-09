# Version and what's new in the kids' app — Design

## Overview
A fourth row in the avatar menu, and a dialog in the same style as the menu's others. Preview:
https://claude.ai/artifact/Hg63Vptek91wdxQNrR331M (previews/kids-version-menu/).

## Screens / States
- Menu: rows עדכון פרופיל · בחירת כיתה · הגדרות (when shown) · **מה חדש** — icon ✨, detail "גרסה 1.81.0".
- "מה חדש" dialog: title, then one white card per version (emoji · "גרסה X" · description); the current
  version's card has an accent border and a "עכשיו" pill. The list scrolls; "חזרה" is fixed at the bottom.

## Copy
"מה חדש" · "גרסה {version}" · "עכשיו" · "חזרה". Descriptions come from the existing changelog.

## Interaction Flow
Avatar → menu → "מה חדש" (slides in, like the other dialogs) → "חזרה" / Escape / backdrop → menu.

## Accessibility / RTL notes
The version number is isolated LTR (`<bdi dir="ltr">`). The dialog is labelled by its title. Checked in
WebKit and Chromium at 390×664, no horizontal overflow.

## Acceptance Criteria Check
1 yes · 2 yes · 3 yes (shared Shell/back logic) · 4 yes (the dialog body scrolls, the actions don't).

## Open Questions
None.
