---
type: Trap
title: "Playwright מהדר JSX גם בקוד מיובא — צריך להמיר חזרה ל-React"
description: "בספק שמרנדר רכיבים דרך react-dom/server, JSX (גם בקובצי .tsx מיובאים) הופך לאובייקטי __pw_type ולא לאלמנטי React."
tags: [trap, tests, playwright, jsx]
x-kb-aliases: ["__pw_type", "__pw_jsx_fragment", "toReact", "renderToStaticMarkup"]
status: stable
sources:
  - {resource: ../../tests/e2e/stairs-pie-animations.spec.ts, x-kb-hash: "f8b51102"}
generated: {by: "claude-code/claude-sonnet-5-5", at: "2026-12-15T12:00:00Z"}
---
# מה קרה
Playwright מהדר JSX בעצמו — גם בקבצי מקור `.tsx` שהספק מייבא — ל-`{__pw_type:'jsx'}`, ו-fragments ל-`{__pw_jsx_fragment:true}`. העברה ישירה ל-`renderToStaticMarkup` לא מרנדרת נכון.

# מה עושים
`tests/e2e/stairs-pie-animations.spec.ts` ממיר את האובייקטים חזרה לאלמנטי React בפונקציה `toReact` לפני `renderToStaticMarkup`. בספק חדש שמרנדר סצנות טהור — אותו דבר. פיצ'ר: [מדרגות ופאי](/features/stairs-pie-animations.md).
