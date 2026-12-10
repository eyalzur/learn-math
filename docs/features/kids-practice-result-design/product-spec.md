# Kids app: practice dock and end-of-lesson screen

## Summary
In the kids app (`/next/`), the practice screen keeps "הבא" in a dock stuck to the bottom, with the
professor's reaction, and the explanation scrolls above it. The end-of-lesson screen is redesigned in the
same visual language: a score ring, the outcome in words, the level bar, and the same bottom dock.

## Problem / Motivation
User, 2026-12-11, with screenshots: on the end screen "תשפר את המסך הזה, הוא לא טוב, הוא לא מספיק יפה";
on practice after a wrong answer "הכפתור הבא צריך להיות דבוק לי למטה תמיד, והגלילה בפנוכו"; and "צריך
להיות שפה אחידה". After the preview: "עליתי הרמה, נראה ממש טוב"; "8 תשובות נכונות בשיעור הבא ועולים צריך
להיות בשורה נפרדת"; "כל דבר צריך... גלואינג אחר"; the stay-at-level professor "קצת שמחה מדי".

## Acceptance Criteria
1. After a wrong answer, "הבא" (or "סיום") is in a dock fixed to the bottom of the screen, and only there.
2. The explanation scrolls above the dock; scrolled to the end, nothing is hidden under it.
3. After a right answer the dock shows the professor's reaction and no button; the next question comes by itself.
4. The end screen shows the score in a ring, "N/10 נכונות", the outcome headline, and the next step on a line of its own.
5. Each outcome looks different: up a level (pink glow, sparkles), 100 (gold), stayed (calm; professor gives a thumbs-up), down (soft lavender).
6. The end screen's "לשיעור הבא · רמה …" and "חזרה לנושאים" sit in the same bottom dock.
7. Gender-neutral wording (no gender is stored): "אלופים!".

## Out of Scope
The old app; the map screen.

## Open Questions
None.
