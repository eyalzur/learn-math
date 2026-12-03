---
type: Trap
title: "כיווניות (RTL) בחשבון — הבאג החוזר"
description: "עמוד עברי הוא RTL אבל חשבון חייב להיקרא שמאל-ימין; נשבר שלוש פעמים. טקסט וביטוי תמיד אלמנטים נפרדים."
tags: [trap, rtl, bidi, math]
aliases: ["SVG text", "letter-spacing", "WebKit", "Safari", "RTL", "bidi", "כיווניות", "הפוך", "unicode-bidi", "promptSegments"]
sources:
  - {resource: ../../src/index.css, hash: "dcc8012a"}
  - {resource: ../../previews/numbers-anim/style.css, hash: "e3f4bf36"}
status: stable
generated: {by: "claude/sonnet-5-5", at: "2026-12-04T00:00:00Z"}
---
# הכלל
טקסט עברי וביטוי חשבוני הם **תמיד שני אלמנטים נפרדים**. לא סומכים על אלגוריתם ה-bidi של הדפדפן על מחרוזת מעורבת. יש בדיקות שתופסות רגרסיה — לא לעקוף אותן.

# שלוש הפעמים שזה נשבר
1. `2 + 3 =` הוצג הפוך ← `.problem-box` קיבל `direction: ltr`.
2. `3(x + 2)` בתוך משפט עברי הוצג `3)2 + x(` ← `direction` לא מספיק; נדרש `unicode-bidi: isolate`. ביטויים בתוך משפט מסומנים בגרשיים אחוריים בנתונים ומפוצלים ב-`promptSegments`.
3. `20 ÷ 2 = 10` נכתב בשדה הטקסט והוצג `10 = 2 ÷ 20` ← `normalizeStep` מעביר חשבון אוטומטית לשדה החשבוני.

# עברית בתוך SVG `<text>` מתהפכת ב-WebKit
* WebKit (Safari וכל דפדפן ב-iOS) מציג עברית ב-SVG `<text>` **בסדר אותיות הפוך** כש-`letter-spacing` שונה מאפס. `:root` ב-`src/index.css` מגדיר `letter-spacing: 0.18px` וכל `<text>` יורש אותו.
* `direction`, `unicode-bidi`, `text-anchor` והגופן **לא עוזרים**. רק `letter-spacing: 0` על הטקסט.
* Chromium לא מושפע, ולכן צילומי מסך בדסקטופ מפספסים. בודקים ב-Playwright `webkit` (מותקן) או בטלפון.
* היום אף רכיב ב-`src/components` לא מצייר עברית ב-`<text>` (רק ספרות/לטינית) — האפליקציה החיה לא מושפעת. כל SVG עתידי עם תוויות עבריות חייב לאפס, למשל `svg text { letter-spacing: 0 }`. תוקן בתצוגת אנימציות ההסבר: `.na-svg text` ב-`previews/numbers-anim/style.css`.

ראו גם: [אותיות סופיות](/traps/hebrew-final-letters.md).
