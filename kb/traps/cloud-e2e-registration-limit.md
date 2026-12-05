---
type: Trap
title: "מגבלת רישום לפי IP שוברת את e2e של הענן"
description: "ה-API מגביל ל-20 פרופילי ילד חדשים בשעה ל-IP, וחבילת הבדיקות של הענן עוברת אותה; ובדיקות 'N השיעורים החדשים' דורשות התקדמות שעון."
tags: [trap, e2e, api, playwright]
x-kb-aliases: ["REGISTRATIONS_PER_HOUR", "מגבלת רישום", "cloud e2e flaky", "חותמות זמן שוות"]
status: stable
sources:
  - {resource: ../../api/src/index.ts, x-kb-hash: "e8e3ff8e"}
  - {resource: ../../docs/features/cloud-levels-and-grades/status.md, x-kb-hash: "a68c38e5"}
generated: {by: "claude/sonnet-5-5", at: "2026-11-29T12:00:00Z"}
---
# הבעיה
* ל-API יש מגבלה: 20 פרופילי ילד חדשים בשעה ל-IP. כשקבצי spec של הענן יוצרים יחד יותר מ-20, הבדיקות נכשלות.
* **תיקון:** משתנה סביבה `REGISTRATIONS_PER_HOUR` ב-`api/src/index.ts`, פעיל רק כש-`DEV_AUTH=1`. מוגדר ל-1000 ב-`playwright.cloud.config.ts`.
* בדיקה שמחשבת "N השיעורים החדשים" (ציון נושא = ממוצע 5 האחרונים) חייבת להקדים את השעון בין שיעורים. עם חותמות זמן שוות הסדר שרירותי. ראו [רמות וציונים](/features/cloud-levels-and-grades.md).
