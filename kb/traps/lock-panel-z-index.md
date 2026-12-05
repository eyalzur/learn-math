---
type: Trap
title: "פאנל הנעילה מכסה UI קבוע — דיאלוגים חייבים z-index מעל 50"
description: "ב-/next/ ‏.cloud-lock-panel (z-index 40) יושב מעל UI קבוע; כל מה שילד לא מחובר צריך להשתמש בו חייב z-index מעל 50."
tags: [trap, kids, css, z-index]
x-kb-aliases: ["z-index", "cloud-lock-panel", "פאנל נעילה", "דיאלוג מוסתר", "overlay"]
sources:
  - {id: css, title: cloud.css, resource: ../../src/cloud/cloud.css}
  - {id: world, title: world.css, resource: ../../src/cloud/world.css}
generated: {by: "claude-code/claude-sonnet-5-5", at: "2026-12-06T10:00:00Z"}
---
באפליקציית הילדים, `.cloud-lock-panel` (`position: fixed`, z-index 40, ב-`src/cloud/cloud.css`) מוצג לילד שעוד לא חובר להורים, ויושב מעל UI קבוע.

# הכלל
כל דבר שילד לא מחובר חייב להצליח להשתמש בו (דיאלוגים, תפריטים) צריך z-index **מעל 50**. שכבות `.cloud-overlay` הן 50. שכבות [תפריט הפרופיל](/features/kids-profile-menu.md) הן 54 ו-55 (`src/cloud/world.css`). אחרת הפאנל מכסה אותם והילד לא יכול ללחוץ.
