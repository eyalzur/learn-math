---
type: Trap
title: "מחוללי נושאים — מלכודות תמונה, השוואה ודימוי"
description: "מה שובר שאלה מחוללת בנושאי curriculum-topics-2: צדי השוואה שלא מחושבים, גרפים עם ערכים שליליים, מכנה שבר גדול, דימוי כפול או גנרי, רמז שמדליף, ובדיקות על options."
tags: [trap, content, generators, animation, choice]
x-kb-aliases: ["generated-topic-pictures", "מלכודות מחוללים", "evalLine"]
status: draft
sources:
  - {id: content, title: "content.spec.ts", resource: ../../tests/e2e/content.spec.ts, x-kb-hash: "82308d98"}
  - {id: names, title: "analogy-character-names.spec.ts", resource: ../../tests/e2e/analogy-character-names.spec.ts, x-kb-hash: "3ab9aa00"}
  - {id: stairs, title: "stairs-pie-animations.spec.ts", resource: ../../tests/e2e/stairs-pie-animations.spec.ts, x-kb-hash: "f411ddab"}
generated: {by: "claude-code/claude-sonnet-5-5", at: "2026-12-16T18:00:00Z"}
---
מתי זה חשוב: כותבים או משנים נושא מחולל ב-`src/data/more/` ([curriculum-topics-2](/features/curriculum-topics-2.md)).

* **שאלת "<, =, >"** — שני הצדדים חייבים להיות ניתנים לחישוב ב-`evalLine` (`tests/e2e/content.spec.ts`). השוואה עם יחידות או √ נשאלת כ"מה יותר" עם תוויות אפשרויות.
* **אנימציית גרף** דורשת ערכים ≥ 0; השוואה שלילית משתמשת ב-`nline` עם `ask` = `"land"`.
* **תשובת שבר (`frac`)** דורשת תמונה מסוג שבר (`fracMul`/`fracEquiv`/`fracAdd`…) עם מכנה ≤ 24. מאיות לכן משתמשות ב-`steps`.
* **דימוי ייחודי לנושא** — שני נושאים לא חולקים דימוי. בלי דמות גנרית ("ילד אחד", "שני אחים", סיום "לחבר"); `tests/e2e/analogy-character-names.spec.ts` בודק. ראו [שמות דמויות](/rules/analogy-character-names.md).
* **רמז שמזכיר את שני מועמדי העיגול** ("קרוב יותר ל-X או ל-Y") מדליף את התשובה.
* **שאלות עם `options`** — בדיקה שמשווה את סוף התמונה ל-`q.answer` חייבת להשתמש ב-`q.animValue` כש-`q.options` קיים (תוקן ב-`tests/e2e/stairs-pie-animations.spec.ts`). ראו [כפתורי תשובה](/features/choice-answers.md).
