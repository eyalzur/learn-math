---
type: Feature
title: "ניקוד לטקסט הלימוד — אוטומטי בכיתות א׳–ב׳, הגדרה לכל תלמיד"
description: "שאלות, רמזים, הסברים וכיתובי אנימציה מוצגים עם ניקוד; ההגדרה אוטומטי/תמיד/אף פעם לכל תלמיד; הניקוד מחושב מראש עם Dicta."
tags: [feature, nikud, hebrew, settings, grade1, grade2, accessibility]
x-kb-aliases: ["nikud", "ניקוד", "withNikud", "NikudContext", "VITE_NIKUD_DEFAULT"]
status: stable
sources:
  - {resource: ../../src/data/nikud.ts}
  - {resource: ../../src/data/nikudFixes.ts}
  - {resource: ../../src/data/preferences.ts}
  - {resource: ../../scripts/nikud/build.tsx}
  - {resource: ../../playwright.config.ts}
generated: {by: "claude/opus-5.5", at: "2026-12-05T08:00:00Z"}
---
# מה
טקסט הלימוד מוצג עם ניקוד: שאלה, רמזים, משפט השיטה, כיתובי ציורים, שלבים, "כמו ב…", כיתוב האנימציה, שיחת האבחון. כפתורים ותפריטים — בלי. PR #148 (מוזג 2026-12-05). תיעוד: `docs/features/nikud/`.

# החלטות המשתמש (2026-12-04)
* "כל טקסט הלימוד" מנוקד; ממשק לא.
* הגדרה לכל תלמיד: "אוטומטי" (ברירת מחדל — עם ניקוד בכיתות א׳ ו-ב׳), "תמיד", "אף פעם". הכיתה היא הכיתה של המסך הפעיל (`gradeId`), לא של התלמיד.
* כתיב חסר מנוקד, כמו בספרי ילדים (אושר בדף התצוגה).

# איך זה בנוי
* `scripts/nikud/build.tsx` אוסף את טקסט הלימוד של א׳–ב׳ (שאלות כתובות + 400 לכל רמה מכל מחולל + הסבר + כיתובים), מקבץ לתבניות (מספרים → 7), מנקד ב-Dicta Nakdan בהקשר, וכותב `src/data/nikudData.ts`. Cache ב-`scripts/nikud/dicta-cache.json` (נשלח רק טקסט השאלות).
* `withNikud(text)` מחליף רק מילים עבריות: תיקון מ-`nikudFixes.ts` ← מילה מהתבנית ← מילון מילים ← בלי שינוי.
* `segmented()` → `<SegmentedText>` קורא `NikudContext`; App מספק אותו רק במסכי שיעור ותרגול.

# מלכודות
* **שינוי תוכן בכיתות א׳–ב׳ ⇒ להריץ `npx tsx scripts/nikud/build.tsx`.** אחרת `nikud.spec` נכשל ("every Hebrew word ... gets nikud").
* **בדיקות שמחפשות מילים עבריות על המסך:** שרת הבדיקות מגדיר `VITE_NIKUD_DEFAULT=never`; בדיקה שבודקת ניקוד מגדירה `learn-math:nikud-default-override` = `auto`. אל תסיר את זה — כ-40 בדיקות קיימות יישברו.
* Dicta מוחק תווי LRI/PDI — לכן נשמרות רק המילים שלו, לא הפיסוק.
* Dicta טועה בהקשר חשבוני (מֵחֲבֵרִים במקום מְחַבְּרִים, שְׁלֹמֹה במקום שְׁלֵמָה) — מוסיפים ל-`nikudFixes.ts`.
* ניקוד רק לתצוגה: הקראה ובדיקת תשובה קוראות את הטקסט הרגיל.
