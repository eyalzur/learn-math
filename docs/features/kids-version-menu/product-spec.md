# Version and what's new in the kids' app

## Summary
The kids' app (/next/) shows its version number and the list of what changed, from the avatar menu.

## Problem / Motivation
User, 2026-12-07: "אני לא יודע איך רואים את המספר גרסה ומה השתנה באפליקציית ילדים. צריך לעשות את זה דרך
הלחיצה על הפרופיל, לא?" Asked where, the user answered (2026-12-07): "כן, תוסיף את המספר גרסה." — in the
avatar menu.

## User Stories
- As a parent or child, I open the avatar menu and see which version the app is.
- I tap it and read what changed in each version, the newest on top.

## Acceptance Criteria
1. The avatar menu has a row "מה חדש" showing "גרסה <the app's version>".
2. Tapping it opens a "מה חדש" dialog listing every changelog entry, newest first, each with its icon,
   version and description; the current version is marked "עכשיו".
3. "חזרה" (or Escape, or a tap outside) returns to the menu, like the menu's other dialogs.
4. A long list scrolls inside the dialog; the "חזרה" button stays on screen.

## Out of Scope
The old app's version screen (unchanged).

## Open Questions
None.
