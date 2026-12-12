---
type: Feature
title: "פתיחת דף הבית במפה: קפיצי (באונס)"
description: "נגיעה בבית במפת הילדים: הבית קופץ לאמצע המסך על קפיץ מרוסן, ואז הדף יוצא מהאמצע בקפיצי (scale 0.86 ל-1). סגירה בלי שינוי."
tags: [feature, kids, map, motion, ui]
x-kb-aliases: ["school-open-bounce", "באונס", "שובב", "SCROLL_SPRING", "SHEET_SPRING", "פתיחה קפיצית"]
status: stable
sources:
  - {id: code, title: "SchoolWorld.tsx", resource: ../../src/cloud/SchoolWorld.tsx, x-kb-hash: ""}
  - {id: docs, title: "docs", resource: ../../docs/features/school-open-bounce/status.md, x-kb-hash: ""}
  - {id: test, title: "school-open-bounce.spec.ts", resource: ../../tests/cloud/school-open-bounce.spec.ts, x-kb-hash: ""}
  - {id: preview, title: "preview harness", resource: ../../previews/school-open-bounce/index.html, x-kb-hash: ""}
generated: {by: "claude-code/claude-sonnet-5-5", at: "2026-12-12T12:00:00Z"}
---
# סיכום
החלטת המשתמש מ-2026-12-12. מחליף את **הפתיחה** ב[החלפה רכה](/features/school-open-motion.md) (בלי חריגה). הסגירה נשארת כפי שהייתה שם. קוד: `SchoolInside` ב-`src/cloud/SchoolWorld.tsx`. תיעוד: `docs/features/school-open-bounce/`.

## ההחלטה
המשתמש: "זה צריך להחליק שהוא יהיה במרכז ואז שיפתח... עם באונס כזה, שיהיה כאילו קצת נעים, טבעי, אנימטיבי". הוצגו שלוש עוצמות (עדין / קפיצי / שובב); נבחר "נלך על 3" = **שובב**.

## התנועה
* **בית למרכז:** `SCROLL_SPRING` (zeta 0.4, omega 10), כ-1.1 שניות. חולף על האמצע בכ-25% מהמרחק ונרגע.
* **הדף:** יוצא מהאמצע, scale 0.86 ל-1 על `SHEET_SPRING` (zeta 0.5, omega 15), כ-0.65 שניות. הקפיץ נדגם ל-41 keyframes של WAAPI עם easing ליניארי. העמעום עולה ב-260ms.
* **קרוב לקצה העליון/התחתון של המפה:** הדף לא יכול לגלול מספיק, אז שארית הקפיצה מזיזה את `.world-map` דרך `style.translate`. זו תכונה נפרדת מ-`transform`, ולכן מעבר ה-CSS של הזום לא מפריע. מתאפס בסוף.
* **סגירה:** ללא שינוי: fade ושקיעה של 8px, 200ms.
* **reduced motion:** בלי אנימציה.

## בדיקה ותצוגה
`tests/cloud/school-open-bounce.spec.ts`; דף תצוגה מקדימה: `previews/school-open-bounce/`.
