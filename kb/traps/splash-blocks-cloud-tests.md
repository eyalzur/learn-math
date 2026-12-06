---
type: Trap
title: "מסך הפתיחה חוסם לחיצות בבדיקות cloud"
description: "כל טעינת אפליקציית הילדים מציגה splash של 1.5 שניות שבולע לחיצות; בדיקה שמתחרה באפליקציה חייבת לחכות שיעלם."
tags: [trap, tests, playwright, splash]
x-kb-aliases: ["splash intercepts clicks", "Splash חוסם", "status חשבונדו"]
sources:
  - {id: spec, title: "parent-subscription.spec.ts", resource: ../../tests/cloud/parent-subscription.spec.ts, x-kb-hash: "1fa1e1f5"}
generated: {by: "claude-code/claude-sonnet-5-5", at: "2026-12-06T12:00:00Z"}
---
# מלכודת
בכל טעינה של אפליקציית הילדים מוצג [splash](/features/app-name-splash.md) ל-1.5 שניות והוא מיירט לחיצות. בדיקה שמתחרה באפליקציה (למשל: ההורה משלם, ואז הילד לוחץ ↻) נכשלת באקראי.

**מה עושים:** לפני הלחיצה מחכים ש-`getByRole('status', { name: 'חשבונדו' })` יהיה בספירה 0. דוגמה: `tests/cloud/parent-subscription.spec.ts`.[^spec]

[^spec]: parent-subscription.spec.ts
