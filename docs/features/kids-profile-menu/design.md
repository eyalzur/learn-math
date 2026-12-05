# תפריט פרופיל במפה — Design

## Overview
The home screen of `/next/` loses its top bar. What is left is the map and one round avatar button
floating in the top-right corner. The avatar opens a small menu (the child's name and three big rows);
each row opens its own dialog in the same dialog shell the settings already use. The grade dialog is a
grid of eight postcards — each grade's own building on its own colour — so choosing a grade looks like
choosing a place.

## Screens / States
**Home (map)**
- Full-height map as today (path, schools, professor bubble at the bottom, lock panel when not linked).
- Avatar button: 56px circle, white plate, the child's avatar emoji, a soft shadow and a thin ring in the
  current grade's accent colour; pinned to the top-right (inline-start in RTL) 10px from the edges, stays
  while the map scrolls. Nothing else on top of the map.

**Menu dialog** (centred card, dimmed backdrop)
```
            [ 🐶 ]  (large avatar)
          שלום, נועם
 ┌───────────────────────────────┐
 │ 🙂  עדכון פרופיל            ← │
 │ 🏫  בחירת כיתה    כיתה ב׳   ← │
 │ ⚙️  הגדרות                  ← │
 └───────────────────────────────┘
            [ סגירה ]
```
- Rows ≥ 56px tall, whole row tappable. The grade row shows the current grade on its left end.
- **הגדרות** row is absent when there is nothing to set (same rule as today's gear).

**Profile dialog**
- Title "הפרופיל שלי". Field "שם" (prefilled, max 20 characters). The 12-avatar grid (the same picker as
  everywhere), current avatar selected. Buttons: "שמירה" (primary) and "ביטול".
- States: unchanged or empty name → "שמירה" disabled; saving → button reads "שומר…" and is disabled;
  failed → line under the buttons "לא נשמר — אין חיבור. נסו שוב." and the dialog stays open; saved → the
  dialog closes and the avatar button shows the new avatar.

**Grade dialog**
- Title "לאיזו כיתה הולכים?". Two-column grid of 8 cards, א׳ to ח׳ in reading order (right to left).
- Each card: the grade's colour as background, its largest building on top, under it the letter big
  ("ב׳") and the style's name small ("אקדמיה יוונית"). Card ≥ 140px tall.
- The current grade: a 3px border in its accent and a small badge "כאן עכשיו".
- The dialog scrolls inside itself when taller than the screen; its title stays visible.

**Grade styles** (buildings grow in three levels on the map, as today)

| Grade | Style | Name shown | Accent | Card colour |
|---|---|---|---|---|
| א׳ | Israeli | ישראלי | #8a5a1c | #f6ead3 |
| ב׳ | Greek academy | אקדמיה יוונית | #a84a2a | #fbe9df |
| ג׳ | Treehouse | בית עץ | #2f6b2a | #e4f2dc |
| ד׳ | Wooden | בקתת עץ | #7a4a1e | #f3e6d5 |
| ה׳ | Library | ספרייה | #9a2f28 | #f7e4df |
| ו׳ | Bauhaus | העיר הלבנה | #2a55a3 | #e6eefa |
| ז׳ | Observatory | מצפה כוכבים | #283a78 | #e3e8f6 |
| ח׳ | Classic academy | קלאסי | #46632f | #e9f0e0 |

All accents give ≥ 4.5:1 with white text and with the dark ink on the card colour.

### Grade sign on the map
User, 2026-12-05: "the chosen class should appear on the class map". A sign pinned to the top-left
corner (opposite the avatar), in the grade's card colour with a 3px border in its accent: the grade
("כיתה ז׳", bold, accent colour) and under it the style name ("מצפה כוכבים"). It stays put while the
map scrolls. It is not a button: panels open only from the avatar.

## Copy
- Avatar button (accessible name): "הפרופיל שלי"
- Menu: "שלום, {שם}" · "עדכון פרופיל" · "בחירת כיתה" · "הגדרות" · "סגירה"
- Profile: "הפרופיל שלי" · "שם" · "שמירה" · "שומר…" · "ביטול" · "לא נשמר — אין חיבור. נסו שוב."
- Grade: "לאיזו כיתה הולכים?" · "כיתה א׳"…"כיתה ח׳" · style names above · "כאן עכשיו" · "חזרה"
- Settings: unchanged ("הגדרות" and its contents).

## Interaction Flow
1. Tap the avatar → the menu **grows out of the avatar** (scale from the avatar's centre, 320ms, slight
   overshoot) over a dim that fades in; the avatar dips (scale 0.88) while panels are open.
   Animations (user, 2026-12-05: "better animation to open, close and navigate panels"):
   - **open:** grows out of the avatar; **close** (to the map): shrinks back into it, 200ms, dim fades out;
   - **forward** (menu → a panel): the new panel slides in from the left (RTL reading direction), the
     menu slides out to the right, 260/220ms; **back** (panel → menu): the reverse;
   - the dim stays still while panels change; reduced motion: a short fade only.
2. Tap a row → the menu is replaced by that dialog (one dialog at a time).
3. **Back one step** (user, 2026-12-05: "when navigating in the panels, canceling or closing returns to
   the previous one"): closing or cancelling a dialog — its button, a tap on the backdrop, or Escape —
   returns to the menu; closing the menu returns to the map. Panels open only from the avatar.
4. Grade card tap → dialogs close, the map switches to that grade (opens at the bottom, as today), and the
   avatar ring takes the new grade's accent.
5. Profile save → saving state → back to the menu, which already shows the new name and avatar (and so
   does the avatar button).

## Accessibility / RTL notes
- Each dialog is `role="dialog"` with `aria-modal` and a labelled title; focus moves into it on open and
  back to the avatar button on close; Escape closes.
- Grade cards are buttons named "כיתה ב׳ — אקדמיה יוונית", with `aria-current` on the current one.
- The avatar button is placed with logical properties (inset-inline-start) — top-right in RTL.
- No numbers or LTR content in these screens; the grade letters are Hebrew with geresh.
- Targets ≥ 44px; text ≥ 4.5:1 (checked for the accents above); the building images are decorative
  (empty alt) since the card's name says it.
- Buildings are drawings with no Hebrew in SVG text, so the WebKit letter-spacing trap does not apply.

## Acceptance Criteria Check
1. Map + avatar only: yes — header removed; only the avatar button floats.
2. School-world behaviours kept: yes — the map, professor and lessons are untouched.
3. Avatar pinned, ≥ 44px, named: yes — 56px, fixed, "הפרופיל שלי".
4. Menu, three options in order, closes 3 ways: yes.
5. Each option its own dialog, closable: yes.
6. Profile shows and edits name + avatar: yes.
7. Saved after reload and on the parents' app: yes in design; needs the new server ability (tech-lead).
8. Empty name blocked, length limit: yes — disabled save, 20 characters.
9. All eight grades in their style, current marked: yes.
10. Picking switches the map and is remembered: yes (existing remembered grade).
11. ג׳ ד׳ ה׳ ז׳ have their own three-level styles: yes — cut from the approved concept sheets.
12. Settings unchanged: yes — the existing dialog.
13. Not linked: yes — avatar and menu present over the locked map; lock panel unchanged.
14. 390×664, WebKit: yes in design; verified on the preview.

## Open Questions
None. (Adopted the spec's recommendations: name only in the menu header; settings row hidden when there
is nothing to set.)
