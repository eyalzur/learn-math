# פתיחת בית ספר במפה: החלפה רכה — Architecture
- **`src/cloud/SchoolWorld.tsx`:**
  - `SchoolInside` עובר בין המצבים `scroll` → `in` → `open` → `out`.
  - `scrollPage` עבר לעקומת sine, וקיבל משך חדש ועצירה של 60ms.
  - הפתיחה והסגירה מנוגנות ב-WAAPI, דרך `run()` עם `fill: both`.
  - הוסרו `fly`, ה-ghost, `SPRING`, `onLift` ו-`lifted`. הבניין לא עוזב את המפה.
- **`src/cloud/world.css`:**
  - נוסף `.world-sheet-dim`, שכבת עמעום נפרדת.
  - הוסרו ה-keyframes של wipe ו-dim, ו-`.world-ghost` ו-`.world-school-lifted`.
- **`previews/school-open-motion/`:** תצוגה מקדימה של המפה האמיתית. בגרסה שעליה בחר המשתמש היו בה חמש האפשרויות. ההיסטוריה נמצאת ב-commit `c0eac50`.
- **Risks:** אנימציה שבוטלה, למשל כשהרכיב יורד מהמסך, מסתיימת ב-`finished` שנדחה. `run` בולע את הדחייה.

## Implementation Notes
חמש האפשרויות נבנו כ-prop זמני, `openMotion`. אחרי הבחירה נשארה רק "החלפה רכה", והקוד של השאר נמחק.
