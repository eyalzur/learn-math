# כל הנושאים החדשים — כיתות א׳ עד ח׳ — Architecture

## Overview
The 57 topics already exist as generators (`src/data/more/`, one `TopicDef` per topic)
with their animations (`src/data/moreAnim.ts`, `src/components/explain-anim/more/`).

Wiring them in has four parts:
- **Topics:** one function turns a `TopicDef` into a `Topic` (adaptive config + three
  written levels).
- **Grades:** four new grade files and four new `Grade` objects in `curriculum.ts`.
- **Pad:** the number pad learns two optional keys, fraction and minus, chosen per question.
- **Answer check:** learns fractions (equivalence, and "simplest" for simplify questions).

## Affected Files / Components

### New files
- **`src/data/more/topicOf.ts`** — `topicOf(def)` builds a `Topic`:
  - id and title from the def, `reviewed: true`;
  - `adaptive` uses the existing pattern (min 1, max 3, initial 1, `nextAdaptiveDifficulty`,
    20 questions);
  - `levels` easy / medium / hard come from `writtenQuestions(def, tier)`.
- **`src/data/more/written.ts`** — `writtenQuestions(def, tier)`: 10 questions from the
  tier's generator with a fixed seed. Distinct prompts, ids `g<grade>-<topic>-<e|m|h><n>`.
  Memoised. See "Risks" for why this isn't pasted into source.
- **`src/data/grade3.ts`, `grade4.ts`, `grade5.ts`, `grade7.ts`** — `gradeNTopics = GRADEN.map(topicOf)`.
- **`src/data/answerCheck.ts`** — pure functions:
  - `parseTyped("7/8" | "−3" | "2.5")` → `{ value, frac? }`;
  - `judge(question, typed)` → `"right" | "wrong" | "notSimplest"`;
  - `answerText(question)` → `"7/8"` / `"−3"` / `"2.5"` for the feedback line.
- **`tests/unit/allGradesTopics.test.ts`** — the generator sweep and the frozen-levels
  snapshot (see QA).
- **`tests/unit/__snapshots__/more-levels.json`** — the written levels pinned as
  `id → prompt | answer`.

### Modified files
- **`src/data/more/kit.ts`**
  - `QDef` gains optional `frac?: [n, d]` (the answer as a fraction) and
    `simplest?: true`.
  - `TopicDef` gains optional `pad?: "fraction" | "minus"`.
  - `generatorOf` copies these onto the `Question` (`answerFraction`, `simplest`, `pad`).
- **`src/data/more/grade4.ts`, `grade5.ts`, `grade6More.ts`** — fraction topics set
  `pad: "fraction"`. Their questions are rewritten to ask for the whole fraction where the
  denominator used to be given:
  - `1/4 + 5/8 = ?`
  - "צמצמו עד הסוף: `6/8`"
  - "מה גדול יותר … כתבו את הגדול"

  They then carry `frac` (and `simplest` for simplify). The animation stays the same kind.
  `validMore` compares the animation's result to the numerator, so the rewritten questions
  pass `answer: n/d` and keep the animation check on `frac[0]` (see Data changes). Grade 3
  is untouched.
- **`src/data/more/grade7.ts`, `grade8More.ts`** — topics with negative answers set
  `pad: "minus"`: g7-neg, g7-signed, g7-coord, g8-system, g8-ineq.
- **`src/data/curriculum.ts`**
  - `Question` gains `answerFraction?: readonly [number, number]`, `simplest?: boolean`
    and `pad?: "fraction" | "minus"`.
  - `GRADE_1/2/6/8_TOPICS` get the new titles appended.
  - New `GRADE_3/4/5/7_TOPICS`, and `grade3/4/5/7` objects with labels "כיתה ג׳"… and
    shortLabels ג/ד/ה/ז.
  - `grades` becomes `[1, 2, 3, 4, 5, 6, 7, 8]`.
- **`src/data/grade1.ts`, `grade2.ts`, `grade6.ts`, `grade8.ts`** — append
  `...GRADEn_MORE.map(topicOf)` to the exported topic arrays.
- **`src/data/style.ts`** — `STYLE_META` gets one entry per new style id: title = topic
  title, one style per topic, as grade 2 did.
- **`src/data/explainAnimation.ts`** — the check uses `q.answerFraction?.[0] ?? q.answer`
  for the frac kinds that draw a numerator. Every other kind is unchanged.
- **`src/components/NumberPad.tsx`** — new prop `extraKey?: "decimal" | "fraction" | "minus"`,
  default `"decimal"`. The slot left of 0 renders "." / the fraction icon / "−", with the
  aria-labels from design.md.
