# עולם בתי ספר — Architecture

## Overview
`src/cloud/SchoolWorld.tsx` (from the mockup) replaces `TopicPicker` on the kids' home screen in `ChildApp`. `SchoolWorld`'s school sheet replaces `LevelDialog`. The server's `childTopics` also returns each topic's newest 5 lessons. Nothing shared with the live site changes.

## Affected Files / Components
| File | Change |
|---|---|
| `src/cloud/server/types.ts` | `TopicLevelView.recent: { at: string; level: LevelIndex \| null; score: number }[]` holds the newest 5 lessons of that topic, newest first. |
| `src/cloud/server/service.ts` | `childTopics` fills `recent` from the history it already lists. |
| `src/cloud/SchoolWorld.tsx` | Props for the real app: <ul><li>`greeting` replaces `name` in the header.</li><li>`onOpenSettings?`: ⚙️ shows when it is given.</li><li>`showProfessor`.</li><li>`WorldTopic.inProgress`.</li><li>`onStart(topicId, level \| null)`: `null` means resume, or the recommended level.</li></ul> A tap on an in-progress school calls `onStart(id, null)` without opening the sheet. When `celebrate` changes, the map scrolls the school into view. |
| `src/cloud/world.css` | The header gets a settings button. When the professor is hidden, the bottom padding goes. |
| `src/cloud/ChildApp.tsx` | Renders `SchoolWorld` instead of `TopicPicker` and `LevelDialog`. Maps `grade.topicSets` plus `topics` (the server view) to `WorldTopic`: state `soon` when not reviewed, `locked` when `locked`, else `open`. Keeps `celebrate` state: it is set from the `FinishResult` when `played === before && after > before`, when the child goes back home from the result screen. It is cleared on a grade change or a lesson start. The professor is hidden when locked, because the code panel sits there. `LockPanel` stays as it is. |
| `src/cloud/LevelDialog.tsx`, its CSS in `cloud.css` | Deleted, because nothing renders them any more. |
| `src/cloud/cloud.css` | Remove the `.level-dialog*` and `.level-option*` rules. The `.grade-tabs` and `.topic-level` rules are now unused by the cloud app, so remove them too. `TopicPicker` keeps its optional props for compatibility; they are harmless. |
| `previews/school-world/main.tsx` | Follows the new props. |
| `tests/cloud/*` | QA phase. |

## Data / State Changes
- `TopicLevelView.recent`: new, read-only, and derived from the history. There is no new storage.
- `ChildApp` state: `celebrate: { topicId; from: LevelIndex } | null`.

## Technical Approach
1. **Server.** In `childTopics`:
   - Take the entries for each key.
   - Sort them newest first and keep 5.
   - Map each to `{ at, level: e.level ?? null, score: lessonScore(e.correct, e.total) }`.
2. **ChildApp home render.** Call `<SchoolWorld …/>` with these props:
   - `greeting`: `שלום ${name}!`.
   - `avatarEmoji`.
   - `grades` tabs.
   - `gradeId: grade.id`.
   - `onGrade`: `chooseGrade`, which also clears `celebrate`.
   - `topics`: mapped as described above.
   - `onStart`: `(id, level) => start(topic, level ?? undefined)`.
   - `onOpenSettings`: when there are settings.
   - `showProfessor: !locked`.
   - `celebrate`.
3. **Result → home.** `LevelResult`'s `onHome` sets `celebrate` when the result was an upgrade at the played level, then sets the screen to `home` and reloads the topics. The map plays the CSS upgrade animation and the professor's line #1.
4. **Locked kid.** Every non-`soon` topic gets state `locked`, which draws the construction site, the label "נעול" and `disabled`. The existing spacer and `LockPanel` render under the world.

## Edge Cases
- **Topics view not loaded yet, or offline.** Every topic shows "רמה קלה · עוד לא ביקרת", as the cards did before.
- **`celebrate` for a topic in another grade.** It is cleared on a grade change.
- **In-progress lesson.** It resumes directly, the same as before.
- **Unknown grade art.** It falls back to the hut set (`SCHOOL_ART`).
- **Bundle size.** 12 themed images and 6 shared ones are about 750 KB of webp, loaded only by the kids' app. The live site does not import them.

## Risks / Tradeoffs
- **`LevelDialog` is deleted rather than kept.** The sheet covers its job (M3), and dead code would go stale.
- **The cloud suite selects the new elements.** It moves from `.topic-card` to `.world-school`, and from the dialog to the sheet. This is a deliberate spec change (M3 replaces the dialog), not a regression.

## Open Questions
None.

