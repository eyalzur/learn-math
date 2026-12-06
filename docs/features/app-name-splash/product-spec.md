# חשבונדו — the app's name and a splash screen

## Summary
The kids' app is called **חשבונדו**. Opening it shows a short splash (about 1.2 seconds) with the
name and the professor, and the home-screen shortcut is named after it. The parents' shortcut is
"חשבונדו — הורים".

## Problem / Motivation
User, 2026-12-05: "we are calling the app "חשבונדו" - should have a splash screen for about 1 second
(maybe 1.5), and the homescreen shortcut should named as that." Today the shortcut says "משחקים
במספרים" and the tab says "לומדים חשבון"; the app has no name of its own and opens straight into
the screen.

## User Stories
- As a child, when I tap the app on my phone I see "חשבונדו" and the professor waving, then my map.
- As a child, the app on my home screen is called "חשבונדו".
- As a parent, the parents' app on my home screen is called "חשבונדו — הורים".

## Acceptance Criteria
1. Opening the kids' app (`/next/`) shows a splash screen: the name "חשבונדו" in large letters and
   the professor waving, on the map's sky-and-grass background.
2. The splash lasts about 1.2 seconds (between 1 and 1.5), then the app appears; it shows once per
   app opening, not on every screen change.
3. Under reduced motion the splash still shows the name, without movement.
4. The kids' app's home-screen shortcut name is "חשבונדו" (Android manifest and iPhone), and the
   tab/app title is "חשבונדו".
5. The parents' app's shortcut name is "חשבונדו — הורים", and its title too.
6. Nothing else changes: after the splash the child lands where they would have before.
7. At 390×664 the splash fits the screen with nothing cut off, in Chromium and WebKit.

User decisions, 2026-12-05: a separate feature after kids-profile-menu; parents' shortcut
"חשבונדו — הורים"; splash content "the name + the professor".

## Out of Scope
- A new app icon (the icons stay as they are).
- Native iOS launch images (`apple-touch-startup-image`): the in-app splash covers the opening.
- The old app at `/learn-math/` (being removed — BACKLOG); it shares `index.html`, so its tab title
  also becomes "חשבונדו", and its manifest name is changed too so the two kids' shortcuts agree.

## Open Questions
None.
