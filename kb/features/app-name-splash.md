---
type: Feature
title: "שם האפליקציה חשבונדו ומסך פתיחה (splash)"
description: "האפליקציה נקראת חשבונדו; באפליקציית הילדים מסך פתיחה של 1.5 שניות עם שם כטקסט אמיתי והפרופסור אומר שלום."
tags: [feature, kids, branding, splash, pwa]
x-kb-aliases: ["חשבונדו", "splash", "מסך פתיחה", "שם האפליקציה", "Splash.tsx", "app name"]
sources:
  - {id: splash, title: "Splash.tsx", resource: ../../src/cloud/Splash.tsx, x-kb-hash: "24afefa3"}
generated: {by: "claude-code/claude-sonnet-5-5", at: "2026-12-06T12:00:00Z"}
---
# סיכום
האפליקציה נקראת **חשבונדו** (החלטת המשתמש, 2026-12-05). PR #152.
* **שמות:** ילדים — קיצור/כותרת/manifest "חשבונדו"; הורים — "חשבונדו — הורים". בקבצים: `public/manifest*.json`, `index.html`, `parents/index.html` (`apple-mobile-web-app-title` ו-`<title>`), ובטקסטי ההתקנה וה-WhatsApp ב-`src/cloud/CodeCard.tsx`. ראו גם [pwa-install](/features/pwa-install.md).
* **מסך פתיחה:** באפליקציית הילדים (`/next/`, `src/cloud/KidsApp.tsx`) בכל פתיחה, 1.5 שניות (המשתמש ביקש 1–1.5).[^splash] הקוד ב-`src/cloud/Splash.tsx` ו-`splash.css`.
* **השם כטקסט אמיתי** ולא לוגו מצויר: המשתמש בחר באותיות אמיתיות כי עברית שג'מיני מצייר יוצאת שגויה. גופן Playpen Sans Hebrew, צבע אחד לכל אות, מתאר לבן; האותיות נופלות ומתנדנדות, סימני חשבון נסחפים.
* **הפרופסור** עולה, מנופף ומדבר בבועה "שלום!" — ראו [professor-component](/features/professor-component.md).
* המסך חוסם לחיצות כשהוא מוצג. תנועה מופחתת (reduced motion) = בלי תנועה.
* מלכודת בבדיקות: [splash-blocks-cloud-tests](/traps/splash-blocks-cloud-tests.md).

[^splash]: Splash.tsx
