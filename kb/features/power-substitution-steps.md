---
type: Feature
title: "הצבה עם חזקה: פעולה אחת בכל שלב"
description: "בכיתה ח' הצבה בביטוי עם חזקה מציגה חזקה, כפל וסכום בשורות נפרדות: 2 × 4² + 7 ← 2 × 16 + 7 ← 32 + 7 ← 39."
tags: [feature, explanations, grade8, substitution]
x-kb-aliases: ["power substitution", "הצבה בחזקה", "squareSubstitution"]
status: stable
sources:
  - {id: expr, title: "adaptiveExpressions.ts", resource: ../../src/data/adaptiveExpressions.ts, x-kb-hash: "89605d10"}
  - {id: legacy, title: "legacyAnim.ts", resource: ../../src/data/legacyAnim.ts, x-kb-hash: "8d992163"}
  - {id: g8, title: "grade8.ts", resource: ../../src/data/grade8.ts, x-kb-hash: "b00845d9"}
generated: {by: "claude-code/claude-sonnet-5-5", at: "2026-12-11T12:00:00Z"}
---
החלטת המשתמש (2026-12-11), בעקבות צילום מסך של `2 × 4² + 7 → 32 + 7`: מעבר אחד לא עושה חזקה וכפל יחד. אותו עיקרון כמו [משוואות](/decisions/equations-both-sides.md).

* `2x² + 7`, x = 4: `2x² + 7` · `2 × 4² + 7` · `2 × 16 + 7` · `32 + 7` · `39`.
* קוד: ענף `Ax² ± B` ב-`legacyAnim.ts`; `squareSubstitution` ב-`adaptiveExpressions.ts`; שאלות e7, m10, h6, h7 ב-`grade8.ts`.
* מסמכים: `docs/features/power-substitution-steps/`.
