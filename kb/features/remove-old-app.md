---
type: Feature
title: "הסרת האפליקציה הישנה — הכתובת הראשית פותחת את אפליקציית הילדים"
description: "2026-12-11 האפליקציה הישנה (localStorage, src/App.tsx) נמחקה; https://eyalzur.github.io/learn-math/ הוא דף הפניה ל-next/, ופריסה אחת, בדיקות בלי שרת ובלי shards."
tags: [feature, deploy, tests, cleanup]
x-kb-aliases: ["remove-old-app", "הסרת האפליקציה הישנה", "old app", "האפליקציה הישנה", "redirect"]
status: stable
sources:
  - {id: main, title: "src/main.tsx", resource: ../../src/main.tsx, x-kb-hash: "8320c7f3"}
  - {id: config, title: "src/cloud/config.ts", resource: ../../src/cloud/config.ts, x-kb-hash: "633e7286"}
  - {id: redirect, title: "redirect/index.html", resource: ../../redirect/index.html, x-kb-hash: "d59576e3"}
  - {id: deploy, title: "deploy.yml", resource: ../../.github/workflows/deploy.yml, x-kb-hash: "b0b02c4a"}
  - {id: docs, title: "docs/features/remove-old-app", resource: ../../docs/features/remove-old-app/status.md, x-kb-hash: "a69ab923"}
generated: {by: "claude-code/claude-sonnet-5-5", at: "2026-12-11T12:00:00Z"}
---
ההחלטה: [הסרת האפליקציה הישנה](/decisions/remove-old-app.md). כאן מה שהקוד מראה. פירוט: `docs/features/remove-old-app/`.

# אתר ופריסה
* `redirect/index.html` הוא עכשיו `/learn-math/`: `location.replace` ל-`<path>/next/` + `search` + `hash` (מסיר `*.html` בסוף), בלי רשומת היסטוריה. `<noscript>` עם קישור "לאפליקציה".[^redirect]
* אייקונים ישנים במסך הבית (`start_url` ו-`scope` = `/learn-math/`) ממשיכים במסך מלא.
* `deploy.yml`: build אחד עם `VITE_BASE=/learn-math/next/`, `VITE_CLOUD=1`, משתני API ו-Firebase, `VITE_KIDS_MANIFEST=manifest-kids.json` ו-`VITE_HEBREW_TTS_SERVER_URL` (הקול הטוב של האפליקציה הישנה, עכשיו באפליקציית הילדים). אחר כך `cp -R public/. dist/` (`about.html`/`privacy.html` נשארים בשורש בשביל מיתוג כניסת Google, אייקונים, `manifest.json` הישן) ואז דף ההפניה כ-`dist/index.html`. תנאי `NEXT_API_URL` הוסר; משתני שרת המחברת כבר לא מועברים.[^deploy]

# קוד
* `src/main.tsx`: `cloudMode === 'mock'` ← `DemoApp`, אחרת `KidsApp`. `cloudMode` הוא `"http" | "mock"`, ברירת מחדל `http`.[^config] אין `NotReady` בכניסת ההורים.
* **מלכודת:** `./App.css` נטען עכשיו מ-`main.tsx`. קודם נטען רק דרך `App.tsx`, ו-`Practice` ורכיבים משותפים תלויים בו.[^main]
* נמחקו: `src/App.tsx`; רכיבים `DeleteStudentDialog`, `GradePicker`, `History`, `LessonsDialog`, `LevelPicker`, `ProfileChip`, `ProfileDrawer`, `Result`, `StudentPicker`, `StylePicker`, `TopicLesson`, `TopicPicker`, `VersionLog`; נתונים `adaptiveProgress`, `interruptedSession`, `lessonAllowance`, `progress`, `struggleDiagnosis`, `studentBadge`, `userStore`.
* נשאר `src/data/style.ts` (רק `content.spec` משתמש בו).
* נתוני localStorage של האפליקציה הישנה לא נמחקו, פשוט לא נקראים.

# בדיקות
* `tests/e2e` נשארו רק מפרטי תוכן בלי דף: `content`, `analogy-character-names`, `equations-both-sides`, `expressions-hard-variety`, `hebrew-math-speech`, `legacy-explain-anims`, `power-substitution-steps`, ועוד `remove-old-app.spec.ts` (ההפניה, דרך `page.route` על `https://site.test`). 56 ספקי UI ישנים נמחקו. `helpers/answerQuestion.ts` נשאר (ספקי cloud מייבאים).
* `playwright.config.ts` בלי `webServer`. `tests.yml`: job אחד `test` (build, lint, `test:unit`, playwright), בלי shards. מסכים נבדקים רק ב-`tests/cloud`.
* פקודת הבדיקות ב-CLAUDE.md עדיין עובדת. ראו [מריצים בדיקות](/process/run-tests.md).
* ב-`docs/BACKLOG.md`: להעביר בדיקות דפדפן מרכזיות של מסך התרגול ל-`tests/cloud`.

[^redirect]: redirect/index.html
[^deploy]: .github/workflows/deploy.yml
[^config]: src/cloud/config.ts
[^main]: src/main.tsx
