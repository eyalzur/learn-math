# רמות, ציונים ובחירת כיתה — Architecture

## Overview
The level and score logic lives in the server service (`src/cloud/server/service.ts`). Both the real server (`api/`) and the in-browser demo run that same service. The service changes in five ways:
- A session is fixed to one of 3 levels.
- A session is always 10 questions.
- Finishing a session applies the M4 rule and returns a result.
- A new read-only `childTopics` call returns level, reached and score for every topic.
- The child's last chosen grade is saved in settings.

The screens use optional props, so the live site keeps its current behaviour:
- **Shared screens** (`TopicPicker`, `Practice`) get new optional props. When a prop is absent, nothing changes.
- **New cloud-only components:** the level dialog and the result screen.

## Affected Files / Components
| File | Change |
|---|---|
| `src/data/levels.ts` (new) | Pure helpers, with no React and no store. `LEVEL_NAMES = ["קלה","בינונית","קשה"]`, `LESSON_LENGTH = 10`. `levelBands(min,max)` splits a difficulty range into 3 contiguous bands. `levelOfDifficulty(min,max,d)` maps a difficulty to its band. `nextLevel(rec, played, correct, total)` applies the M4 rule. `lessonScore(correct,total)` returns `round(100*correct/total)`. `topicScore(entries)` returns the mean of the newest 5 lesson scores, or `null` when there are none. Unit-testable. |
| `src/cloud/server/types.ts` | New types: `Level = 0\|1\|2`, `TopicLevelView`, `FinishResult`. `ChildSettings` gets `lastGradeId?: string`. `SessionView` gets `level: Level \| null`. `HistoryEntry` gets `level?: Level`. `TopicProgress` gets `tier: Level \| null` and `score: number \| null`. `CloudApi` gets `childTopics()`, and `childFinish` now returns `FinishResult`. |
| `src/cloud/server/service.ts` | Starting a session takes `level`. New `childTopics`. Finishing a session applies the rule and returns `FinishResult`. Settings accept `lastGradeId`. Parent progress returns `tier` and `score`. Details below. |
| `api/src/app.ts` | Adds `GET /child/topics`. The `/finish` route returns the `FinishResult` JSON instead of `{ok:true}`. |
| `src/cloud/httpApi.ts`, `src/cloud/localApi.ts` | Wire `childTopics`. `childFinish` returns the result. |
| `src/components/TopicPicker.tsx` (shared) | Two optional props. `gradeTabs?: {grades:{id,label,letter}[]; currentId; onChange}` renders the grade row. `cardStatus?: (topic) => ReactNode` replaces the stars span when it is given. When both are absent the output is exactly as today. |
| `src/components/Practice.tsx` (shared) | Optional `titleBadge?: {text: string; tone: "easy"\|"medium"\|"hard"}`, rendered next to `lesson.title`. When absent, nothing changes. |
| `src/cloud/LevelDialog.tsx` (new) | The level-choice dialog from design §2, as a native `<dialog>` with a radio group. |
| `src/cloud/LevelResult.tsx` (new) | The result screen from design §4. The shared `Result.tsx` is **not** touched. |
| `src/cloud/ChildApp.tsx` | Tracks the current grade (`settings.lastGradeId ?? child.gradeId`). Loads `childTopics` on home, after finish and on grade change. Shows the level dialog when `reached > 0` and the topic has no session in progress. Passes `titleBadge` to `Practice` and shows `LevelResult`. Drops the pace props, so the pace control disappears from `SettingsDialog` through its existing guard. The greeting loses the `· {grade}` part. |
| `src/cloud/ParentApp.tsx` | Topic row: `רמה X · ציון N · K תרגולים`. Recent list: `ציון N · רמה X · {date}`. |
| CSS: `src/cloud/cloud.css` (or wherever the kids-scope styles live) | Styles for the grade row, the level colours (easy green, medium orange, hard purple; each AA on the candy background), the dialog, the result score and the badge. Every rule is scoped under `.cloud-kids-scope` or the cloud classes, so the live site is unaffected. |
| `src/cloud/demoSeed.ts` | Only if its seeded history breaks typing. Old entries without `level` stay valid. |
| `api/test/service.test.ts`, `src/data/levels` tests | Unit coverage for the rule and the mapping. The developer adds tests where the existing adaptive-session test asserts 20 questions or a mid-lesson difficulty change. |