## Implementation Notes
Built as planned:
- `SchoolWorld` replaces `TopicPicker` and `LevelDialog` in `ChildApp`. `LevelDialog.tsx` is deleted, together with its CSS and the unused grade-row CSS.
- `childTopics` returns `recent`.

Deviations:
- **The pictures and topic signs moved to `src/cloud/worldArt.ts`.** The reason is the lint rule that a component file only exports components.
- **The header has two rows:**
  - first row: profile picture and "שלום {שם}!" on one side, ⚙️ on the other;
  - second row: the grades.

  On a 390px phone, one row left no room for the greeting.
- **The app's global button style (an offset pink shadow) is turned off inside `.world`.** It is on only for the start button and the grade buttons, which have shadows of their own.
- **Checked at phone size in the real kids' app:**
  - a child not linked yet;
  - the map;
  - the inside of a school;
  - going back to the map after a lesson that raised the level, where the building swaps and the professor's congratulation appears.

  None of these screens had any errors.

## Revision 2 — 2026-11-29
### Affected Files
- `src/cloud/SchoolWorld.tsx`:
  - each building is placed by its index from the bottom;
  - the path is built bottom-up, with no stub;
  - the page scrolls to the bottom on open and on a grade change;
  - the copy says "שיעור".
- `src/cloud/world.css`: buildings are centred without `transform`, and the pop-in keyframe only scales.
- `tests/cloud/school-world.spec.ts` and the other cloud specs: they follow the new copy and order (qa).

### Technical Approach
- **The sideways jump (R1).** `src/App.css` has a global `button:active { transform: translateY(5px) }`. It replaces the building's `transform: translateX(-50%)`, so on a touch the building shifts half its width.
  - Centre with `margin-left: -86px` instead (half of the 172px width). `transform` is then free for the press dip.
  - `world-pop` animates `transform: scale(0.6)` only, with the default `transform-origin` (centre).
- **Order (R2).**
  - Row of topic `i` = `n-1-i`, and `top = 40 + row*ROW`.
  - `xOf` keys on `i`, so the first topic stays on the right and the zigzag alternates up the map.
  - DOM order stays `i` ascending, so screen readers and Tab start at the first topic.
  - The `--i` stagger stays on `i`, so the bottom building pops in first.
- **Path (R5).**
  - Points are taken in topic order (bottom → top), with the same S-curves.
  - `M` starts at the first point: the old `M x y-120 L` stub is deleted.
  - With one topic, `d` is just `M x y`, which draws nothing visible.
- **Opens at the bottom (R3).**
  - A `useLayoutEffect` on `[gradeId, topics.length]` calls `window.scrollTo(0, document.documentElement.scrollHeight)` when `celebrate` is null.
  - If `celebrate` is set, the existing `scrollIntoView` on the upgraded school runs instead.
  - A layout effect avoids a visible jump from the top.
- **Copy (R4).** The professor's lines and the sheet's heading follow design.md Revision 2 verbatim.

- **R6, sticky header:**
  - `.world-top` was already `position: sticky`, but `.world` had `overflow-x: hidden`. That makes `.world` a scroll container, so the header never stuck to the window.
  - Change it to `overflow-x: clip`, which hides the overflow without creating a scroll container.
  - The header becomes one row without `flex-wrap`; the greeting gets `flex: 1` and an ellipsis.

### Edge Cases
- **Topics load after the first render.** `topics.length` is in the deps, so the page re-scrolls when they arrive.
- **The settings dialog and the sheet** are overlays: opening them does not change `gradeId`, so there is no re-scroll.
- **Back from a lesson without an upgrade:** SchoolWorld remounts, so it opens at the bottom (R3).

### Risks
- A long scroll on open.
  - This is accepted: the map is about 200px per topic.
  - Under reduced motion it stays instant, because `scrollTo` here is never smooth.

### Open Questions
None.

### Implementation Notes (Revision 2)
- Built as planned.
- **`School`** gets a `row` prop, `topics.length-1-i`. The path points use the same rows.
- **Scrolling:**
  - `useLayoutEffect` on `[gradeId, topics.length]` scrolls the window to the bottom.
  - With `celebrate` set, it does not scroll there, and the `scrollIntoView` on the upgraded building wins.
- **Centring:** `margin-left: -86px` replaces `translateX(-50%)`.
- **Checked on an iPhone 13 viewport** in `previews/school-world`:
  - The page opens at the bottom (scrollY = max).
  - The building x positions are unchanged under a forced `translateY(5px)` (the press).
  - The path ends at the top building.
- **Version:** 1.70.1, with a changelog entry.
- **R6:** `overflow-x: clip` on `.world`, and the header is one row.
  - It measures 52px on both iPhone 13 and SE.
  - Checked visually: the header stays at the top of the window when the map is scrolled to the bottom.
