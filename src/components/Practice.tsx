import type { CSSProperties, ReactNode } from "react";
import type { Lesson } from "../data/style";
import { useEffect, useRef, useState } from "react";
import { isHebrewPrompt, promptWithEquals } from "../data/curriculum";
import type { Diagnosis } from "../data/diagnose";
import { diagnose } from "../data/diagnose";
import { answerText, judge, missingDenominator, parseTyped } from "../data/answerCheck";
import { buildExplanation, explanationSpeechParts } from "../data/questionExplanation";
import { quantityDots } from "../data/quantityDots";
import { isAutoReadPromptSuppressed, suppressAutoReadPrompt } from "../data/preferences";
import { AngleShape } from "./AngleShape";
import { AutoReadPrompt } from "./AutoReadPrompt";
import { ClockFace } from "./ClockFace";
import { NumberPad } from "./NumberPad";
import { ChoiceButtons } from "./ChoiceButtons";
import { QuantityDots } from "./QuantityDots";
import { QuestionExplanation } from "./QuestionExplanation";
import { QuestionScreenTemplate } from "./QuestionScreenTemplate";
import { PromptLines } from "./PromptLines";
import { segmented } from "./segmented";
import { mathToWords, primeVoices, speak, speechParts, speechSupported, stopSpeaking } from "../data/speech";

/** Which box is talking. One engine, three speak buttons — a boolean would light up "stop"
 *  on all of them while only one is being read. */
type SpeakingBox = "question" | "diagnosis" | "explanation" | null;

interface PracticeProps {
  /**
   * What is being practised: a difficulty level, or a lesson on one style of exercise.
   * Both are just a title and a list of questions, so this screen never learns which.
   */
  lesson: Lesson;
  onFinish: (correctCount: number) => void;
  onExit: () => void;
  /** This student has every new question read to them without asking. */
  readAloud: boolean;
  /** Whether the explanation after a wrong answer ends with the 💡 analogy (on screen and read
   *  aloud). Absent: shown. docs/features/analogy-setting. */
  showAnalogy?: boolean;
  /** Whose preferences `readAloud` above belongs to — needed to read/write the
   *  "stop auto-read-aloud?" ask's own per-student suppression window (see
   *  `preferences.ts`'s `isAutoReadPromptSuppressed`/`suppressAutoReadPrompt`). */
  studentId: string;
  /** Turns `readAloud` off for this student when they answer "כן, כבו" to the
   *  "stop auto-read-aloud?" ask. Routed through the caller (not a direct
   *  `setReadAloud` call here) because only it can also refresh the `readAloud` prop
   *  this component receives — see docs/features/ask-before-disabling-autoread/
   *  architecture.md. */
  onDisableReadAloud: () => void;
  /** Fires once per question, right after right/wrong is decided — before the child even
   *  sees the feedback or explanation. Always supplied (every lesson, not only adaptive
   *  ones) — see docs/features/resume-interrupted-practice/architecture.md: the caller
   *  uses this to persist exactly how far into the run the student has gotten, so leaving
   *  mid-practice and coming back resumes at the same question. `answeredCount` and
   *  `correctCount` are the run's totals *including* this answer. */
  onAnswered: (correct: boolean, progress: { answeredCount: number; correctCount: number }) => void;
  /** Where to start — a resumed run's saved position, or `0`/`0` for a fresh one (the
   *  default). See docs/features/resume-interrupted-practice/architecture.md. */
  initialIndex?: number;
  initialCorrectCount?: number;
  /** A small label beside the title — the lesson's level in the two-app version (see
   *  docs/features/cloud-levels-and-grades/). Absent → the title alone, exactly as before. */
  titleBadge?: { text: string; tone: "easy" | "medium" | "hard" };
  /** Shown right after right/wrong is decided, under the answer line — the professor's reaction in
   *  the two-app version (docs/features/professor-reactions/). Absent → nothing, exactly as before. */
  reaction?: (correct: boolean, questionIndex: number) => ReactNode;
  /** The kids' app (docs/features/kids-practice-result-design): "הבא" and the professor's reaction sit in
   *  one dock fixed to the bottom of the screen, and the explanation scrolls above it. Absent → as before. */
  dock?: boolean;
  /** After a wrong answer, start the explanation's animation by itself this many ms after it
   *  appears (the two-app version). Absent → it waits for "הראו לי", as before. */
  autoPlayExplanationMs?: number;
}