- **`src/components/Practice.tsx`**
  - **Pad:** passes `extraKey` from `question.pad` and handles the keys:
    - fraction — only after a numerator, once;
    - minus — only as the first character;
    - backspace — removes the "/" when the denominator is empty.
  - **Answer field:** shows a stacked fraction while the typed answer contains "/".
  - **Check:** `checkAnswer` uses `judge`:
    - `notSimplest` → wrong, with the copy "נכון, אבל אפשר לצמצם עוד";
    - empty denominator → the "חסר המכנה" copy, and nothing is recorded.
  - **Feedback:** the line uses `answerText`.
  - **Physical keyboard:** "/" and "-" behave like the keys.
- **`src/App.css`**
  - `.grade-card-3/4/5/7 .grade-card-letter` colours;
  - the stacked answer box (`.answer-frac`);
  - the fraction-key icon size.
- **`src/data/diagnose.ts`** — returns `null` (no diagnosis) for questions with
  `answerFraction`, so no misleading hint is built from a decimal.
- **`scripts/nikud/build.tsx`** — no code change. It reads every grade-1/2 topic from
  `grades`, so re-running it covers the new topics. `src/data/nikudData.ts` is regenerated.
- **`src/components/explain-anim/more/kit.tsx`** — colour and helper constants move to
  `more/theme.ts`, so the component file exports only components (clears the
  `only-export-components` lint warnings).
- **Docs/version:** `package.json` version (`bump:feature`) and the changelog entry.

## Data / State Changes
- **`Question`:**
  - `answerFraction?: readonly [number, number]` — present iff the answer is meant to be
    typed as a fraction.
  - `answer` stays the numeric value, `n / d`, for anything that sorts or compares numbers.
  - `simplest?: boolean` — only on simplify questions.
  - `pad?: "fraction" | "minus"` — which extra key the pad shows. Absent = ".", exactly as
    today.
- **The typed answer string** may now hold "7/8" or "−3" (stored as "-3"). No new React
  state: the stacked display is derived from the string.
