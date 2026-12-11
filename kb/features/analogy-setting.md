---
type: Feature
title: "הגדרת \"דוגמאות בהסבר\" (שורת 💡) וכיתה ח' בלי דימוי"
description: "שורת הדימוי 💡 היא הגדרה לכל ילד: כבויה כברירת מחדל מכיתה ו׳, דולקת בא׳–ה׳; שאלות \"כנסו איברים\" של כיתה ח' בלי דימוי בכלל."
tags: [feature, settings, analogy, explanations]
x-kb-aliases: ["analogy setting", "דוגמאות בהסבר", "showAnalogy", "analogyDefault", "ChildSettings.analogies", "כנסו איברים בלי דימוי"]
status: stable
sources:
  - {id: def, title: "analogyDefault.ts", resource: ../../src/data/analogyDefault.ts, x-kb-hash: "3b99c3a0"}
  - {id: types, title: "server/types.ts", resource: ../../src/cloud/server/types.ts, x-kb-hash: "917f3cb3"}
  - {id: svc, title: "server/service.ts", resource: ../../src/cloud/server/service.ts, x-kb-hash: "4d7bbe1a"}
  - {id: practice, title: "Practice.tsx", resource: ../../src/components/Practice.tsx, x-kb-hash: "f0483249"}
  - {id: content, title: "content.spec.ts", resource: ../../tests/e2e/content.spec.ts, x-kb-hash: "576e5517"}
generated: {by: "claude-code/claude-sonnet-5-5", at: "2026-12-11T12:00:00Z"}
---
החלטות המשתמש (2026-12-11). שדה `analogy` עדיין [חובה](/rules/analogy-required.md) לרוב השאלות; כאן ההצגה והחריג.

* **הגדרה לילד:** "דוגמאות בהסבר" — `ChildSettings.analogies`[^types], נשמרת ב-`childSetSettings`,[^svc] מוצגת ב-SettingsDialog ומועברת ל-`Practice` כ-prop `showAnalogy`.[^practice]
* **ברירת מחדל:** כבוי מכיתה ו׳ ומעלה, דולק בכיתות א׳–ה׳ (`src/data/analogyDefault.ts`).[^def]
* **כיתה ח' "כנסו איברים":** אין דימוי בכלל ("זה כבר כיתה ח', אז בלי דוגמה"). `analogy` אופציונלי בטיפוס `Question`, ובכלל התוכן ב-`tests/e2e/content.spec.ts` יש חריג לשאלות האלה.[^content]
* מסמכים: `docs/features/analogy-setting/`, `docs/features/g8-collect-terms-no-analogy/`.

[^def]: src/data/analogyDefault.ts
[^types]: src/cloud/server/types.ts
[^svc]: src/cloud/server/service.ts
[^practice]: src/components/Practice.tsx
[^content]: tests/e2e/content.spec.ts
