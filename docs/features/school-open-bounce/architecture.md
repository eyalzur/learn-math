# פתיחת בית ספר במפה: החלקה למרכז עם קפיץ — Architecture

## Overview
ב-`SchoolInside` (`src/cloud/SchoolWorld.tsx`), הגלילה הישנה (sine) הוחלפה בקפיץ מרוסן שמחושב בכל פריים, והופעת החלון הרכה הוחלפה בקפיץ שנדגם ל-keyframes של WAAPI.

## Affected Files / Components
- `src/cloud/SchoolWorld.tsx`:
  - `spring()`, `settle()`, `springTo()`, `springFrames()`.
  - `SCROLL_SPRING` ו-`SHEET_SPRING`.
  - `scrollPage()` הוסרה. ה-useLayoutEffect של הפתיחה עבר לשימוש בהן.
- `previews/school-open-bounce/`: תצוגה מקדימה, אף פעם לא נבנית לאתר.
- `tests/cloud/school-open-bounce.spec.ts`: בדיקות חדשות.
- גרסה ו-`src/data/changelog.ts`.

## Data / State Changes
אין.

## Technical Approach
- **קפיץ:** `1 − e^(−ζωt)(cos ω_d t + (ζω/ω_d) sin ω_d t)`.
- **זמן ההתייצבות:** `ln(150)/(ζω)`, עד 1.1 שניות. בזמן הזה נשאר פחות מ-1% מהמרחק, ובסוף קופצים ל-1.
- **בקצה המפה:** `window.scrollTo` מוגבל ל-0..max. מה שנשאר מוזז על `.world-map` דרך `style.translate`. זו תכונה נפרדת מ-`transform`, ולכן ה-`transition: transform` של הזום לא מתערב.
- **החלון:** 41 פריימים שנדגמו מהקפיץ, עם `easing: linear`, דרך `run()` הקיים.

## Edge Cases
- **בית ספר ליד הקצוות:** נבדק (M3).
- **סגירה בזמן הגלילה:** חסומה, כמו קודם, לפי `phase === "scroll"`.
- **הפחתת תנועה:** לא נכנסים לאנימציה בכלל.

## Risks / Tradeoffs
- הפתיחה ארוכה יותר, בערך 1.75 שניות לעומת בערך 1.1. זו בחירת המשתמש.
- החלון התחתון מכסה בחלקו את בית הספר שבמרכז. זו בקשת המשתמש ("שיהיה במרכז ואז שיפתח"), והיא צוינה לו בבקשת הריוויו.

## Open Questions
None.

## Implementation Notes
נבנה כמתוכנן. שלוש העוצמות היו פרמטר `openStyle` רק בתצוגה המקדימה. אחרי הבחירה נשארה רק אפשרות 3, והפרמטר הוסר.
