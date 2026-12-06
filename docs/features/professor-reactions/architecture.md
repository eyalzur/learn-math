# The professor reacts in practice and on a level-up — Architecture

## Overview
The shared `Practice` screen gets an optional render slot for a reaction; only the kids' app fills it,
with a new `ProfessorReaction` built on the existing `Professor` component (new moods from a second
pose sheet). The map swaps its static professor image for the animated `Professor` when it celebrates.

## Affected Files / Components
- `src/components/Practice.tsx` — optional prop `reaction?: (correct, questionIndex) => ReactNode`,
  rendered under the answer line once right/wrong is decided. Absent in the old app → unchanged.
- `src/cloud/ProfessorReaction.tsx` (new) — `reactionFor(correct, index)` picks pose + line from two
  fixed lists by the question's position; renders a small `Professor` + bubble, `aria-hidden`.
- `src/cloud/Professor.tsx`, `professor.css` — moods thumbs, clap, dance, point, shrug, facepalm, itsok,
  levelup; pop-in + bob/droop/hop motion; reduced motion = still.
- `src/assets/world/professor/{thumbs,clap,dance,point,shrug,facepalm,itsok,star}.webp` — cut from
  `assets/ai-art/gemini/professor/poses-2.jpg` onto the same 344×358 canvas and baseline as sheet 1.
- `src/cloud/ChildApp.tsx` — passes `reaction`.
- `src/cloud/SchoolWorld.tsx`, `world.css` — on `celebrate`: `<Professor mood="levelup">` instead of the
  waving image, and a "עלית רמה! 🎉" title in the bubble.
- `tests/cloud/professor-reactions.spec.ts` (new), `tests/cloud/school-world.spec.ts` (M5 text + jump).

## Data / State Changes
None. Pose and line are derived from the question index; no state, nothing stored.

## Technical Approach
A render-prop keeps `Practice` free of cloud imports (no circular dependency, old app untouched). The
`Professor` gets a `key` per question+mood so each reaction pops in afresh.

## Edge Cases
- Wrong answer with a diagnosis conversation: the reaction shows with the feedback right away.
- Resumed lesson: index continues from the saved position, so the rotation continues too.
- Reduced motion: `.prof { animation: none !important }` covers every new mood.

## Risks / Tradeoffs
Deterministic rotation (by index) rather than random: neighbours never repeat and tests are stable; the
price is the same lesson position always gets the same reaction.

## Open Questions
None.

## Implementation Notes
Built as planned; the preview (previews/professor-reactions/) uses the same components.