## Data / State Changes
**Firestore (per child, under `base` = household child path or the unlinked path):**
- `levels/{key}` (new; `key` = the same `sessionKey(gradeId, topicId)`). Holds `{ level: Level, reached: Level }`: the recommended level and the highest level ever reached.
- `history/{id}` gains `level?: Level`. Old entries have no `level`.
- `sessions/{key}` (`SessionDoc`) gains `level?: Level`. A doc without `level` is a **legacy** session (20 questions, adaptive). It keeps working on the existing code path until it is finished.
- `adaptive/{key}` is no longer written by new sessions. It is only read, as the fallback for the starting level.
- `ChildDoc.settings.lastGradeId?`.

**Types:**
```
TopicLevelView = { gradeId, topicId, level: Level, reached: Level, score: number|null, inProgress: boolean, inProgressLevel: Level|null }
FinishResult   = { score, correct, total, played: Level|null, before: Level|null, after: Level|null, topicScore: number|null }
```

## Technical Approach
1. **Bands.** For a range `min..max` with `n = max-min+1` difficulties, split into 3 contiguous bands. Sizes are `floor(n/3)`, and the extra difficulties go to the outer bands first:
   - n=3: [1] [2] [3]
   - n=5: [1,2] [3] [4,5]
   - n=6: [1,2] [3,4] [5,6]

   This covers the whole range and skips nothing (spec M3).
2. **Start (`childStartSession({gradeId, topicId, level?})`).**
   - **Resume.** If an unfinished `sessions/{key}` exists, return it as today. That covers both legacy and new sessions, and the requested level is ignored (design flow 7).
   - **Choose the level.** Read `levels/{key}`. If it is missing, fall back to `adaptive/{key}`:
     - Adaptive topic: `level = reached = levelOfDifficulty(saved)`.
     - Otherwise: `0/0`.
     - Do not write anything yet.
   - **Validate.** If `level` was requested, it must be `<= reached`. Otherwise use the recommended level. Out of range → `400 bad_level`.
   - **Questions.**
     - Adaptive topic: `LESSON_LENGTH` questions. Split the 10 positions evenly across the band's difficulties in ascending order: with a 2-difficulty band, 5 at the lower and 5 at the higher. Use `withoutRepeatingPrompt` against the previous prompt to avoid back-to-back repeats.
     - Static-levels topic: `topic.levels[level].questions`. These are 10 already. If a topic ever has fewer than 3 levels, clamp to the last one.
   - **Save** `SessionDoc{ level, adaptive: topic.adaptive != null, difficulty: null, … }`.
   - **Return** `SessionView.level`.
3. **Answer.** For a doc with `level` defined: count only, with no regeneration and no `adaptive/` write, and `nextQuestion: null`. Legacy docs keep today's code.
4. **Finish (`childFinish`).**
   - Write the history entry, now with `level`.
   - For a new-style doc:
     - Load the levels doc, or the fallback from step 2.
     - Compute `after = nextLevel(rec, played, correct, total)`. The rule:
       - If `played < rec`, the result is `rec` (a replay never moves the recommendation).
       - If `played == rec`: score ≥80 → `min(2, rec+1)`; score ≤40 → `max(0, rec-1)`; anything else stays `rec`.
       - `played > rec` is impossible after validation.
     - Set `reached = max(reached, after)` and write `levels/{key}`.
   - For a legacy doc: write `levels/{key}` from its final difficulty using the same mapping.
   - **Topic score:** list the history, filter by key, and call `topicScore`. Legacy entries count as `round(100*correct/total)`.
   - Return `FinishResult`, with `before = rec`.
5. **`childTopics()`.**
   - Read with `list(levels)`, `list(adaptive)`, `list(sessions)` and `list(history)` once.
   - Build one `TopicLevelView` per `(grade, topic)` that has any record:
     - Fallback mapping for keys that are only in `adaptive/`.
     - The score comes from the history.
     - `inProgress` is true when a session exists with `answeredCount < questions.length`.
   - The client treats a missing key as "level 0, reached 0, no score".
   - This call is **not** part of the 30-second `childMe` poll. It runs on home mount, on return from the result screen and on grade change.
6. **Grade.**
   - `childSetSettings` accepts `lastGradeId` only when `gradeById` resolves it.
   - The client derives `currentGrade = gradeById(settings.lastGradeId ?? child.gradeId)`, with a fallback to `child.gradeId` if the id is unknown.
   - **Grade change:** update the UI optimistically, then call `childSetSettings({lastGradeId})`.
   - Starting a session uses `currentGrade.id`.
7. **Kids home UI.**
   - `TopicPicker` gets `gradeTabs` and `cardStatus`.
   - `cardStatus` shows:
     - Linked: `רמה {name}` plus `ציון {n}`, or `עוד לא תרגלת`.
     - Locked: nothing extra, because the existing 🔒 path stays.
   - Grade tabs: a `role="group"` with `aria-label="בחירת כיתה"`. Each button has `aria-pressed` and `aria-label="כיתה X"`.
