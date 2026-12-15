---
type: Feature
title: "אנימציות מדרגות ופאי — כדור על מדרגות ופאי שנחתך ומתחבר"
description: "בהסבר חיבור/חיסור/סדרות כדור מטפס על מדרגות במקום ציר מספרים; בשברים עם אותו מכנה ובשברים שווים פאי נחתך ומתחבר במקום פסים."
tags: [feature, animation, explanation, stairs, pie, fractions, sequences]
x-kb-aliases: ["stairs-pie-animations", "כדור על מדרגות", "פאי שנחתך", "stairsAddScene", "pieAddScene", "pieEquivScene"]
status: stable
sources:
  - {resource: ../../src/components/explain-anim/stairsScenes.tsx, x-kb-hash: "37047e68"}
  - {resource: ../../src/components/explain-anim/more/pieScenes.tsx, x-kb-hash: "4bcfd31b"}
  - {resource: ../../tests/e2e/stairs-pie-animations.spec.ts, x-kb-hash: "f8b51102"}
generated: {by: "claude-code/claude-sonnet-5-5", at: "2026-12-15T12:00:00Z"}
---
# מה
החלטות המשתמש (2026-12-13): מדרגות ל"גם וגם" — סדרות/ספירה בקפיצות וגם חיבור/חיסור קטנים; פאי: "פאי חדש, נחתך ומתחבר" לשברים עם אותו מכנה. אושר למיזוג 2026-12-15 ("תמזג את שניהם"). תיעוד: `docs/features/stairs-pie-animations/`.

# מדרגות
* `sceneFor` (`src/components/explain-anim/scenes.tsx`) מחזיר `stairsAddScene` / `stairsSubScene` / `stairsSequenceScene` (`stairsScenes.tsx`) לסוגי ההסבר `add`, `sub`, `sequence` — **במקום ציר המספרים**. `addScene`/`subScene` הישנות עדיין מיוצאות אך לא בשימוש.
* כל מדרגה = מספר; חיבור מטפס, חיסור יורד. חיבור סופר מהמספר הגדול.
* **חציית עשר:** חיבור עם a<10 וסכום>10 קופץ קודם ל-10 ואז את השאר; חיסור עם a>10 ותוצאה<10 יורד קודם ל-10.
* **סדרה:** המדרגה החסרה מציגה "?" עד שהכדור נוחת עליה.
* מרכז הכדור `cy` מוגבל ל-≥12, גם בנפילה הפותחת (QA מצא כדור מחוץ למסגרת בחיסור).

# פאי
* `pieScenes.tsx`: `pieAddScene` ל-`fracAdd` כששני השברים באותו מכנה; `pieEquivScene` ל-`fracEquiv`. עד 3 פאים, `PIE_MAX=36` פרוסות; מעבר לכך מחזירות `null` וה-`??` ב-`more/index.tsx` נופל לפסים הישנים (`fracAddScene`/`fracEquivScene`).
* כיתוב סופי: "N חלקים מתוך D".

# בדיקות
`tests/e2e/stairs-pie-animations.spec.ts` — רינדור טהור דרך `react-dom/server`. מלכודת: [Playwright ו-JSX](/traps/playwright-jsx-in-specs.md).

# קשור
[כיתה א׳](/features/grade1-explain-animations.md) · [כיתה ב׳](/features/grade2-explain-animations.md) · [נושאים חדשים כיתה ב׳](/features/grade2-new-topics.md)
