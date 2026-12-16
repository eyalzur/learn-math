---
type: Trap
title: "כיווניות (RTL) בחשבון — הבאג החוזר"
description: "עמוד עברי הוא RTL אבל חשבון חייב להיקרא שמאל-ימין; נשבר שלוש פעמים. טקסט וביטוי תמיד אלמנטים נפרדים."
tags: [trap, rtl, bidi, math]
x-kb-aliases: ["SVG text", "letter-spacing", "WebKit", "Safari", "RTL", "bidi", "כיווניות", "הפוך", "unicode-bidi", "promptSegments", "צילום מסך", "screenshot"]
sources:
  - {resource: ../../src/index.css, x-kb-hash: "dcc8012a"}
  - {resource: ../../previews/numbers-anim/style.css, x-kb-hash: "6fc0b595"}
  - {resource: ../../src/components/explain-anim/explainAnim.css, x-kb-hash: "8b9e0442"}
status: stable
generated: {by: "claude-code/claude-sonnet-5-5", at: "2026-12-16T12:00:00Z"}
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
* כל SVG עם תוויות עבריות חייב לאפס, למשל `svg text { letter-spacing: 0 }`. באנימציות ההסבר זה `.na-svg text` ב-`src/components/explain-anim/explainAnim.css` (גם בתצוגה `previews/numbers-anim`).

# קריאת צילומי מסך של RTL — קל לטעות
* בצילום מלא סימנים ("<", ">") וקטעי LTR נראים הפוכים בקלות, גם כשהם נכונים (ולהפך).
* לא סומכים על העין. מודדים מיקום כל תו (\`Range.getBoundingClientRect\` לכל תו) או מצלמים את האלמנט לבדו.

ראו גם: [אותיות סופיות](/traps/hebrew-final-letters.md).
