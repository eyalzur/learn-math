---
type: Decision
title: "skill אחד לכל תפקיד, וה-KB של האפליקציה נותן לו את ההקשר"
description: "כל role (מוצר, עיצוב, tech-lead, developer, qa, מתאם, מיזוג, ריוויו, KB) הוא skill משותף אחד ב-~/.claude לכל האפליקציות; מה שייחודי לאפליקציה חי ב-kb/ שלה (process/, traps/, decisions/), לא בעותק של ה-skill."
tags: [decision, process, skills, kb]
x-kb-aliases: ["one skill per role", "skills משותפים", "shared skills", "role skills"]
status: stable
generated: {by: "claude-code/claude-opus-5-5", at: "2026-12-05T17:30:00Z"}
---
* **הוכרע 2026-12-05 (המשתמש):** "we should have one skill per role, but the specific app KB gives the agent/skill role its context (for example the same app design-system uses the same best practices, and improve over time, and uses these for a specific app by its kb)". באותו יום הוחלט גם "Everything in one go".
* **ה-skills המשותפים** נמצאים ב-`~/.claude/skills/`:
  * **ה-pipeline:** `feature`, `product-manager`, `app-designer` (שלב העיצוב), `tech-lead`, `developer`, `qa`, `merge-pr`, `review-ready`.
  * **עיצוב:** `app-design-system`, `motion-feedback-rewards`, `design-loop`, `external-design-review`.
  * **KB:** `kb`, `kb-add`, `kb-ask`, `kb-init`.
  * **סוכנים** (`~/.claude/agents/`): `kb-ingest`, `kb-query`, `ux-ui-reviewer`.
  * **כללים משותפים ל-pipeline:** `~/.claude/skills/feature/references/principles.md`.
* **מה שייחודי לאפליקציה הזו** נמצא ב-KB שלה:
  * **התבניות והפורמטים:** [pipeline](/process/pipeline.md).
  * **בראנץ', גרסה ומיזוג:** [branch-pr-merge](/process/branch-pr-merge.md).
  * **בדיקות:** [run-tests](/process/run-tests.md) ו-[כללי תוכן](/process/content-rules.md).
  * **ריוויו:** [review-request](/process/review-request.md).
  * **סקילי העיצוב:** [ui-polish](/process/ui-polish.md).
  * וגם המלכודות, ההחלטות והתלמידים.
* **בפרויקט נשארים רק כלים ייחודיים לו:** `status` ו-`resume-proj` (שקוראים את `scripts/status.mjs`), וכלי Gemini ו-Stitch שעוד לא נכנסו ל-git.
* **מחיר ידוע:** ה-skills המשותפים קיימים רק במחשב של המשתמש. סשן Claude בענן (claude.ai/code) לא רואה אותם, ולכן לא יהיה לו pipeline. המשתמש קיבל את זה.
* **לשפר תפקיד = לשפר את ה-skill המשותף.** כך השיפור מגיע לכל האפליקציות. מה שייחודי לאפליקציה כותבים ב-KB שלה, ולא בעותק.
