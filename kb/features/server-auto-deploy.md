---
type: Feature
title: "פריסה אוטומטית של השרת"
description: "השרת (`server/`) ייפרס לגוגל קלאוד אוטומטית כשקוד שלו מגיע ל-`main`, כמו שהאתר כבר נפרס אוטומטית ל-GitHub Pages — במקום פקודת `gcloud` ידנית בכל פעם."
tags: [feature, server, auto, deploy]
x-kb-aliases: ["server-auto-deploy"]
status: deprecated
sources:
  - {resource: ../../docs/features/server-auto-deploy/status.md, x-kb-hash: "71601021"}
generated: {by: "process:kb-migration", at: "2026-11-26T00:00:00Z"}
---
> ⚠️ **הוסר** עם שרת המחברת (ראו [שרת הקראה](/infra/hebrew-tts-server.md)).

# סיכום
השרת (`server/`) ייפרס לגוגל קלאוד אוטומטית כשקוד שלו מגיע ל-`main`, כמו שהאתר כבר נפרס אוטומטית ל-GitHub Pages — במקום פקודת `gcloud` ידנית בכל פעם.

# מצב
🟢 done — מוזג ל-main (כולל תיקון #61)

PR: [#61](https://github.com/eyalzur/learn-math/pull/61) · [#56](https://github.com/eyalzur/learn-math/pull/56)

# מסמכי הפיצ'ר
* [architecture](../../docs/features/server-auto-deploy/architecture.md)
* [design](../../docs/features/server-auto-deploy/design.md)
* [product-spec](../../docs/features/server-auto-deploy/product-spec.md)
* [status](../../docs/features/server-auto-deploy/status.md)
* [tests](../../docs/features/server-auto-deploy/tests.md)
