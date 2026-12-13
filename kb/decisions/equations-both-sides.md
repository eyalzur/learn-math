---
type: Decision
title: "משוואות: פעולה אחת בכל שורה, על שני הצדדים"
description: "הסבר משוואה כותב כל פעולה על שני הצדדים ואז מחשב כל צד; אף פעם לא \"מעבירים לצד השני ומשנים סימן\"."
tags: [decision, explanations, equations, grade7]
x-kb-aliases: ["equations both sides", "משוואות בשני הצדדים", "העברת אגפים", "מעבירים לצד השני", "equationSteps", "eqBothSides"]
sources:
  - {id: steps, title: "equationSteps.ts", resource: ../../src/data/equationSteps.ts, x-kb-hash: "3c37768b"}
  - {id: explain, title: "explain.ts", resource: ../../src/data/explain.ts, x-kb-hash: "88ab4f8c"}
  - {id: legacy, title: "legacyAnim.ts", resource: ../../src/data/legacyAnim.ts, x-kb-hash: "8d992163"}
  - {id: g7, title: "grade7.ts", resource: ../../src/data/more/grade7.ts, x-kb-hash: "5f269cd1"}
  - {id: spec, title: "equations-both-sides.spec.ts", resource: ../../tests/e2e/equations-both-sides.spec.ts, x-kb-hash: "76fa3c6d"}
generated: {by: "claude-code/claude-sonnet-5-5", at: "2026-12-11T12:00:00Z"}
---
המשתמש הכריע (2026-12-11): הסבר של משוואה לא "מעביר איברים". כל מעבר הוא פעולה אחת, כתובה קודם על שני הצדדים ואז מחושבת בכל צד. עוד: [הסברים מלמדים](/features/teaching-explanations.md).

* **צורה:** `x − 6 + 6 = 10 + 6` ואז `x = 16`; `2x ÷ 2 = 8 ÷ 2` ואז `x = 4`.
* **ציטוטים:** "אנחנו לא מעבירים את ה-14 צד. אנחנו מורידים 14 בשני הצדדים"; "כל מעבר הוא פתרון של פעולה אחת".
* **מינוח (כיתה ח׳):** "אגף" ו"צדדים" נשארים שניהם, לסירוגין, כדי שהילדים ילמדו את שני המונחים (המשתמש, 2026-12-13: "אפשר לכתוב צדדים ואגף לסירוגין כדי ללמוד טרמינולוגיה"). לא מאחדים למונח אחד.
* **קוד:** `solveEquation`, `equationOfPrompt`, `equationSteps` ב-`src/data/equationSteps.ts`.[^steps] `explain.ts` דורס את השלבים הכתובים של שאלות משוואה;[^explain] `legacyAnim.ts` (`solve`)[^legacy] ו-`more/grade7.ts` (אנימציית `eqBothSides`)[^g7] משתמשים באותה שורה.
* **מחלק שלילי** נכתב במילים "במינוס 2", כי [כלל התוכן](/features/content-rules.md) אוסר סימני חשבון בכותרות שלבים.
* **בדיקה:** `tests/e2e/equations-both-sides.spec.ts`.[^spec] מסמכים: `docs/features/equations-both-sides/`.

[^steps]: src/data/equationSteps.ts
[^explain]: src/data/explain.ts
[^legacy]: src/data/legacyAnim.ts
[^g7]: src/data/more/grade7.ts
[^spec]: tests/e2e/equations-both-sides.spec.ts
