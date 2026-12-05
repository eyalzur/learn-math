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
done — מוזג ל-`main` (Revisions 2–3: PR #150 — מוזג 2026-12-05)

**Branch:** `claude/bold-meitner-y5kba9`
**PR:** https://github.com/eyalzur/learn-math/pull/133 — מוזג 2026-11-26

## Blockers
אין. אין שינוי ב-`src/`, לכן אין צורך בהעלאת גרסה ואין השפעה על האתר החי.

## Revision 3 — skill אחד לכל תפקיד — 2026-12-05
החלטת המשתמש: "we should have one skill per role, but the specific app KB gives the agent/skill role its context", וגם "Everything in one go, in PR #150".
- [x] ה-skills המשותפים ב-`~/.claude/skills/`:
  - חדשים: `feature`, `tech-lead`, `developer`, `qa`, `merge-pr`, `review-ready`, וגם `feature/references/principles.md`;
  - שכבר היו, ונוסף להם שלב pipeline: `product-manager` ו-`app-designer`.
- [x] נמחקו מהפרויקט:
  - ה-skills `designer`, `tech-lead`, `developer`, `qa`, `feature`, `merge-pr`, `review-ready`, `product-manager`, `ui-ux-polish`, `app-design-system`, `motion-feedback-rewards`;
  - התיקייה `_shared/`;
  - הסוכן `ux-ui-reviewer`;
  - `scripts/install-user-skills.sh`.
- [x] מה שייחודי לפרויקט עבר ל-`kb/process/`:
  - `pipeline`: התבניות, פורמט `status.md` והאינדקס;
  - `branch-pr-merge`: גרסה, CI ו-PR;
  - `run-tests`;
  - `review-request`;
  - `content-rules` (חדש).
  - ההחלטה נמצאת ב-`kb/decisions/one-skill-per-role.md`.
- נשארו בפרויקט: `status` ו-`resume-proj`, שהם כלים של הפרויקט הזה, וגם כלי Gemini ו-Stitch שעוד לא ב-git.
