import type { PaceLevel } from "./adaptivePace";
import type { ExplainAnimation } from "./explainAnimation";
import { grade1Topics } from "./grade1";
import { grade2Topics } from "./grade2";
import { grade3Topics } from "./grade3";
import { grade4Topics } from "./grade4";
import { grade5Topics } from "./grade5";
import { grade6Topics } from "./grade6";
import { grade7Topics } from "./grade7";
import { grade8Topics } from "./grade8";
import { level } from "./level";
import { GRADE1_MORE } from "./more/grade1More";
import { GRADE2_MORE } from "./more/grade2More";
import { GRADE3 } from "./more/grade3";
import { GRADE4 } from "./more/grade4";
import { GRADE5 } from "./more/grade5";
import { GRADE6_MORE } from "./more/grade6More";
import { GRADE7 } from "./more/grade7";
import { GRADE8_MORE } from "./more/grade8More";

export { level };

export interface Question {
  id: string;
  /** Must be one of the owning grade's `topics`. */
  topic: string;
  /** Shown as-is. Either a bare expression ("23 + 45") or a Hebrew word problem. */
  prompt: string;
  /**
   * Two hints, asked for before answering: the method stated generally, then the first
   * concrete step on the question's own numbers.
   *
   * A fixed pair rather than an array — the spec calls for exactly two, and a `string[]`
   * would push "not one, not three" out to a runtime check the compiler could have made.
   *
   * Required, now that all 330 questions carry hints. It was optional while the content
   * was being written topic by topic, and the moment that finished it stopped being
   * honest: optional means a new question with no hints compiles, and the child who meets
   * it gets no help. Required means the compiler refuses, and names the question — the
   * same reason `analogy` is required.
   */
  hints: readonly [string, string];
  answer: number;
  /**
   * Worked steps for questions that cannot be broken down by computing from operands —
   * word problems, equations, geometry. Bare arithmetic leaves this out and gets its
   * steps generated instead.
   */
  steps?: { label: string; math?: string }[];
  /**
   * One sentence tying the maths to something the student already knows, pitched at
   * their age. This is the part that makes a rule stick rather than sound arbitrary,
   * so every question carries one — except grade 8's collect-like-terms questions
   * ("כנסו איברים"), where the user decided (2026-12-10) an eighth-grader needs none.
   */
  analogy?: string;
  /**
   * Which kind of exercise this is — the unit a teacher teaches in. See `style.ts` for
   * the names and the grouping.
   *
   * Optional *here* and required at every declaration site that has been classified, via
   * `StyledQuestion` below. Required on this shared type would break the 360 questions in
   * grades 6 and 8 that no person has classified yet, and classifying them means writing
   * new questions, not guessing labels.
   *
   * The failure mode that matters — a new grade-1 question slipping in with no style — is
   * still impossible, because that file declares through `StyledQuestion`. When grades 6
   * and 8 are classified this moves onto `Question` and `StyledQuestion` goes away.
   */
  style?: string;
  /**
   * The explanation animation this question gets, set by the generator that wrote it — for
   * word problems and other prompts whose numbers can't be read back reliably. Absent means
   * explainAnimation.ts works it out from `style` and the prompt, as before. Still checked
   * against `answer` there: a wrong picture is dropped, never shown.
   */
  anim?: ExplainAnimation;
  /**
   * Marks a two-answer question ("מה גדול יותר, 6 או 2?"): the two numbers offered, in the
   * order the prompt names them. Present means the practice screen shows two buttons instead
   * of the number pad; absent (every other question) means the pad, exactly as before.
   * Declared explicitly rather than guessed from the wording, so a new question can't switch
   * interface by accident. `answer` must be one of the two — `content.spec.ts` checks it.
   * See docs/features/two-choice-buttons/.
   */
  choices?: readonly [number, number];
  /**
   * A question answered by tapping one of 2–4 labelled buttons instead of typing a number
   * (docs/features/choice-answers/): "<", "=", ">" for a comparison, "נכון" / "לא נכון", or a
   * set of options ("ריבוע", "3/4", "פירמידה"). `answer` is then the index of the right label.
   * Absent (every other question) means the number pad or `choices`, exactly as before.
   */
  options?: readonly string[];
  /**
   * For an `options` question only: the number its explanation picture ends on (the sum the
   * comparison is about, the quotient a "true or false" rests on). explainAnimation.ts checks
   * the picture against this instead of `answer`, which is just an index. Absent = no picture.
   */
  animValue?: number;
  /**
   * The answer as a fraction to type — numerator and denominator — for questions answered
   * with the number pad's fraction key (docs/features/all-grades-topics/). `answer` then
   * holds n / d only so numeric code never meets `undefined`; correctness is judged on the
   * fraction (answerCheck.ts): any equal fraction is right, unless `simplest` is set.
   */
  answerFraction?: readonly [number, number];
  /** A "צמצמו" question: an equal fraction that is not in lowest terms counts as wrong. */
  simplest?: boolean;
  /** The pad's extra key for this question: the fraction key or a minus key. Absent = ".". */
  pad?: "fraction" | "minus";
}

