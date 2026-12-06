# The professor reacts in practice and on a level-up

## Summary
In the kids' app the professor reacts to every answer: happy when it's right, sad (and kind) when
it's wrong, each in 2–3+ different ways with a short line in a bubble. When a lesson raises a
level, back on the map he celebrates and says "עלית רמה!".

## Problem / Motivation
User, 2026-12-06: "שמצליחים אז הוא שמח, צריך כמובן 2-3 אנימציות לשמח, כשהם נכשלים הוא עצוב, וגם 2-3
אנימציות, ... שעולים רמה אז הוא עושה גם משהו ... וצריך להיות כתוב, אוי עלית רמה". The professor is
the app's character (docs/features/app-name-splash) but practice has no character at all.

## User Stories
- As a child, when I answer right, the professor cheers for me — not the same way every time.
- As a child, when I answer wrong, the professor is a bit sad but kind, and the practice goes on.
- As a child, when I level up, the professor celebrates on the map and it says I leveled up.

## Acceptance Criteria
1. After a right answer (kids' app, `/next/`), a small professor appears next to the "נכון מאוד!"
   message in a happy pose with a short bubble line; over a lesson at least 3 different happy
   poses and at least 3 different lines appear.
2. After a wrong answer, next to the "לא נכון" message, the professor appears in a sad/kind pose
   with a short line; at least 3 different poses and lines over a lesson.
3. Lines are at most 3 words, readable by a first-grader; the wrong lines are kind (no blame).
4. The professor never covers the question, the keypad, the answer, the hints or the explanation,
   and adds no extra tap: practice flows exactly as before.
5. After a lesson that raised a level, on the map the professor celebrates (a jump) and his bubble
   starts with "עלית רמה!" and names the lesson and the new level.
6. Reduced motion: the professor shows a still pose, no movement.
7. At 390×664 nothing is cut off or overlapping, in Chromium and WebKit.
8. The old app (`/learn-math/`) is unchanged.

User decisions, 2026-12-06: small next to the answer (not a big pop-up); short varied lines in a
bubble; the level-up moment is on the map.

## Out of Scope
- A full multi-frame sprite sheet (later, per the user).
- Sounds.

## Open Questions
None.
