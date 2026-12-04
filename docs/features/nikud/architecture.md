# ניקוד לטקסט הלימוד — Architecture

## Overview
ניקוד מחושב מראש (build script + Dicta Nakdan) ונשמר כטבלה ב-`src/data/nikudData.ts`. בזמן ריצה
`withNikud(text)` מחליף רק מילים עבריות. React context מחליט אם הניקוד פעיל, והטקסט עובר דרכו
בנקודה המשותפת `segmented()`.

## Affected Files / Components
- `scripts/nikud/build.tsx` (חדש) — אוסף את טקסט הלימוד של כיתות א׳–ב׳ (שאלות כתובות + 400 שאלות
  לכל רמה מכל מחולל, ההסבר וכיתובי האנימציה), מקבץ לתבניות (מספרים → 7), מנקד ב-Dicta (cache
  ב-`scripts/nikud/dicta-cache.json`), כותב `src/data/nikudData.ts`.
- `src/data/nikudText.ts` (חדש) — `HEBREW_WORD`, `templateOf`, `stripNikud` — משותף לבנייה ולריצה.
- `src/data/nikud.ts` (חדש) — `withNikud(text)`.
- `src/data/nikudFixes.ts` (חדש) — מילים שהניקוד האוטומטי טועה בהן בהקשר של חשבון.
- `src/data/preferences.ts` — `nikudMode` לכל תלמיד (`auto` | `always` | `never`), `nikudOn(mode, gradeId)`.
- `src/components/nikudContext.ts` (חדש) — `NikudContext` (boolean).
- `src/components/SegmentedText.tsx` (חדש) + `segmented.tsx` — מחזיר `<SegmentedText>` שקורא את ה-context.
- `src/components/QuestionExplanation.tsx` — "כמו ב…" דרך הניקוד.
- `src/components/explain-anim/ExplainAnimation.tsx` — כיתוב האנימציה דרך הניקוד, שורה-שורה.
- `src/components/SettingsDialog.tsx`, `src/lib/settingsVisibility.ts`, `src/App.tsx` — ההגדרה, וה-Provider.

## Data / State Changes
- localStorage `learn-math:preferences`: `nikudMode: Record<studentId, "auto"|"always"|"never">`. חסר/לא תקין = `auto`.

## Technical Approach
- **בזמן בנייה:** כל טקסט ← תבנית. Dicta מנקד כל תבנית בהקשר המלא. נשמרות רק המילים המנוקדות
  של כל תבנית (לא סימני פיסוק/מספרים מ-Dicta — הוא מוחק LRI/PDI), ומילון מילה ← הניקוד הנפוץ שלה.
- **בזמן ריצה:** `withNikud`: לכל מילה עברית בסדר — תיקון מ-`nikudFixes`, אחרת המילה מהתבנית (אם
  הטקסט כולו תבנית מוכרת), אחרת מהמילון, אחרת ללא שינוי. מספרים/פיסוק/בידוד לא נוגעים.
- **איפה:** `segmented()` הוא המעבר המשותף של כל טקסט לימוד (שאלה, רמזים, שיטה, כיתובים, שלבים,
  שיחת אבחון). `withNikud` רץ על הטקסט כולו לפני הפיצול לקטעי `` ` ``, כדי שהתבנית תתאים.
- **הפעלה:** `App` מחשב `nikudOn(nikudMode(student), gradeId)` ועוטף את מסכי השיעור והתרגול ב-
  `NikudContext.Provider`. מחוץ להם (תפריטים) ברירת המחדל של ה-context היא `false`.
- **טקסט חדש בעתיד:** בדיקה (`tests/e2e/nikud.spec.ts`) נכשלת אם מילה בטקסט הלימוד של א׳–ב׳ לא
  מקבלת ניקוד; התיקון: `npx tsx scripts/nikud/build.tsx`.

## Edge Cases
- Dicta כותב בכתיב חסר — מספר המילים זהה, ולכן ההחלפה לפי מיקום בטוחה (הבנייה נכשלת אם לא).
- טקסט שכבר מנוקד — לא נוגעים בו.
- כיתוב אנימציה הוא "משפט\nתרגיל" — מנקדים כל שורה בנפרד (כמו בבנייה).
- ההקראה והבדיקה של התשובה קוראות את `question` עצמו, שלא משתנה.

## Risks / Tradeoffs
- `nikudData.ts` כ-390KB לפני דחיסה (כ-70KB בדחיסה) בבאנדל הראשי. מקובל כרגע; אפשר לטעון בעצלתיים בהמשך.
- איכות: Dicta טועה לפעמים בהקשר — רשימת תיקונים גלויה, ומשתמש יכול לדווח.
- בכיתות ו׳–ח׳ "תמיד" מנקד רק מילים שמופיעות במילון של א׳–ב׳.

## Open Questions
None.

## Implementation Notes
- Built as planned. `segmented()` now returns `<SegmentedText>` (its own file, for fast refresh),
  which reads `NikudContext`; "כמו ב…" and the animation caption (line by line) go through it too.
- The nikud choice reuses the pace choice's look but has its own class (`nikud-option`) — the pace
  tests select `.pace-option[aria-pressed]` and must not see two.
- **Test default:** the Playwright dev server sets `VITE_NIKUD_DEFAULT=never`, so the ~40 existing
  specs that look for Hebrew words on screen ("בא אחרי 12") keep testing what they test.
  `nikud.spec.ts` seeds the real default ("auto") through `learn-math:nikud-default-override` —
  the same pattern as the weekly lesson cap. Production has neither, so the default is "auto".
- Version 1.73.0 → 1.74.0, changelog "✏️".
