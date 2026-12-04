# ארבעה נושאים חדשים לכיתה ב׳ — Architecture

## Overview
ארבעה מחוללים אדפטיביים חדשים (קיימים כבר מדף התצוגה) נרשמים כארבעה `Topic`
נוספים ב-`grade2.ts`, עם סגנון אחד לכל נושא, כמו חמשת הקיימים. כל שאלה נושאת את
האנימציה שלה בשדה `anim`; `explainAnimation()` בודק אותה מול התשובה.

## Affected Files / Components
- `src/data/adaptiveMeasure.ts`, `adaptiveHalves.ts`, `adaptiveWord100.ts`,
  `adaptiveParity.ts` — המחוללים (נבנו בדף התצוגה; ללא שינוי מהותי).
- `src/data/countUp.ts` — קפיצות "סופרים קדימה" (עשרת הבאה, עשרות, שארית).
- `src/data/curriculum.ts` — `anim?: ExplainAnimation` ב-`Question` (קיים);
  `GRADE_2_TOPICS` מקבל את ארבעת השמות בסוף.
- `src/data/grade2.ts` — ארבעה `Topic` חדשים: `id` (`measure`, `halves`, `word100`,
  `parity`), `title`, `reviewed: true`, `adaptive` מהמחולל, ו-`levels` easy/medium/
  hard עם 10 שאלות כתובות בכל רמה.
- `src/data/style.ts` — `measure`, `halves`, `word100`, `parity` בטבלת הסגנונות.
- `src/data/explainAnimation.ts` — הסוגים החדשים וה-`valid()` שלהם (קיים).
- `src/components/explain-anim/` — `measureScenes.tsx`, `fractionScenes.tsx`,
  `parityScenes.tsx`, `lineKit.tsx`, `scenes.tsx`, `groupScenes.tsx`
  (`shareLayout`), `explainAnim.css` (קיימים).
- `src/data/changelog.ts`, `package.json` — גרסה ושורת שינויים.
- `tests/unit/` — בדיקת מחוללים: גבולות לפי רמה, רמזים בלי התשובה, אנימציה תקפה.
- `tests/e2e/grade2-new-topics.spec.ts`, `tests/e2e/content.spec.ts`.

## Data / State Changes
- `Question.anim?: ExplainAnimation` — אופציונלי, רק type import (בלי תלות מעגלית).
- אין state חדש, אין שינוי ב-localStorage. התקדמות נשמרת לפי `topic` כמו היום.

## Technical Approach
1. **שאלות כתובות:** סקריפט חד-פעמי מריץ כל מחולל עם seed קבוע לכל רמה (tier 1/2/3
   ← easy/medium/hard), בוחר 10 שאלות שונות, ומדפיס אותן כאובייקטים מילוליים
   (`id`: `g2-<topic>-e1..h10`, כולל `anim`, `steps`, `hints`, `analogy`). הפלט נכתב
   ל-`grade2.ts` ונקרא. כך השאלות הכתובות הן בדיוק מה שאושר בדף התצוגה, והן נשארות
   יציבות גם אם המחולל ישתנה.
2. **רישום:** כל `Topic` חדש משתמש באותה צורת `adaptive` כמו `clock`. מזהי הסגנון
   כתובים כמחרוזות (לא מיובאים מ-`style.ts`) — הכלל הקיים נגד תלות מעגלית.
3. **אנימציה:** `explainAnimation()` כבר מעדיף `question.anim` ובודק אותו; אין שינוי
   בפאנל.
4. **גרסה:** `npm run bump:feature`, ושורה בעברית ב-`changelog.ts`.

## Edge Cases
- **שם נושא כפול:** "בעיות מילוליות" כבר בכיתה ח׳ — לכן "בעיות מילוליות עד 100".
  בודקים שאף אחד מארבעת השמות לא קיים בכיתה אחרת (ההתקדמות נשמרת לפי שם).
- **אנימציה לא תקפה:** `valid()` מחזיר null ← בלי אנימציה, לעולם לא אנימציה שגויה.
- **בדיקות תוכן קיימות** (`content.spec.ts`) רצות על כל השאלות הכתובות — השאלות
  החדשות צריכות לעבור אותן (רמזים בלי התשובה, בלי שמות התלמידים וכו').
- **סדרה ב-RTL:** LRI/PDI בתוך `prompt` — לוודא שבדיקות תוכן שקוראות מספרים מהטקסט
  לא נשברות מהתווים האלה.

## Risks / Tradeoffs
- **גודל `grade2.ts`:** עוד 120 שאלות כתובות. מקובל — אותו דפוס כמו הנושאים הקיימים.
- **גודל הבאנדל:** שלוש סצנות חדשות, קטנות.
- **שאלות כתובות מוקפאות מהמחולל** ולא נכתבו ביד — נבחרו מתוך מה שהמשתמש ראה ואישר.

## Open Questions
None.

## Implementation Notes
- `grade2.ts`: four new topics (`measure`, `halves`, `word100`, `parity`), each with the
  generator's `adaptive` config and 30 written questions (`g2-<id>-e1..h10`). The written
  questions were frozen by a one-off seeded script that ran each generator 400 times per
  tier and picked 10 round-robin across animation kinds (no repeated prompt, an answer at
  most twice), so each level mixes question types. Every frozen question was checked to
  get a valid animation from `explainAnimation()`.
- `GRADE_2_TOPICS` lists the four names after the existing five; `style.ts` registers the
  four styles. No topic name collides with another grade.
- Version 1.72.0 → 1.73.0, changelog entry "🪙".
- No deviation from the plan.