8. **Level dialog.**
   - Opens on a card tap when `reached > 0 && !inProgress`. Otherwise start directly.
   - Native `<dialog>.showModal()`, which handles Esc and focus. A backdrop click closes it.
   - Radios use `disabled` for locked levels.
9. **Result.**
   - `LevelResult` picks its message from `(played, before, after, score)`, exactly per the design's copy table.
   - "לשיעור הבא" calls `start(topic, after)` directly, with no dialog.
10. **Parents.** `parentProgress` adds:
    - `tier`: from `levels/{key}`, else the mapped `adaptive/`, else `null`.
    - `score`: `topicScore` of that group.

    `ParentApp` renders the design §5 strings. `level` stays in the type for compatibility but is no longer rendered.
11. **Pace.**
    - `ChildApp` stops passing `paceLevel` and `onPaceLevelChange`.
    - The server keeps the `pace` field, which is used only by legacy sessions.
    - No change on the live site.

## Edge Cases
- **A session that was mid-way when the update deployed** (legacy, 20 questions): it resumes and finishes on the old path. Its finish seeds `levels/` from its difficulty. This is covered by the "has no `level`" branch.
- **First ever visit:** no `levels/` and no `adaptive/`. The topic shows `רמה קלה · עוד לא תרגלת`, a tap starts directly, and the first finish creates `levels/`.
- **Score exactly 80 or 40:** the boundaries are inclusive (spec: "8 ומעלה", "4 ומטה").
- **Hard at ≥80 and easy at ≤40:** the level stays, with the special messages from the design.
- **Grade with "בקרוב" (unreviewed) topics:** unchanged.
- **Unknown `lastGradeId`** (a grade removed in future): fall back to the registration grade.
- **Unlinked child:** grade tabs work, `childTopics` returns `[]` or whatever exists, and the cards stay locked.
- **Offline during finish:** the result screen still needs a result. On failure, show the score computed locally (`lessonScore`) and hide the level message, rather than inventing a level change. Hide the topic score too.
- **RTL:** no "x/y" strings anywhere. The parent's old `correct/total` LTR span is replaced (design §A11y).
- **Static-levels topic with an in-progress legacy session:** these were already 10 questions from `levels[0]`. They finish on the legacy path. Seed level 0.

## Risks / Tradeoffs
- **Within-lesson adaptivity is gone in the new apps.** This was decided by the user (spec M4). The generators' fine difficulty steps survive inside the bands.
- **`childTopics` lists the whole history** on every home load. That is fine at current scale. If it grows, store `recentScores` inside `levels/{key}` later. It is not done now because legacy history would then be missed.
- **`lastGradeId` lives in settings rather than its own endpoint.** This avoids a new route. Settings are already "child preferences on the server".
- **Shared components get optional props** instead of being forked. The live site's e2e suite guards the "absent → identical" promise (spec M9).

## Open Questions
None.

## Implementation Notes
Built as planned. The level logic is in `src/data/levels.ts`. The session and finish logic is in `src/cloud/server/service.ts`, plus the new `childTopics` and `GET /child/topics`. The kids-app screens are the new `src/cloud/LevelDialog.tsx` and `src/cloud/LevelResult.tsx`, plus optional props `gradeTabs`/`cardStatus` on `TopicPicker` and `titleBadge` on `Practice`. The parent rows are in `ParentApp.tsx`. Styles are in `src/cloud/cloud.css`, all with new class names.

Deviations:
- **Level dialog:** it is the same overlay pattern the parent app already uses (`.cloud-overlay` + `role="dialog"`, Esc and backdrop close, `autoFocus` on the recommended radio). It is not a native `<dialog>`, so it is consistent with the existing cloud screens. The behaviour is the same as planned.
- **Grade letters:** the row shows `{shortLabel}׳` (for example `א׳`), because `Grade.shortLabel` holds only the bare letter.
- **Parent topic row:** the old date at the end of the row was dropped, to match design §5 exactly. Dates stay in "תרגולים אחרונים".
- **`TopicLevelView` has no `inProgressLevel`.** Nothing reads it: a tap on an in-progress topic resumes without showing a level.
- **Tests:** two existing service tests assumed 20-question, mid-lesson-adaptive sessions, and were rewritten for 10 questions at a fixed level. New tests cover the level rule, a replay, `bad_level`, the fixed-levels topic, the old-progress mapping, the legacy session and `lastGradeId`. They are in `api/test/service.test.ts` and `api/test/levels.test.ts`: 25/25 pass.
