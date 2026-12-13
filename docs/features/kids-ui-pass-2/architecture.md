# סבב UI על אפליקציית הילדים (סבב 2) — Architecture

## Overview
רוב השינוי ב-CSS. חוץ ממנו:
- רכיב משותף אחד לכפתורי הניווט.
- prop חדש `art` לכרטיס הסיום.
- prop חדש `progress` לתבנית מסך השאלה.

## Affected Files / Components
- `src/cloud/NavButtons.tsx` (חדש): `CloseButton` ו-`BackButton`.
- `src/cloud/KidMenu.tsx`:
  - `Shell` מקבל `nav: "close" | "back"` במקום `closeLabel` ו-`hideClose`.
  - `gradeFrom` אומר מאיפה נפתחה בחירת הכיתה.
  - `stepBack` משמש את Escape, הרקע והכפתור.
- `src/cloud/LevelResult.tsx`, `src/cloud/ChildApp.tsx`: `art` לפי `screen.gradeId`.
- `src/cloud/worldArt.ts`: `artOf` עבר לכאן מ-`SchoolWorld.tsx`.
- `src/components/QuestionScreenTemplate.tsx`: ✕ בכותרת, ו-prop `progress`.
- `src/components/Practice.tsx`: מעביר את `progress`, ותוויות ההקראה.
- `src/components/SettingsDialog.tsx`: `BackButton` במקום "סגירה". הדיאלוג משמש רק את KidMenu.
- `src/components/CreateStudentDialog.tsx`: ✕ והנוסח.
- `src/components/explain-anim/ExplainAnimation.tsx`, `QuestionExplanation.tsx`: נוסח.
- `src/cloud/kid-fonts.css` (חדש): נטען אחרון ב-`src/main.tsx`.
- CSS:
  - `src/App.css`: כפתור בסיס `--accent-strong`, ה-disabled, וה-`:not(.kid-close…)` בסלקטורים הגלובליים.
  - `src/cloud/kid-screens.css`, `src/cloud/world.css`, `explainAnim.css`.
- `vite.demo.config.ts`: התמונות מוטמעות בדמו.
- בדיקות:
  - `tests/cloud/helpers.ts`: תווית השם.
  - `tests/cloud/kids-profile-menu.spec.ts`: "חזרה" במקום "ביטול".

## Data / State Changes
- `Screen.result` מקבל `gradeId`.

## Technical Approach
- **גופנים:** `kid-fonts.css` נטען אחרי כל ה-CSS של המסכים, לפי סדר ה-import ב-`main.tsx`. הוא קובע `font-family` ל-`:root`. לבחירת המספרים הוא משתמש ב-`html :is(...)`, כדי שהספציפיות תגבר על קבצי המסכים.
- **כפתורי הניווט:** הם מוחרגים מה-ledge ומהנשימה הגלובליים, בעזרת `:not()` בסלקטורים של App.css.

## Edge Cases
- **אפליקציית ההורים:** לא טוענת את App.css ואת kid-fonts.css, ולכן לא מושפעת.
- **שיעור של שאלה אחת:** אין פס התקדמות (`total > 1`).

## Risks / Tradeoffs
- **הדגשה מסונתזת של Varela:** בחרתי בה במקום לשכתב כ-100 כללי `font-weight`. נראתה טוב בצילומים. אם תיראה רע במכשיר אמיתי, צריך לשכתב.
- **ספרות בתוך משפט** (למשל "שאלה 3 מתוך 10") נשארות ב-Varela. פתרון בעזרת גופן ספרות מקומי דורש להוריד קובץ גופן, ולכן נדחה.

## Open Questions
None.

## Implementation Notes
נבנה כמתוכנן, לפי סקירת `ux-ui-reviewer` מ-2026-12-13. מה שהוחלט אחרת:
- **סגירה בתפריט:** המשתמש בחר להשאיר "סגירה חוזרת צעד". לכן בחלון שבתוך התפריט יש רק "→ חזרה", בלי ✕.
- **הלוגו:** נשאר בגופן שלו.
- **ציון 0 והודעת הנעילה:** לא שונו.