- **Progress and history:** unchanged. They record correct/wrong per question id; new ids
  are new keys. Topic titles are unique across the app: the new titles were checked against
  the existing ones, and the closest pairs differ ("חזקות" vs "חזקות ושורשים", "ביטויים
  אלגבריים ראשונים" vs "ביטויים אלגבריים"). A unit test asserts uniqueness.

## Technical Approach
1. **`topicOf` + `written`:** a written level is "the first 10 distinct questions the
   tier's generator produces from seed `hash(def.id) + tier`".
   - The questions are generated on first access to `topic.levels[i].questions`, through a
     memoised getter.
   - `level()` is called with the generated array once, at module load of the grade file.
     That is cheap: 57 × 30 questions ≈ a few milliseconds.
   - The unit-test snapshot pins every written question. Any generator change that would
     alter a frozen question fails the test, and re-freezing becomes a deliberate act:
     update the snapshot.
2. **Grades:** `curriculum.ts` imports `grade3Topics`… exactly like the existing four.
   Grade files import from `./more/*` and `./level`, never from `curriculum.ts` at runtime
   (the known circular-import white screen). `more/kit.ts` already imports only types from
   `curriculum`.
3. **Pad and check:** `parseTyped` normalises "−" to "-". It accepts `^-?\d+(\.\d+)?$` or
   `^\d+/\d+$`. `judge`:
   - **Question with `answerFraction [n, d]`:**
     - a typed fraction `a/b` is right iff `a·d = n·b` and `b > 0`;
     - when `simplest` is set and `gcd(a, b) > 1`, the result is `notSimplest`;
     - a typed whole number `k` is right iff `k·d = n` (the answer may be a whole number,
       e.g. `6/1`).
   - **Any other question:** compare numbers as today, with a 1e-9 tolerance for decimals.
4. **Answers that are fractions in the new topics** carry `frac`, so `answer` is never
   compared as a rounded float.
5. **Animations:** nothing new. The two prototype changes already made (lengths units,
   cubeStory) are part of `moreAnim.ts`.
6. **Nikud:** run `npx tsx scripts/nikud/build.tsx` after the grade-1/2 wiring. It only
   sends the app's own template text to Dicta (an existing, approved flow), and the cache
   makes reruns offline.
7. **Grade-card colours:** pick from the existing palette in `index.css`. Nothing new to
   decide.

## Edge Cases
- **Fraction key:**
  - before a numerator, or a second "/" → ignored;
  - "7/" checked → "חסר המכנה" message, no attempt recorded;
  - denominator 0 → treated as an incomplete answer (same message).
- **Minus:**
  - minus pressed after digits → ignored;
  - "−" alone checked → nothing happens (the check button stays disabled, like an empty
    input).
- **Mixed form:** a question whose fraction answer is a whole number (`12/4`) — typing
  "3" is right.
- **Decimal answers in grade 5–8 topics** keep the "." key (no `pad`). No topic needs both
  "." and "−" (sampled: negatives only in g7-neg, g7-signed, g7-coord, g8-system,
  g8-ineq; decimals in none of those).
- **The two-choice buttons path (`choices`)** is untouched. New topics do not use it.
- **WebKit Hebrew in SVG:** already handled (`.na-he`, `letter-spacing: 0`).
- **RTL:** the stacked answer box is `direction: ltr`. Math in captions is LRI/PDI-wrapped
  (the checker enforces it).
- **Old saved sessions** that resume into an existing topic: unchanged, since new fields
  are optional.

## Risks / Tradeoffs
- **Written levels generated from a seed, not pasted as literals** (grade 2 pasted 120).
  At 57 topics × 30 questions ≈ 1,700 objects with animations, pasting would add roughly
  1 MB of source to the main bundle (today 572 KB). Generating with a fixed seed gives the
  same 10 questions every time. The snapshot test makes them exactly as frozen as literals
  for review purposes: a change cannot slip in silently.
- **One style per new topic** (no sub-styles). The style picker therefore shows nothing new
  inside these topics. Same choice as grade 2.
- **`answer` as `n/d` float** for fraction questions. Kept only so existing numeric code
  (sorting, `diagnose` guards) never sees `undefined`. Correctness never uses it for those
  questions.
- **Bundle:** generators and scenes add ~150 KB minified. To be measured in
  implementation; acceptable for one main chunk. Lazy-loading per grade is possible later.
- **Not done:** mixed numbers as a typed answer (out of scope), and the fraction key in
  grade 3 (out of scope).

## Open Questions
None.

## Implementation Notes
Built as planned, with these differences:
- **Written levels live in `src/data/more/topicOf.ts`** (`writtenQuestions`), not a separate
  `written.ts`. A small seeded generator (Park–Miller) from `hash(def.id)` and the tier
  gives the same 10 distinct prompts every time. The ids are `<def.id>-<e|m|h><n>` (e.g.
  `g4-fraceq-e1`): the def id already carries the grade. They are generated once, at
  module load, not through a memoised getter (57 × 30 questions — cheap).
- **Animation check for fraction answers goes by value**, not by `answerFraction[0]`.
  The pictures count in their own denominator (6/8 → 3/4 ends on 3 quarters; 3/4 vs 5/8
  ends on 6 eighths), so `explainAnimation` checks `result × d = n × moreDen(anim)`.
  `moreDen` is new in `moreAnim.ts`.
- **No diagnosis for fraction questions** is decided in `Practice.submitAnswer`
  (`!question.answerFraction`), not inside `diagnose.ts`. Same effect, one line, next to
  where the answer is judged.
- **Physical keyboard "/" and "-":** not added. The answer field is read-only and the app
  takes no typed digits from a physical keyboard at all (only Enter), so the new keys
  follow the existing rule: the on-screen pad is the only way to type.
- **`kit.tsx` constants were not moved to `theme.ts`.** The same `only-export-components`
  warning is on every existing scene file (`scenes.tsx`, `clockScenes.tsx`, `CubeRow.tsx`,
  …). Lint passes (warnings only), and splitting one file alone would not change that.
- **Math-only prompts lose their backticks** in `generatorOf`. Practice shows a prompt
  with no Hebrew as it is, left to right (only Hebrew prompts go through the backtick
  splitter), so `4/5 + 1/5 = ?` showed its backticks in the real app. Found in the WebKit
  walk-through, not in the preview (which rendered them itself).
- **Grade 4 "same denominator" addition** now keeps the sum below one whole (it could be
  `4/5 + 1/5 = 5/5`).
- **Prompts of the rewritten fraction questions:** `4/7 + 1/7 = ?`, `צמצמו עד הסוף: 6/8`,
  `כתבו כשבר אחד: 2 1/3`, "מה גדול יותר: … כתבו את השבר הגדול.", and the grade-5 word
  problem without "כתבו את המונה".
- **Feedback line** wraps the answer in `<bdi dir="ltr">`, so "−2" and "7/8" read right
  inside the Hebrew sentence.
- **Bundle:** main chunk 645 KB (was 572 KB), +73 KB.
- **Nikud:** `scripts/nikud/build.tsx` re-run: 2,278 templates, 621 new.
- **Verified in the real app** (dev server, WebKit, 390×844): 8 grade cards on the home
  screen; grade 4 fraction topic with the fraction key, stacked answer and dashed
  denominator box; a wrong answer shows "לא נכון. התשובה היא 5/7" and the animation;
  grade 7 negatives with the minus key, "−4", and "התשובה היא −2".
