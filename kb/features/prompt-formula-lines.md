---
type: Feature
title: "נוסחת אלגברה בשורה משלה בתיבת השאלה"
description: "בבעיות מילוליות, נוסחה עם = ו-x או y עולה לשורה נפרדת; שתי נוסחאות המחוברות ב-\"ו-\" חולקות שורה; גאומטריה נשארת בתוך הטקסט."
tags: [feature, ui, practice, prompt, algebra]
x-kb-aliases: ["PromptLines", "prompt-formula", "נוסחה בשורה נפרדת", "שבירת שורה בשאלה"]
status: stable
sources:
  - {id: lines, title: "PromptLines.tsx", resource: ../../src/components/PromptLines.tsx, x-kb-hash: "1f7e5826"}
  - {id: practice, title: "Practice.tsx", resource: ../../src/components/Practice.tsx, x-kb-hash: "f0483249"}
  - {id: css, title: "App.css", resource: ../../src/App.css, x-kb-hash: "c0d85405"}
generated: {by: "claude-code/claude-sonnet-5-5", at: "2026-12-11T12:00:00Z"}
---
החלטת המשתמש (2026-12-11): בתיבת השאלה, קטע בין backticks שמכיל `=` ואת x או y הוא נוסחה ועולה לשורה משלה. שתי נוסחאות שמחוברות ב-"ו-" באות בשורה אחת כ-"… וגם …". קטעי גאומטריה כמו `∡A = 50°` נשארים בתוך המשפט.

* **קוד:** `src/components/PromptLines.tsx`, בשימוש `src/components/Practice.tsx`; CSS: `.prompt-line` / `.prompt-formula` ב-`src/App.css`.[^lines]
* **מלכודת:** הרבה בדיקות e2e מנתחות את `innerText` של `.problem-text`; שבירות שורה שם שברו את `tests/e2e/grade8-angles-congruence.spec.ts` עד שהוגבל הכלל ל-x/y בלבד. לפני הרחבת הכלל להריץ את כל בדיקות ה-e2e. ראו [גאומטריה](/features/grade8-angles-congruence.md).

[^lines]: src/components/PromptLines.tsx