/** One burst-star particle's randomized path — picked once per correct answer in
 *  checkAnswer(), not in render, so StrictMode's double-render can't roll the dice
 *  twice and the spray stays the one the student actually sees. */
interface BurstStar {
  emoji: string;
  dx: number;
  dy: number;
  rot: number;
  dur: number;
  size: number;
  delay: number;
}

const BURST_EMOJI = ["⭐", "✨", "⭐", "✨", "⭐"];

/** A fresh random spray, scattered to both sides and mostly downward — approved
 *  live against a preview artifact (2026-11-24) after a "לצדדים, רנדומלי" revision,
 *  so no two correct answers look exactly the same. */
function randomBurst(): BurstStar[] {
  const count = 6 + Math.floor(Math.random() * 2); // 6-7
  return Array.from({ length: count }, (_, i) => ({
    emoji: BURST_EMOJI[i % BURST_EMOJI.length],
    dx: -140 + Math.random() * 240, // -140..100: both sides, left-heavy
    dy: -20 + Math.random() * 140, // mostly downward, a touch of lift
    rot: -40 + Math.random() * 260,
    dur: 0.75 + Math.random() * 0.35,
    size: 14 + Math.random() * 14,
    delay: Math.random() * 0.1,
  }));
}

export function Practice({
  lesson,
  onFinish,
  onExit,
  readAloud,
  showAnalogy = true,
  studentId,
  onDisableReadAloud,
  onAnswered,
  initialIndex = 0,
  initialCorrectCount = 0,
  titleBadge,
  reaction,
  dock = false,
  autoPlayExplanationMs,
}: PracticeProps) {
  const [index, setIndex] = useState(initialIndex);
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null);
  const [burst, setBurst] = useState<BurstStar[]>([]);
  const [correctCount, setCorrectCount] = useState(initialCorrectCount);
  const [speakingBox, setSpeakingBox] = useState<SpeakingBox>(null);
  /** Shows the "stop auto-read-aloud?" ask (see `AutoReadPrompt`) right after the student
   *  manually stops a question/hint reading before it finished — see `toggleSpeech` below.
   *  Local only: never persisted, and reset to `false` by every handler below that
   *  represents "the student kept practicing without answering" (design.md's
   *  "ננטש בלי תשובה" state). */
  const [showAutoReadPrompt, setShowAutoReadPrompt] = useState(false);
  /** How many hints the student has asked for: 0, 1 or 2. A counter rather than two
   *  flags — the second is unreachable without the first, and one number resets in one
   *  line when the question changes. */
  const [hintsShown, setHintsShown] = useState(0);
  /** The student's typed final answer, not yet checked. */
  const [answerInput, setAnswerInput] = useState("");
  /** A short note under the answer field that is not a judgement: "חסר המכנה…" before
   *  checking, or "נכון, אבל אפשר לצמצם עוד" after (docs/features/all-grades-topics/). */
  const [answerNote, setAnswerNote] = useState<string | null>(null);
  /** For a two-answer question: which of the two buttons was tapped (docs/features/two-choice-buttons/). */
  const [chosen, setChosen] = useState<number | null>(null);

  /** What the wrong answer says about the thinking behind it, when anything does. */
  const [diagnosis, setDiagnosis] = useState<Diagnosis | null>(null);
  const [followUpInput, setFollowUpInput] = useState("");
  const [followUpResult, setFollowUpResult] = useState<"right" | "wrong" | null>(null);
  const [askedToSee, setAskedToSee] = useState(false);

  // Voices load asynchronously, so warm the list before the first press.
  useEffect(primeVoices, []);
  // Leaving mid-sentence must not leave a voice talking over the next screen.
  useEffect(() => stopSpeaking, []);

  const question = lesson.questions[index];
  const isLast = index === lesson.questions.length - 1;
  const isWordProblem = isHebrewPrompt(question.prompt);
  /** Every diagram/explanation extractor for this question, computed once — see
   *  questionExplanation.ts. The lesson screen (docs/features/topic-lesson) builds the
   *  identical bundle for the same question, off the same function. */
  const built = buildExplanation(question);
  const bundle =
    showAnalogy || !built.explanation ? built : { ...built, explanation: { ...built.explanation, analogy: undefined } };
  const { explanation } = bundle;
  /** Shown proactively above the problem, not gated behind a hint — null for anything
   *  but a small bare addition/subtraction expression. See quantityDots.ts. */
  const dots = quantityDots(question);

  /**
   * What has already been read out on its own, so it is never read twice.
   *
   * Not defensive clutter: StrictMode runs effects twice on purpose, and it caught this —
   * the question was spoken two times over. A remount would have done the same in
   * production. Recording what was said is what makes "read each new question once" true
   * rather than approximately true.
   */
  const autoSpoken = useRef<string | null>(null);

  // A new question reads itself when this student asked for that. Keyed on the question's
  // id rather than the object: every keystroke in the answer field is a render, and a
  // dependency on the object would restart the sentence on each one.
  useEffect(() => {
    if (!readAloud || !speechSupported()) return;
    const key = `q:${question.id}`;
    if (autoSpoken.current === key) return;
    autoSpoken.current = key;
    stopSpeaking();
    setSpeakingBox("question");
    speak(questionParts(), () => setSpeakingBox(null));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [question.id, readAloud]);

  // A hint that appears is text too, and a child who cannot read cannot use it. Only the
  // newly opened one is spoken, not the whole list from the top.
  useEffect(() => {
    if (!readAloud || hintsShown === 0 || !speechSupported()) return;
    const hint = question.hints[hintsShown - 1];
    const key = `h:${question.id}:${hintsShown}`;
    if (autoSpoken.current === key) return;
    autoSpoken.current = key;
    stopSpeaking();
    setSpeakingBox("question");
    speak(speechParts([hint]), () => setSpeakingBox(null));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hintsShown]);

  // A correct answer moves on by itself — no extra tap. Scheduled from an effect, not from
  // inside checkAnswer() directly, so `next()` here closes over the *already-updated*
  // correctCount (checkAnswer's own closure still has the pre-increment value at the point
  // it calls setCorrectCount — see docs/features/scored-answer-practice/architecture.md).
  useEffect(() => {
    if (feedback !== "correct") return;
    // Long enough for the celebration (burst + text pop, under 1s) to actually finish
    // and sit on screen for a moment, not just flash past — reported live as too quick
    // at the old 700ms.
    const timer = setTimeout(() => next(), 2000);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [feedback]);

  /**
   * Whether the correct answer and the worked explanation are on screen yet.
   *
   * Derived rather than stored: it is already fully determined by how the conversation
   * ended, and a second copy of the same fact is how a screen starts contradicting
   * itself. With no diagnosis there is no conversation to wait for, so it is true at once
   * — that branch is the untouched, pre-existing screen. Same for a diagnosis with no
   * `followUp` (the off-by-one patterns): there is no conversation to wait for either, so
   * this reveals immediately instead of gating on an interaction that never happens.
   */
  const revealed =
    diagnosis === null || diagnosis.followUp === undefined || followUpResult !== null || askedToSee;

  /**
   * The question, plus any hints already opened, as spoken units.
   *
   * A bare expression prompt ("12 + 5") carries no Hebrew and is converted whole; a word
   * problem is already split into text and arithmetic runs, and only the runs need
   * turning into words.
   */
  function questionParts(): string[] {
    const prompt = isWordProblem ? question.prompt : `\`${question.prompt}\``;
    // A tap-to-answer question reads its buttons too, so a child who cannot read yet hears
    // what to choose from (docs/features/choice-answers/). Signs are said in words.
    const said: Record<string, string> = { "<": "קטן מ", ">": "גדול מ", "=": "שווה" };
    const options = question.options ? [question.options.map((o) => said[o] ?? (/[\u0590-\u05FF]/.test(o) ? o : `\`${o}\``)).join(", או ")] : [];
    return speechParts([prompt, ...options, ...question.hints.slice(0, hintsShown)]);
  }

  /** A typed answer, checked. The number pad's "בדיקה" and a physical Enter both land here. */
  function checkAnswer() {
    const trimmed = answerInput.trim();
    if (trimmed === "") return;
    if (missingDenominator(trimmed)) {
      setAnswerNote("חסר המכנה — הקלידו את המספר שמתחת לקו.");
      return;
    }
    const typed = parseTyped(trimmed);
    if (!typed) return;
    const verdict = judge(question, typed);
    setAnswerNote(verdict === "notSimplest" ? "נכון, אבל אפשר לצמצם עוד" : null);
    submitAnswer(typed.value, verdict === "right");
  }

  /** What a pad key does to the typed answer. The fraction key draws the line once, after a
   *  numerator; the minus key goes only first; backspace takes the line back off when the
   *  denominator is still empty (docs/features/all-grades-topics/design.md). */
  function typeKey(key: string) {
    setShowAutoReadPrompt(false);
    setAnswerNote(null);
    setAnswerInput((v) => {
      if (key === "/") return /^\d+$/.test(v) ? v + "/" : v;
      if (key === "-") return v === "" ? "-" : v;
      if (key === ".") return v.includes(".") || v.includes("/") ? v : v + ".";
      return v + key;
    });
  }

  /** A tap on one of the two buttons: that tap is the answer. */
  function choose(value: number) {
    if (feedback !== null) return;
    setChosen(value);
    setAnswerInput(String(value));
    submitAnswer(value);
  }

  /** The one place an answer — typed or tapped — is judged and recorded. */
  function submitAnswer(parsed: number, judged?: boolean) {
    setShowAutoReadPrompt(false);
    if (feedback !== null) return;
    const isCorrect = judged ?? parsed === question.answer;
    setFeedback(isCorrect ? "correct" : "wrong");
    if (isCorrect) {
      setCorrectCount((c) => c + 1);
      setBurst(randomBurst());
    }
    // Computed locally, not read back from `correctCount` state — `setCorrectCount` above
    // hasn't applied yet at this point in the same call, so the state variable still holds
    // the pre-increment value (see docs/features/scored-answer-practice/architecture.md).
    const updatedCorrectCount = isCorrect ? correctCount + 1 : correctCount;
    onAnswered(isCorrect, { answeredCount: index + 1, correctCount: updatedCorrectCount });
    // No diagnosis for a tapped option: its value is an index, not a number someone worked out.
    if (!isCorrect && !question.answerFraction && !question.options) setDiagnosis(diagnose(question, parsed));
  }

  function checkFollowUp() {
    setShowAutoReadPrompt(false);
    if (followUpInput.trim() === "" || diagnosis?.followUp === undefined || followUpResult !== null) return;
    setFollowUpResult(Number(followUpInput) === diagnosis.followUp.answer ? "right" : "wrong");
  }

  function next() {
    // Otherwise the previous question's explanation keeps playing over the new one.
    stopSpeaking();
    setSpeakingBox(null);
    setShowAutoReadPrompt(false);

    if (isLast) {
      onFinish(correctCount);
      return;
    }
    setIndex((i) => i + 1);
    setFeedback(null);
    setHintsShown(0);
    setAnswerInput("");
    setAnswerNote(null);
    setChosen(null);
    setDiagnosis(null);
    setFollowUpInput("");
    setFollowUpResult(null);
    setAskedToSee(false);
  }

  function toggleSpeech(box: Exclude<SpeakingBox, null>) {
    // Covers design.md's "ננטש בלי תשובה" state too: switching boxes, or replaying the
    // same one from the top, both mean the student moved on without answering whichever
    // prompt (if any) was already showing. If the branch below re-shows it in the very
    // same call, that `true` wins over this `false` — React batches both within one event.
    setShowAutoReadPrompt(false);
    if (speakingBox !== null) {
      stopSpeaking();
      setSpeakingBox(null);
      // Pressing the box that was already talking means stop; pressing the other means
      // switch to it, which the cancel above has just made room for.
      if (speakingBox === box) {
        // Stopped before `onDone` ever ran — by construction (this button only shows ⏹
        // while that is still true) a "manual stop before it finished" per
        // product-spec.md. Scoped to "question" because that is the only box ever read
        // aloud *automatically* (question + hint) — see architecture.md's Technical
        // Approach for why this doesn't distinguish that from a manual replay of the same
        // box, and why "diagnosis"/"explanation" (manual-only, never auto) never ask.
        if (box === "question" && readAloud && !isAutoReadPromptSuppressed(studentId)) {
          setShowAutoReadPrompt(true);
        }
        return;
      }
    }
    const parts =
      box === "question"
        ? questionParts()
        : box === "diagnosis"
          ? diagnosis?.followUp && speechParts([diagnosis.headline, diagnosis.followUp.question])
          : explanation && [
              // No conversation box exists to read the headline for an off-by-one
              // diagnosis, so this button says it instead — an unreadable diagnosis is
              // exactly as good as one that was never said (see design.md, Accessibility).
              ...(diagnosis && diagnosis.followUp === undefined ? speechParts([diagnosis.headline]) : []),
              ...explanationSpeechParts(bundle),
            ];
    if (!parts?.length) return;
    setSpeakingBox(box);
    speak(parts, () => setSpeakingBox(null));
  }

  /** The one diagram in the app that renders next to the question itself instead of only
   *  inside `QuestionExplanation` — see docs/features/grade2-clock/design.md. `bundle.clock`
   *  is `null` for every other topic, so this is a no-op everywhere else. */
  const clockSlot = bundle.clock ? <ClockFace data={bundle.clock} label={bundle.clock.caption} /> : null;

  /** A second such diagram — see docs/features/grade8-angles-congruence/design.md's round
   *  ג׳ revision. `bundle.angle` is `null` for every other topic, so this is a no-op
   *  everywhere else, same as `clockSlot`. */
  const angleSlot = bundle.angle ? <AngleShape shape={bundle.angle} label={bundle.angle.srLabel} /> : null;

  return (
    <QuestionScreenTemplate
      onBack={() => {
        stopSpeaking();
        onExit();
      }}
      headerRightLabel={`שאלה ${index + 1} מתוך ${lesson.questions.length}`}
      progress={{ at: index, total: lesson.questions.length }}
      title={
        titleBadge ? (
          <h2 className="practice-title">
            {lesson.title} <span className={`level-badge level-${titleBadge.tone}`}>{titleBadge.text}</span>
          </h2>
        ) : (
          <h2 className="practice-title">{lesson.title}</h2>
        )
      }
      aboveProblem={dots && <QuantityDots data={dots} label={mathToWords(question.prompt)} />}
      problemText={isWordProblem ? <PromptLines text={question.prompt} /> : <>{promptWithEquals(question.prompt)}</>}
      isWordProblem={isWordProblem}
      inlineSpeak={
        speechSupported() && (
          <button
            type="button"
            className="speak-button"
            onClick={() => toggleSpeech("question")}
            aria-label={speakingBox === "question" ? "עצירת ההקראה" : "הקראת השאלה"}
          >
            {speakingBox === "question" ? "⏹" : "🔊"}
          </button>
        )
      }
      diagrams={
        <>
          {clockSlot}
          {angleSlot}
          {showAutoReadPrompt && (
            <AutoReadPrompt
              onYes={() => {
                setShowAutoReadPrompt(false);
                suppressAutoReadPrompt(studentId);
                onDisableReadAloud();
              }}
              onNo={() => {
                setShowAutoReadPrompt(false);
                suppressAutoReadPrompt(studentId);
              }}
            />
          )}
        </>
      }
    >
      {question.choices || question.options ? (
        <>
          <ChoiceButtons
            items={question.options ? question.options.map((label, value) => ({ label, value })) : question.choices!.map((v) => ({ label: String(v), value: v }))}
            answer={question.answer}
            chosen={chosen}
            feedback={feedback}
            onChoose={choose}
          />
          {feedback === "wrong" && !dock && (
            <div className="two-choice-next">
              <button type="button" onClick={next}>
                {isLast ? "סיום" : "הבא"}
              </button>
            </div>
          )}
        </>
      ) : (
        <>
      <div className="answer-row">
        {answerInput.includes("/") ? (
          /* A fraction being typed: numerator over a line over the denominator, the box
             still being filled outlined (docs/features/all-grades-topics/design.md). Shown
             in place of the field — the field's value is the same string. */
          <div
            className="answer-input answer-frac"
            role="textbox"
            aria-readonly="true"
            aria-label={`התשובה: שבר, ${answerInput.split("/")[0]} חלקי ${answerInput.split("/")[1] || "?"}`}
            aria-disabled={feedback !== null}
          >
            <span className="answer-frac-num">{answerInput.split("/")[0]}</span>
            <span className="answer-frac-bar" />
            <span className={`answer-frac-den${feedback === null ? " active" : ""}`}>{answerInput.split("/")[1] || "\u00a0"}</span>
          </div>
        ) : (
        <input
          type="text"
          inputMode="none"
          /* Read-only on purpose, not just visually: the on-screen number pad below is
             now the only way to answer (reported live — the native keyboard popping up
             was worse than the pad, not a fallback worth keeping). `readOnly` is what
             actually stops the virtual keyboard across browsers; `inputMode="none"` is
             the matching semantic hint for assistive tech, but isn't reliable alone. A
             physical/external keyboard still reaches this input for Enter-to-submit
             below (readOnly blocks value edits, not every keyboard event) — only typing
             a new value is blocked. */
          readOnly
          className="answer-input"
          value={answerInput.replace("-", "−")}
          onKeyDown={(e) => {
            if (e.key === "Enter") checkAnswer();
          }}
          disabled={feedback !== null}
          autoFocus
          aria-label="התשובה"
          placeholder="התשובה"
        />
        )}
        {feedback === null && (
          <button type="button" onClick={checkAnswer} disabled={answerInput.trim() === "" || answerInput === "-"}>
            בדיקה
          </button>
        )}
        {feedback === "wrong" && !dock && (
          <button type="button" onClick={next}>
            {isLast ? "סיום" : "הבא"}
          </button>
        )}
      </div>

      {feedback === null && (
        <NumberPad
          extraKey={question.pad === "fraction" ? "fraction" : question.pad === "minus" ? "minus" : "decimal"}
          onDigit={typeKey}
          onBackspace={() => {
            setShowAutoReadPrompt(false);
            setAnswerNote(null);
            setAnswerInput((v) => v.slice(0, -1));
          }}
        />
      )}
      {answerNote && (
        <p className="answer-note" aria-live="polite">
          {answerNote}
        </p>
      )}
        </>
      )}

      {/* Back at the bottom, below the keypad — reported live: moving it above the
          keypad (tried during this screen's UI pass) wasn't wanted. Still only useful
          on the way to an answer: once feedback is up, the correct answer (and for a
          wrong one, the explanation) already says more than a hint did, so they'd
          just be clutter under the solution. */}
      {feedback === null && hintsShown > 0 && (
        <div className="hints">
          {question.hints.slice(0, hintsShown).map((hint, i) => (
            <p key={i} className="hint">
              {segmented(hint)}
            </p>
          ))}
        </div>
      )}
      {feedback === null && hintsShown < 2 && (
        <button
          type="button"
          className="hint-button"
          onClick={() => {
            setShowAutoReadPrompt(false);
            setHintsShown((n) => n + 1);
          }}
        >
          {hintsShown === 0 ? "רמז 💡" : "עוד רמז 💡"}
        </button>
      )}

      {feedback !== null && (feedback === "correct" || revealed) && (
        <div className="feedback-burst-anchor">
          {feedback === "correct" && <div className="corner-flash" aria-hidden="true" />}
          {feedback === "correct" &&
            burst.map((star, i) => (
              <span
                key={i}
                className="burst-star"
                aria-hidden="true"
                style={
                  {
                    "--dx": `${star.dx}px`,
                    "--dy": `${star.dy}px`,
                    "--rot": `${star.rot}deg`,
                    "--dur": `${star.dur}s`,
                    fontSize: `${star.size}px`,
                    animationDelay: `${star.delay}s`,
                  } as CSSProperties
                }
              >
                {star.emoji}
              </span>
            ))}
          <p className={`feedback ${feedback}`}>
            {/* Kids app (dock): no "לא נכון." — the professor already carries the feeling (UX review 2026-12-11). */}
            {feedback === "correct" ? "נכון מאוד! 🎉" : <>{dock ? "" : "לא נכון. "}התשובה היא <bdi dir="ltr">{answerText(question)}</bdi></>}
          </p>
        </div>
      )}

      {feedback !== null && !dock && reaction?.(feedback === "correct", index)}
      {dock && feedback !== null && (
        <div className={`practice-dock ${feedback}`}>
          {reaction?.(feedback === "correct", index)}
          {feedback === "wrong" && (
            <button type="button" className="practice-dock-next" onClick={next}>
              {isLast ? "סיום" : "הבא"}
            </button>
          )}
        </div>
      )}

      {feedback === "wrong" && diagnosis !== null && (
        <p className="diagnosis" aria-live="polite">
          {segmented(diagnosis.headline)}
        </p>
      )}
      {feedback === "wrong" && diagnosis !== null && diagnosis.followUp !== undefined && (
        <div className="followup">
          <div className="followup-header">
            <h3>נבדוק משהו קטן</h3>
            {speechSupported() && (
              <button
                type="button"
                className="speak-button"
                onClick={() => toggleSpeech("diagnosis")}
                aria-label={speakingBox === "diagnosis" ? "עצירת ההקראה" : "הקראת ההסבר"}
              >
                {speakingBox === "diagnosis" ? "⏹" : "🔊"}
              </button>
            )}
          </div>
          <p className="followup-question">{segmented(diagnosis.followUp.question)}</p>
          <div className="followup-row">
            <input
              type="text"
              inputMode="decimal"
              value={followUpInput}
              onChange={(e) => setFollowUpInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") checkFollowUp();
              }}
              disabled={followUpResult !== null}
              autoFocus
              className="followup-input"
              aria-label={diagnosis.followUp.question}
            />
            {followUpResult === null && (
              <button type="button" onClick={checkFollowUp} disabled={followUpInput.trim() === ""}>
                בדיקה
              </button>
            )}
          </div>
          {followUpResult !== null && (
            <p className={`followup-reply ${followUpResult}`} aria-live="polite">
              {segmented(followUpResult === "right" ? diagnosis.followUp.onRight : diagnosis.followUp.onWrong)}
            </p>
          )}
          {!revealed && (
            <button
              type="button"
              className="link-button reveal-link"
              onClick={() => {
                setShowAutoReadPrompt(false);
                setAskedToSee(true);
              }}
            >
              אני רוצה לראות את התשובה
            </button>
          )}
        </div>
      )}

      {feedback === "wrong" && revealed && explanation !== null && (
        <QuestionExplanation
          bundle={bundle}
          autoPlayMs={autoPlayExplanationMs}
          speak={
            speechSupported()
              ? { active: speakingBox === "explanation", onToggle: () => toggleSpeech("explanation") }
              : undefined
          }
        />
      )}
    </QuestionScreenTemplate>
  );
}
