---
type: Process
title: "מריצים בדיקות לפני שאומרים מוכן"
description: "build + lint + e2e + unit; הריצה המקומית חייבת --workers=1 ופעם אחת בלבד; Playwright עם base path /learn-math/."
tags: [process, tests, playwright, e2e]
x-kb-aliases: ["בדיקות", "playwright", "test:e2e", "test:cloud"]
status: stable
sources:
  - {resource: ../../playwright.config.ts}
  - {resource: ../../package.json}
generated: {by: "claude-code/claude-opus-5-5", at: "2026-12-05T17:30:00Z"}
---
```bash
npm run build && npm run lint && npx playwright test --workers=1 && npm run test:unit
```
* **מריצים פעם אחת, ומחכים.** הריצה המלאה לוקחת בערך 25 דקות.
  * מקומית חובה `--workers=1`, כי ריצות מקבילות מפילות טסטים ([בדיקות מקביליות](/traps/parallel-test-runs.md)).
  * לפני הריצה בודקים שאין שרת ישן שתופס את פורט 5173, כי Playwright משתמש בו מחדש.
* **מאז 2026-12-11** אין אפליקציה ישנה: `playwright.config.ts` בלי `webServer`, ב-`tests/e2e` רק ספקי תוכן בלי דף ו-`remove-old-app.spec.ts`. מסכים נבדקים רק ב-`tests/cloud`. ראו [הסרת האפליקציה הישנה](/features/remove-old-app.md). שורות על פורט 5173, base path `/learn-math/` ו-`createAndSelectStudent` למטה — היסטוריה.
* **אפליקציית הילדים החדשה (`/next/`):** `npm run test:cloud`, עם `playwright.cloud.config.ts`, פורט 5174 ו-viewport 390×664.
* **בדיקות e2e:**
  * כל טסט נמצא ב-`tests/e2e/<slug>.spec.ts`.
  * ה-base path של כל URL הוא `/learn-math/`.
  * העוזרים נמצאים ב-`tests/e2e/helpers/` (למשל `createAndSelectStudent`, `answerQuestion`).
  * הדפדפן נמצא ב-`/opt/pw-browsers/chromium` כשהקובץ הזה קיים (סביבת dev container), ואחרת ב-Playwright הרגיל.
* **כללי תוכן:** `tests/e2e/content.spec.ts`. מתי הערה הופכת לכלל: [כללי תוכן](/process/content-rules.md).
* **כשל בנושא אדפטיבי שלא משתחזר:** [StrictMode](/traps/strictmode-random-flaky.md).
* **מובייל:** בודקים viewport צר ונמוך, גם כשהמקלדת פתוחה, ו-WebKit לעברית בתוך SVG.
* **שינוי ב-`kb/`:** `npm run kb:test && npm run kb -- lint`.
