# בסיס ידע (KB) בפורמט OKF

תיקיית `kb/` של קבצי markdown (קובץ אחד = מושג), עם `/kb-ask` ו-`/kb-add`, כלים בלי LLM, וקיט להעתקה לכל אפליקציה.
לא עבר דרך חמשת ה-skills: תכנון ובנייה בשיחה חיה, כי זה כלי פיתוח ולא פיצ'ר-משתמש.

## Progress
- [x] תוכנית — [plan.md](./plan.md) — 2026-11-25 (עודכנה למפרט v0.2 ב-2026-11-26)
- [x] כלים + בדיקות (`npm run kb:test`, 8/8) — 2026-11-26
- [x] סוכנים ו-skills (`kb-query`, `kb-ingest`, `/kb-ask`, `/kb-add`) — 2026-11-26
- [x] הגירה: 78 פיצ'רים + 29 מושגים; `kb lint` ירוק — 2026-11-26
- [x] `CLAUDE.md` 1,328 ← ~400 מילים — 2026-11-26
- [x] `kb-kit/install.mjs` — נבדק על תיקייה זמנית — 2026-11-26
- [x] ריוויו ואישור מיזוג — המשתמש — 2026-11-26
- [x] ~~חילוץ `kb-kit` לריפו נפרד~~ — הוחלף: הכלי המשותף ב-`~/.claude/skills/kb/` הוא המקור לכל האפליקציות. `kb-kit` הוסר — 2026-12-05

## Revision 2 — כלי משותף, OKF v0.3, ה-KB בכל שלב — 2026-12-05
החלטות המשתמש (2026-12-05): **"Shared, with a synced copy for GitHub"** ו-**"One shared rule file"**.
- [x] הוסרו העותקים בפרויקט: `kb/tools/`, `kb-kit/`, ו-`.claude/{skills/kb-add,skills/kb-ask,agents/kb-ingest.md,agents/kb-query.md}`. במקומם משתמשים בגרסאות המשותפות שב-`~/.claude`.
- [x] `scripts/kb/` הוא עותק זהה של הכלי המשותף, בשביל ה-CI: `npm run kb:sync`, ו-`--check` מוודא שהוא מעודכן.
- [x] הבסיס הועבר ל-OKF v0.3: `aliases` הפך ל-`x-kb-aliases`, `hash` הפך ל-`x-kb-hash`, לאינדקס הראשי נוספו כותרת ותיאור, ול-`_gaps.md` נוסף frontmatter. התוצאה: `validate --strict` עם 0 שגיאות ו-0 אזהרות.
- [x] הסעיף "The knowledge base" ב-`.claude/skills/_shared/references/principles.md`: כל שלב שואל לפני ורושם אחרי. `feature` מעביר את זה ל-`product-manager`.
- [x] רוענן כל מושג ש-`kb stale` סימן כישן.

## Current
done — מוזג ל-`main`

**Branch:** `claude/bold-meitner-y5kba9`
**PR:** https://github.com/eyalzur/learn-math/pull/133 — מוזג 2026-11-26

## Blockers
אין. אין שינוי ב-`src/`, לכן אין צורך בהעלאת גרסה ואין השפעה על האתר החי.
