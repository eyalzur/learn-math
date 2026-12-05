---
type: Feature
title: "מסכים שמתאימים למסך בלי גלילה"
description: "כל מסך חוץ ממסכי שאלה/שיעור (כבר טופלו) נכנס שלם ל-390×844 בלי גלילה, לפי מדידה אמיתית ב-Playwright — לא ניחוש."
tags: [feature, scroll, screens]
x-kb-aliases: ["no-scroll-screens"]
status: stable
sources:
  - {resource: ../../docs/features/no-scroll-screens/status.md, x-kb-hash: "9b9341e2"}
generated: {by: "process:kb-migration", at: "2026-12-05T12:00:00Z"}
---
# סיכום
כל מסך חוץ ממסכי שאלה/שיעור (כבר טופלו) נכנס שלם ל-390×844 בלי גלילה, לפי מדידה אמיתית ב-Playwright — לא ניחוש.

# חריג (2026-12-05)
בהחלטת המשתמש (all-grades-topics) מסכי בחירת הכיתה ורשימת הנושאים של האפליקציה הישנה רשאים לגלול: 8 כיתות ועד 13 נושאים לא נכנסים ב-390×664. הכלל נשאר לשאר המסכים. סיבה: האפליקציה הישנה תוסר ו-`/next/` תהיה אפליקציית הילדים היחידה (BACKLOG: "להסיר את האפליקציה הישנה"). ראו [two-apps-kids-and-parents](/decisions/two-apps-kids-and-parents.md).

# מצב
🟢 done — מוזג ל-main

PR: [#124](https://github.com/eyalzur/learn-math/pull/124)

# מסמכי הפיצ'ר
* [architecture](../../docs/features/no-scroll-screens/architecture.md)
* [design](../../docs/features/no-scroll-screens/design.md)
* [product-spec](../../docs/features/no-scroll-screens/product-spec.md)
* [status](../../docs/features/no-scroll-screens/status.md)
* [tests](../../docs/features/no-scroll-screens/tests.md)
