---
type: Feature
title: "ביטויים אלגבריים, רמה קשה: מגוון סוגי שאלות"
description: "הרמה הקשה בכיתה ח' \"ביטויים אלגבריים\" מערבבת חמישה סוגים (hardMix) ורק אחת מארבע שאלות היא הקלאסית A(x + B) + Cx."
tags: [feature, grade8, adaptive, expressions]
x-kb-aliases: ["expressions hard variety", "hardMix", "פתחו וכנסו", "ביטויים קשה"]
status: stable
sources:
  - {id: expr, title: "adaptiveExpressions.ts", resource: ../../src/data/adaptiveExpressions.ts, x-kb-hash: "89605d10"}
generated: {by: "claude-code/claude-sonnet-5-5", at: "2026-12-11T12:00:00Z"}
---
החלטת המשתמש (2026-12-11): כשדברים נהיים קשים צריך מגוון סוגים, לא אותה תבנית שוב ושוב. הרמות הקלות לא השתנו.

* `hardMix` ב-`src/data/adaptiveExpressions.ts`: מקדם בתוך הסוגריים (`3(2x + 5) + 4x`), חיסור אחרי הסוגריים (`5(2x + 2) − 6x`), שני סוגריים, חצי מחוץ לסוגריים, ושאלה על המספר החופשי; ב-25% מהשאלות הקלאסית.[^expr]
* כל תשובה שלמה וחיובית (מקלדת רגילה); לכל שאלה אנימציה ושלבים.
* מסמכים: `docs/features/expressions-hard-variety/`.

[^expr]: src/data/adaptiveExpressions.ts