/**
 * A question whose style a person has decided.
 *
 * Grade 1 declares its content through this, so the compiler refuses a question with no
 * style and names it — the same reason `analogy` and `hints` are required. Optional would
 * make forgetting count as approval, and the content most likely to be forgotten is the
 * content nobody has looked at yet.
 */
export type StyledQuestion = Question & { style: string };

export interface Level {
  id: "easy" | "medium" | "hard";
  title: string;
  description: string;
  questions: Question[];
}

/**
 * A topic whose questions are built at runtime instead of written ahead of time — see
 * `adaptiveAdd100.ts` for the one topic that uses this today.
 *
 * `generate`/`nextDifficulty` take an explicit `difficulty` rather than owning it, so the
 * state lives where the rest of a practice session's state already lives (`App.tsx`), not
 * duplicated here. `rng` is threaded through `generate` so a test can seed it — without
 * that, "this pattern's numbers stay in range" could only ever be sampled, never proven.
 */
export interface AdaptiveConfig {
  generate: (difficulty: number, rng?: () => number) => Question;
  /**
   * Overrides `generate` only for the topic-lesson screen's one worked example per
   * difficulty tier (see `App.tsx`'s `lessonQuestions`) — absent (every adaptive topic but
   * one, today) means "use `generate`", exactly as before this field existed. Exists so a
   * topic whose lesson needs to reliably show a specific sibling pattern within a tier
   * (not whichever `generate` happens to `pick()`) can say so, without adding a
   * "force this pattern" parameter to `generate`'s signature that every other adaptive
   * topic would have to ignore. See docs/features/grade8-angles-congruence/
   * architecture.md, "עדכון ארכיטקטורה — סבב ג׳".
   */
  lessonExample?: (difficulty: number, rng?: () => number) => Question;
  minDifficulty: number;
  maxDifficulty: number;
  initialDifficulty: number;
  /** `streak` is the run just closed: positive for N consecutive correct, negative for
   *  N consecutive wrong. How many of each `pace` requires before difficulty actually
   *  moves is decided by `nextAdaptiveDifficulty` (adaptivePace.ts), not by this topic. */
  nextDifficulty: (current: number, wasCorrect: boolean, streak: number, pace: PaceLevel) => number;
  questionCount: number;
}

export interface Topic {
  id: string;
  title: string;
  /**
   * Has a person actually read this topic's content?
   *
   * Required, not optional, and that is the whole point: optional would make forgetting
   * count as approval — a new topic with no decision would arrive as `undefined` and any
   * reasonable check would treat it as fine. The content that most needs reading is
   * exactly the content nobody has read yet. Required means the compiler refuses a topic
   * whose status nobody decided, the same reason `hints` is required.
   */
  reviewed: boolean;
  levels: Level[];
  /**
   * Present only for a topic piloting runtime-generated questions instead of the three
   * written levels above — absent (every topic but one, today) means "levels", exactly as
   * before this field existed. `levels` is left in place even for the one topic that has
   * this set, deliberately: reverting the pilot is deleting one field, not restoring 30
   * deleted questions. See docs/features/adaptive-difficulty/architecture.md.
   */
  adaptive?: AdaptiveConfig;
}

/**
 * Every grade practises topic by topic.
 *
 * This was a discriminated union while grades 6 and 8 waited on their topic content,
 * so the compiler would point at every place that had to handle both shapes. That job is
 * done: with no grade left on mixed levels, a union of one is not a union, and keeping the
 * dead arm would only make every consumer carry a branch nothing can reach and no test can
 * cover.
 */
export type Grade = {
  id: string;
  label: string;
  /** A single glyph identifying the grade on a card — e.g. `"א"` — for a screen where a
   *  pre-reader has to tell grades apart at a glance, not just by the label text. */
  shortLabel: string;
  topics: string[];
  topicSets: Topic[];
};

export interface Student {
  id: string;
  name: string;
  /** This student's usual grade — shown on their card in `StudentPicker`. Every student
   *  can actually practise in any grade (see `grades`); this is a label, not a filter.
   *  Chosen once at creation time (see `src/data/userStore.ts`) — not editable today. */
  gradeId: string;
  /** Chosen avatar id (see avatars.ts). Optional: students saved before avatars existed
   *  have none and get a default derived from `id`. */
  avatar?: string;
}

const GRADE_1_TOPICS = [
  "מספרים עד 20",
  "חיבור עד 10",
  "חיסור עד 10",
  "חיבור וחיסור עד 20",
  "עשרות ויחידות",
  // docs/features/all-grades-topics — after the existing ones, in its order.
  ...GRADE1_MORE.map((d) => d.title),
];


