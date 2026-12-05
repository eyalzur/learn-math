# תפריט פרופיל במפה — רק המפה והאווטר

## Summary
In the new kids' app (`/next/`) the home screen shows only the map of lessons and the child's avatar in
the top-right corner. Tapping the avatar opens a menu with three options — update profile, choose a
grade, settings — each opening its own dialog. Choosing a grade shows every grade in its own style.

## Problem / Motivation
The top bar crowds the map: a greeting, eight round grade buttons that no longer fit a phone row (they
scroll sideways since docs/features/all-grades-topics), and a gear. The map is the product; the bar is
furniture. There is also no way today for a child to change their name or avatar after creating the
profile, and the grade buttons show a bare letter — nothing of the world each grade lives in.

The user, 2026-12-05 (verbatim): "a user should see only the map and their profile avatar on the top
right, clicking it opens a dialog with options: update profile, choose class and settings. each opens
specific dialog, choosing class should by using the class's themes."

User decision, 2026-12-05: the four grades without a style get one — **ג׳ treehouse, ד׳ wooden,
ה׳ library, ז׳ observatory** — with three building levels each, like the existing styles (א׳ Israeli,
ב׳ Greek academy, ו׳ Bauhaus, ח׳ classic academy).

## User Stories
- As a child, I want the home screen to be just my map, so I can see my lessons and nothing else.
- As a child, I want to tap my own avatar to find everything about me and the app, so there is one
  obvious place to look.
- As a child, I want to change my name or my avatar, so the app shows me as I want.
- As a child, I want to pick a grade by seeing what its world looks like, so the choice feels like going
  somewhere.
- As a child, I want my settings (read aloud, pace) in the same place.

## Acceptance Criteria
**Home**
1. The home screen of `/next/` shows the map and, in the top-right corner, one button with the child's
   avatar. No greeting line, no grade buttons and no gear are on the home screen.
   The map also shows which grade it is: the grade's name and style name in a sign in the grade's
   colours, opposite the avatar (user, 2026-12-05: "the chosen class should appear on the class map").
   The sign is not a button.
2. The professor's bubble and every map behaviour from docs/features/school-world still work (opens at the
   bottom, building grows after a level-up, entering a lesson, resuming a lesson left half-way).
3. The avatar button stays in the top-right corner while the map scrolls, is at least 44px to tap, and
   is named for screen readers (e.g. "הפרופיל שלי").

**Menu**
4. Tapping the avatar opens a menu dialog with exactly three options, in this order: update profile,
   choose a grade, settings. It closes with a close button, a tap outside, or Escape, returning to the
   map unchanged.
5. Each option opens its own dialog. Closing or cancelling any dialog returns to the one before it (a
   dialog → the menu, the menu → the map). User, 2026-12-05: "canceling or closing returns to the
   previous one". Picking a grade goes straight to the map.

**Update profile**
6. The profile dialog shows the current name and avatar; the child can change the name and/or pick
   another avatar from the same avatar set used when the profile was created, and save.
7. After saving, the avatar button shows the new avatar, and the new name and avatar are still there
   after reloading the app and on the parents' app.
8. An empty name (or only spaces) cannot be saved; the existing name-length limit from profile creation
   applies.

**Choose a grade**
9. The grade dialog shows all eight grades, א׳–ח׳. Each grade is shown in its own style: its school
   building and its colours. The grade currently on the map is marked.
10. Picking a grade closes the dialogs and the map shows that grade's lessons in that grade's style;
    reopening the app returns to it (as today, docs/features/cloud-levels-and-grades).
11. Grades ג׳, ד׳, ה׳ and ז׳ have their own style on the map and in the grade dialog: treehouse, wooden,
    library and observatory respectively, each with three building levels that grow with the level
    like the existing styles.

**Settings**
12. The settings dialog holds the existing settings (read aloud, pace) and behaves as the settings do today.

**Not linked to a parent yet**
13. A child not linked to parents still sees the locked map and the code panel, and can open the menu:
    update profile and choose a grade work; topics stay locked.

**Phone**
14. At 390×664 nothing on the home screen is cut off or overlapping, and each dialog fits the screen
    (scrolling inside the dialog when it is taller). Works in Safari/WebKit.

## Out of Scope
- The old app (root address) — unchanged; it is to be removed (BACKLOG).
- Switching to another child's profile or signing out.
- History / scores inside the menu (they stay inside each lesson's school, docs/features/school-world).
- New settings.

## Open Questions
- **Product (non-blocking):** with the greeting gone, the child's name is not on the home screen.
  Recommendation: show it only in the menu dialog's header ("שלום, נועם"), not on the map.
- **Product (non-blocking):** today the gear appears only when there is something to set (read-aloud needs
  speech support in the browser). Recommendation: the settings option follows the same rule — hidden
  when there is nothing to set — so the menu then shows two options.
