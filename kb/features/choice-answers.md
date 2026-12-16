---
type: Feature
title: "כפתורי תשובה עם תוויות — 2 עד 4 אפשרויות"
description: "שאלה יכולה להציג 2–4 כפתורים עם תוויות (<, =, >, נכון/לא נכון, מילים) במקום מקלדת מספרים; התשובה היא אינדקס התווית הנכונה."
tags: [feature, choice, buttons, options, rtl]
x-kb-aliases: ["choice-answers", "options", "ChoiceButtons", "TwoChoiceButtons", "animValue", "כפתורי תשובה", "בחירה מאפשרויות"]
status: stable
sources:
  - {id: curriculum, title: "curriculum.ts", resource: ../../src/data/curriculum.ts, x-kb-hash: "b3aaf738"}
  - {id: anim, title: "explainAnimation.ts", resource: ../../src/data/explainAnimation.ts, x-kb-hash: "ddaa121f"}
  - {id: buttons, title: "ChoiceButtons.tsx", resource: ../../src/components/ChoiceButtons.tsx, x-kb-hash: "d233e3a0"}
  - {id: practice, title: "Practice.tsx", resource: ../../src/components/Practice.tsx, x-kb-hash: "940eee58"}
  - {id: content, title: "content.spec.ts", resource: ../../tests/e2e/content.spec.ts, x-kb-hash: "fdfb4d95"}
  - {id: spec, title: "product-spec", resource: ../../docs/features/choice-answers/product-spec.md, x-kb-hash: "880292b1"}
generated: {by: "claude-code/claude-sonnet-5-5", at: "2026-12-16T12:00:00Z"}
---
# מה
מכליל את [שתי תשובות — שני כפתורים](/features/two-choice-buttons.md): שאלה עם `options` מציגה כפתור לכל תווית במקום מקלדת מספרים. הסיבה: תוכנית הלימודים מלאה במשימות שאי אפשר לענות עליהן במספר.[^spec] תוכן חדש שמשתמש בזה — [curriculum-topics-2](/decisions/answer-buttons-before-topics.md).

# נתונים
* `Question.options?: readonly string[]` — 2–4 תוויות ("<", "=", ">" / "נכון", "לא נכון" / מילים). `answer` = **אינדקס** התווית הנכונה.[^curriculum]
* `Question.animValue?: number` — המספר שציור ההסבר מסתיים בו. `explainAnimation.ts` מאמת את הציור מול `animValue` בשאלות options; בלעדיו אין ציור.[^anim]

# תצוגה
* `src/components/ChoiceButtons.tsx` (קודם `TwoChoiceButtons`) מקבל פריטים `{label, value}`. שלושה — בשורה; ארבעה — 2×2 (`.choice-3`, `.choice-4`, `.choice-words` ב-`src/App.css`).[^buttons]
* כל תווית מבודדת; סימנים ב-`dir=ltr` כך ש-"<" לא מתהפך. `aria-label`: "קטן מ" / "שווה" / "גדול מ".

# ב-Practice
* אין אבחון טעות לשאלות options; ההקראה קוראת את האפשרויות, והסימנים במילים.
* `answerText` מחזיר את התווית; `withoutLeakingHints` מדלג על שאלות options.[^practice]

# כללי תוכן (בדיקות)
ב-`tests/e2e/content.spec.ts`: 2–4 אפשרויות שונות זו מזו; האינדקס בטווח; `animValue` חובה. בשאלות "<=>" שני צדי ה-"__" בטקסט מחושבים ב-`evalLine` והתשובה חייבת להתאים.[^content]

# מלכודת קשורה
קריאת צילומי RTL — ראו [כיווניות](/traps/rtl-math-direction.md).

[^spec]: docs/features/choice-answers/product-spec.md
[^curriculum]: src/data/curriculum.ts
[^anim]: src/data/explainAnimation.ts
[^buttons]: src/components/ChoiceButtons.tsx
[^practice]: src/components/Practice.tsx
[^content]: tests/e2e/content.spec.ts