// ---------------------------------------------------------------- כיתה א׳

const grade1: Grade = {
  id: "1",
  label: "כיתה א׳",
  shortLabel: "א",
  topics: GRADE_1_TOPICS,
  topicSets: grade1Topics,
};

// ---------------------------------------------------------------- כיתה ב׳

const GRADE_2_TOPICS = [
  "חיבור עד 100",
  "חיסור עד 100",
  "כפל וחילוק",
  "צורות וגופים",
  "שעון וזמן",
  "מדידות וכסף",
  "חצי ורבע",
  "בעיות מילוליות עד 100",
  "זוגי, אי-זוגי וסדרות",
  ...GRADE2_MORE.map((d) => d.title),
];

const grade2: Grade = {
  id: "2",
  label: "כיתה ב׳",
  shortLabel: "ב",
  topics: GRADE_2_TOPICS,
  topicSets: grade2Topics,
};

// ---------------------------------------------------------------- כיתות ג׳, ד׳, ה׳
// New grades of docs/features/all-grades-topics: every topic from its generator.

const grade3: Grade = { id: "3", label: "כיתה ג׳", shortLabel: "ג", topics: GRADE3.map((d) => d.title), topicSets: grade3Topics };
const grade4: Grade = { id: "4", label: "כיתה ד׳", shortLabel: "ד", topics: GRADE4.map((d) => d.title), topicSets: grade4Topics };
const grade5: Grade = { id: "5", label: "כיתה ה׳", shortLabel: "ה", topics: GRADE5.map((d) => d.title), topicSets: grade5Topics };

// ---------------------------------------------------------------- כיתה ו׳

const GRADE_6_TOPICS = [
  "שברים פשוטים",
  "שברים עשרוניים",
  "אחוזים",
  "יחס ופרופורציה",
  "שטח והיקף",
  "ממוצע",
  ...GRADE6_MORE.map((d) => d.title),
];

const grade6: Grade = {
  id: "6",
  label: "כיתה ו׳",
  shortLabel: "ו",
  topics: GRADE_6_TOPICS,
  topicSets: grade6Topics,
};

// ---------------------------------------------------------------- כיתה ז׳

const grade7: Grade = { id: "7", label: "כיתה ז׳", shortLabel: "ז", topics: GRADE7.map((d) => d.title), topicSets: grade7Topics };

// ---------------------------------------------------------------- כיתה ח׳

const GRADE_8_TOPICS = [
  "ביטויים אלגבריים",
  "משוואות",
  "חזקות ושורשים",
  "משפט פיתגורס",
  "זוויות וחפיפת משולשים",
  "פונקציה קווית",
  "בעיות מילוליות",
  ...GRADE8_MORE.map((d) => d.title),
];

const grade8: Grade = {
  id: "8",
  label: "כיתה ח׳",
  shortLabel: "ח",
  topics: GRADE_8_TOPICS,
  topicSets: grade8Topics,
};

export const grades: Grade[] = [grade1, grade2, grade3, grade4, grade5, grade6, grade7, grade8];

export function gradeById(id: string): Grade {
  const grade = grades.find((g) => g.id === id);
  if (!grade) throw new Error(`No grade "${id}"`);
  return grade;
}

/**
 * Word problems must render RTL and bare expressions LTR. Getting this backwards is how
 * "2 + 3 =" once shipped reversed, so the direction follows the content rather than a
 * blanket rule on the container.
 */
export function isHebrewPrompt(prompt: string): boolean {
  return /[֐-׿]/.test(prompt);
}

export interface PromptSegment {
  kind: "text" | "math";
  value: string;
}

/**
 * Splits a prompt on `backticks` into Hebrew prose and algebraic runs.
 *
 * An expression sitting inside an RTL sentence gets mangled by the bidi algorithm —
 * "3(x + 2)" renders as "3)2 + x(", with the brackets mirrored and the terms reordered.
 * Marking the maths lets each run be isolated in its own LTR element, which is the only
 * reliable fix; no amount of styling on the surrounding paragraph corrects it.
 */
export function promptSegments(prompt: string): PromptSegment[] {
  return prompt
    .split(/`([^`]*)`/)
    .map((value, i): PromptSegment => ({ kind: i % 2 === 1 ? "math" : "text", value }))
    .filter((segment) => segment.value !== "");
}

/**
 * Bare arithmetic ("23 + 45") has no "=" of its own, so the box needs one to show the
 * student where the answer goes. An equation ("x + 11 = 22") already carries one —
 * appending another produced a visible "x + 11 = 22 =" for every question in משוואות.
 */
export function promptWithEquals(prompt: string): string {
  return prompt.includes("=") ? prompt : `${prompt} =`;
}
