import type { Question } from "./curriculum";
import { explainQuestion } from "./explain";
import { fractionDiagram } from "./fractionDiagram";
import { methodSentence } from "./method";
import { verticalSum } from "./verticalSum";
import { numberLine } from "./numberLine";
import { tenFrame } from "./tenFrame";
import { twentyStrip } from "./twentyStrip";
import { geometryShape } from "./geometryShape";
import { pythagorasTriangle } from "./pythagorasTriangle";
import { percentStrip } from "./percentStrip";
import { ratioStrips } from "./ratioStrips";
import { linearGraph } from "./linearGraph";
import { angleShape } from "./angleShape";
import { clockFace } from "./clockFace";
import { ballDiagram } from "./ballDiagram";
import { explainAnimation } from "./explainAnimation";
import { explanationToSpeechParts, speechParts } from "./speech";

/**
 * Every diagram/explanation extractor run once for a question, bundled together.
 *
 * Two screens need the exact same set — Practice.tsx's wrong-answer panel, and the
 * lesson screen (docs/features/topic-lesson) — and computing it in two places is how the
 * two quietly drift (a new diagram wired into one, forgotten in the other). One function,
 * one bundle, both screens read from it.
 */
export interface ExplanationBundle {
  method: ReturnType<typeof methodSentence>;
  explanation: ReturnType<typeof explainQuestion>;
  diagram: ReturnType<typeof fractionDiagram>;
  frame: ReturnType<typeof tenFrame>;
  strip: ReturnType<typeof twentyStrip>;
  vertical: ReturnType<typeof verticalSum>;
  line: ReturnType<typeof numberLine>;
  geometry: ReturnType<typeof geometryShape>;
  pythagoras: ReturnType<typeof pythagorasTriangle>;
  percent: ReturnType<typeof percentStrip>;
  ratio: ReturnType<typeof ratioStrips>;
  linear: ReturnType<typeof linearGraph>;
  angle: ReturnType<typeof angleShape>;
  /** Unlike every other field here, rendered next to the question itself, not only
   *  inside `QuestionExplanation` — see docs/features/grade2-clock/design.md. Computed
   *  here anyway so `Practice.tsx` and `TopicLesson.tsx` share one lookup, the same
   *  reason this whole bundle exists. */
  clock: ReturnType<typeof clockFace>;
  /** First animated diagram in the bundle — see docs/features/ball-manipulatives. Only
   *  `add10`/`sub10` questions whose two operands are both single-digit qualify; see
   *  ballDiagram.ts's own doc comment for why that bound is narrower than the style
   *  name alone would suggest. */
  balls: ReturnType<typeof ballDiagram>;
  /** The explanation animation for a grade-1 question (docs/features/grade1-explain-
   *  animations). When present it REPLACES the static pictures it would duplicate —
   *  `frame`, `strip`, `line` and `balls` are null — by the user's decision of
   *  2026-12-04. Decided here, once, so Practice and the lesson screen can't drift. */
  anim: ReturnType<typeof explainAnimation>;
}

export function buildExplanation(question: Question): ExplanationBundle {
  const anim = explainAnimation(question);
  // A picture animation replaces the static drawing of the same thing (a rectangle, an angle, a
  // fraction bar — docs/features/legacy-explain-anims); lines of working ("steps") keep them.
  const drawn = anim?.kind;
  return {
    method: methodSentence(question),
    explanation: explainQuestion(question),
    diagram: drawn === "fracOf" || drawn === "fracDiv" || drawn === "fracMixed" ? null : fractionDiagram(question),
    frame: anim ? null : tenFrame(question),
    strip: anim ? null : twentyStrip(question),
    vertical: anim ? null : verticalSum(question),
    line: anim ? null : numberLine(question),
    geometry: drawn === "rect" || drawn === "shapeArea" ? null : geometryShape(question),
    pythagoras: pythagorasTriangle(question),
    percent: percentStrip(question),
    ratio: ratioStrips(question),
    linear: linearGraph(question),
    angle: drawn === "angle" ? null : angleShape(question),
    clock: clockFace(question),
    balls: anim ? null : ballDiagram(question),
    anim,
  };
}

/**
 * The bundle's own content as speech units — everything a "read me the explanation"
 * button says, in the order `QuestionExplanation` renders it. Deliberately excludes
 * anything diagnosis-specific (a wrong-answer conversation) — that stays in Practice.tsx,
 * the only screen with a diagnosis to read.
 */
export function explanationSpeechParts(bundle: ExplanationBundle): string[] {
  if (!bundle.explanation) return [];
  return [
    ...(bundle.method ? speechParts([bundle.method]) : []),
    ...(bundle.diagram ? speechParts([bundle.diagram.caption]) : []),
    ...(bundle.frame ? speechParts([bundle.frame.caption]) : []),
    ...(bundle.strip ? speechParts([bundle.strip.caption]) : []),
    ...(bundle.vertical ? speechParts([bundle.vertical.caption]) : []),
    // Already an array of lines: the rule, then this question. Separate parts so a
    // listener gets a pause between them rather than twenty words in one breath.
    ...(bundle.line ? speechParts(bundle.line.caption) : []),
    ...(bundle.geometry ? speechParts([bundle.geometry.caption]) : []),
    ...(bundle.pythagoras ? speechParts([bundle.pythagoras.caption]) : []),
    ...(bundle.percent ? speechParts([bundle.percent.caption]) : []),
    ...(bundle.ratio ? speechParts(bundle.ratio.caption) : []),
    ...(bundle.linear ? speechParts([bundle.linear.caption]) : []),
    ...(bundle.angle ? speechParts([bundle.angle.caption]) : []),
    ...(bundle.balls ? speechParts([bundle.balls.caption]) : []),
    ...explanationToSpeechParts(bundle.explanation),
  ];
}
