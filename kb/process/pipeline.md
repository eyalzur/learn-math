---
type: Process
title: "ה-pipeline של פיצ'ר"
description: "כל שינוי עובר product → design → architecture → implementation → tests. כאן: איפה המסמכים, התבנית של כל מסמך, ופורמט status.md והאינדקס."
tags: [process, pipeline, feature]
x-kb-aliases: ["/feature", "pipeline", "docs-format", "status.md", "תבנית מסמכים"]
status: stable
sources:
  - {resource: ../../docs/features/README.md}
generated: {by: "claude-code/claude-opus-5-5", at: "2026-12-05T17:30:00Z"}
---
מריצים `/feature <תיאור>`. זה skill משותף לכל האפליקציות (`~/.claude/skills/feature/`), והוא מריץ ברצף את התפקידים המשותפים: `product-manager`, אחריו `app-designer` (שלב העיצוב), `tech-lead`, `developer` ו-`qa`. הכללים המשותפים לכל השלבים נמצאים ב-`~/.claude/skills/feature/references/principles.md`. **הקובץ הזה מכיל את מה שייחודי לאפליקציה הזו.** ההחלטה על תפקיד אחד לכל role: [החלטה](/decisions/one-skill-per-role.md).

* **לא מדלגים על שלבים.** המשתמש אינו מתכנת, והתיעוד הוא הדרך שלו לעקוב אחרי מה שקורה.
* **המסמכים:** `docs/features/<slug>/`. כל שלב כותב מסמך אחד ועושה קומיט משלו, כך שהיסטוריית ה-PR נקראת כמו הסיפור של הפיצ'ר.
* **פיצ'ר ויזואלי:** קודם מוקאפ עם הרכיבים האמיתיים, ורק אחרי אישור מחברים לאפליקציה.
* **אחרי שהכל מוכן:** [בקשת ריוויו](/process/review-request.md), ואחריה [מיזוג](/process/branch-pr-merge.md).

# התבנית של כל מסמך (הכותרות באנגלית, בדיוק כך)
* **`product-spec.md`** (product-manager): `# <שם>`, ואחריו `## Summary` · `## Problem / Motivation` · `## User Stories` · `## Acceptance Criteria` · `## Out of Scope` · `## Open Questions`.
  * בלי פרטי UI ובלי קבצים.
  * כל קריטריון ניתן לבדיקה, כי QA הופך כל אחד מהם לטסט.
* **`design.md`** (app-designer): `## Overview` · `## Screens / States` · `## Copy` · `## Interaction Flow` · `## Accessibility / RTL notes` · `## Acceptance Criteria Check` · `## Open Questions`.
  * **Copy:** כל מחרוזת בעברית, מצוטטת מילה במילה.
  * **RTL:** חובה לציין מה נבדק. מספרים וביטויים חשבוניים נכתבים משמאל לימין בתוך דף RTL ([מלכודת](/traps/rtl-math-direction.md)).
  * **Acceptance Criteria Check:** לכל קריטריון yes, no או partial, ולמה.
* **`architecture.md`** (tech-lead): `## Overview` · `## Affected Files / Components` · `## Data / State Changes` · `## Technical Approach` · `## Edge Cases` · `## Risks / Tradeoffs` · `## Open Questions`.
  * בסוף, developer מוסיף `## Implementation Notes` עם מה שנבנה בפועל ובמה זה שונה מהתוכנית.
* **`tests.md`** (qa): `## Coverage` (קריטריון ← טסט) · `## How to run` · `## Status` (עובר או נכשל, נכון לתאריך, ולמה).
  * הטסטים עצמם: `tests/e2e/<slug>.spec.ts`.

# `docs/features/<slug>/status.md`
כל שלב מעדכן את הקובץ לפני שהוא מסיים, ויוצר אותו אם אינו קיים. `/resume-proj` ו-`/status` קוראים אותו.
```markdown
# <שם הפיצ'ר — כמה מילים>

<משפט אחד: מה הפיצ'ר עושה ולמה.>

## Progress
- [ ] Product spec — product-manager — not started
- [ ] Design — designer — not started
- [ ] Architecture — tech-lead — not started
- [ ] Implementation — developer — not started
- [ ] Tests — qa — not started

**Current phase:** product-manager
**Branch:** `feature/<slug>`
**PR:** not opened yet

## Open questions / blockers
None.

## Docs
- [Product spec](./product-spec.md)
- [Design](./design.md)
- [Architecture](./architecture.md)
- [Tests](./tests.md)
```
* **בסוף שלב:**
  * מסמנים `[x]` ליד השלב, ובמקום "not started" כותבים את התאריך.
  * **Current phase** עובר לשלב הבא.
* **שלב שנחסם:** כותבים `**Current phase:** <השלב> — blocked, see Open questions below`.
* **Open questions:** רשימה שטוחה. כל שורה מתחילה בשם השלב, למשל `- **Design:** …`. לא מוחקים שאלות של שלבים קודמים אלא אם ידוע שהן נפתרו.
* **Branch ו-PR:** רק מי שיצר את הבראנץ' או פתח את ה-PR ממלא את השורה שלו.

# `docs/features/README.md`
שורה אחת לכל פיצ'ר: `| <שם> | <אמוג'י> <ביטוי קצר> | [status](./<slug>/status.md) |`.
* **סטטוסים:**
  * 🟢 done: חמשת השלבים הושלמו וה-QA עבר;
  * 🟡 בתהליך;
  * 🔴 חסום.
* שורה קיימת מחליפים במקום, לא מוסיפים כפולה.
