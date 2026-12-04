import type { Question } from "./curriculum";
import { type Rng, randInt, pick, makeFreshId, withoutLeakingHints } from "./adaptiveHelpers";
import { nextAdaptiveDifficulty, type PaceLevel } from "./adaptivePace";

/**
 * "זוגי, אי-זוגי וסדרות" (כיתה ב׳), built at runtime, every number at 100 or below.
 *
 * Tier 1: the next even or odd number after a number up to 18 (answers up to 20) — cubes put in pairs.
 * Tier 2: the next number of a sequence going up in jumps of 2, 5 or 10.
 * Tier 3: a missing number inside a sequence, or a sequence going down.
 *
 * A sequence is written between LRI and PDI (U+2066 / U+2069) so it reads left to right
 * inside the Hebrew sentence: "2, 4, 6, 8" and not "8, 6, 4, 2"
 * (kb/traps/rtl-math-direction.md).
 */

const freshId = makeFreshId("g2-parity");
const TOPIC = "זוגי, אי-זוגי וסדרות";
const GAP = "__";
const ltr = (s: string) => `⁦${s}⁩`;

function makeQuestion(prompt: string, answer: number, hints: [string, string], steps: { label: string; math?: string }[], analogy: string, anim: Question["anim"], rng: Rng): Question {
  return { id: freshId(rng), topic: TOPIC, style: "parity", prompt, answer, hints, steps, analogy, anim };
}

const parityWord = (n: number) => (n % 2 === 0 ? "זוגי" : "אי-זוגי");

function nextOfParity(rng: Rng): Question {
  const n = randInt(3, 18, rng);
  const want: "even" | "odd" = rng() < 0.5 ? "even" : "odd";
  const answer = (n + 1) % 2 === (want === "even" ? 0 : 1) ? n + 1 : n + 2;
  const word = want === "even" ? "הזוגי" : "האי-זוגי";
  return makeQuestion(
    `מה המספר ${word} הבא אחרי ${n}?`,
    answer,
    ["מספר זוגי מתחלק לזוגות בלי שנשאר אחד לבד. ספרת היחידות שלו היא `0`, `2`, `4`, `6` או `8`", `\`${n}\` — זוגי או אי-זוגי? מסתכלים על ספרת היחידות`],
    [
      { label: `${n} הוא ${parityWord(n)}.` },
      { label: answer === n + 1 ? `המספר הבא, ${n + 1}, כבר ${parityWord(n + 1)}:` : `${n + 1} הוא ${parityWord(n + 1)}, אז מדלגים עוד אחד:`, math: `${answer}` },
    ],
    pick(["זוגי זה כמו נעליים: כל אחת מוצאת בת זוג", "בכיתה עם מספר אי-זוגי של ילדים, כשמתחלקים לזוגות — תמיד מישהו נשאר בלי זוג"], rng),
    { kind: "pairs", n, want },
    rng,
  );
}

function sequence(rng: Rng, down: boolean, gapAt: number): Question {
  const step = pick([2, 5, 10], rng);
  const start = step === 5 ? 5 * randInt(1, 16, rng) : randInt(1, step === 2 ? 80 : 60, rng);
  let terms = Array.from({ length: 5 }, (_, i) => start + i * step);
  if (terms[4] > 100) terms = terms.map((t) => t - (terms[4] - 100 + step * randInt(0, 2, rng)));
  if (terms[0] < 1) return sequence(rng, down, gapAt);
  if (down) terms.reverse();
  const answer = terms[gapAt];
  const shown = terms.map((t, i) => (i === gapAt ? GAP : String(t))).join(", ");
  const dir = down ? "יורדת" : "עולה";
  const known = gapAt >= 2 ? [terms[0], terms[1]] : [terms[2], terms[3]];
  return makeQuestion(
    gapAt === 4 ? `מה המספר הבא בסדרה? ${ltr(shown)}` : `איזה מספר חסר בסדרה? ${ltr(shown)}`,
    answer,
    ["בודקים בכמה הסדרה עולה או יורדת בכל צעד", `מ-\`${known[0]}\` ל-\`${known[1]}\`: כמה קפצנו?`],
    [
      { label: `הסדרה ${dir} ב-${step} בכל צעד:`, math: `${known[0]} ${down ? "−" : "+"} ${step} = ${known[1]}` },
      { label: "המספר החסר:", math: `${terms[gapAt - 1]} ${down ? "−" : "+"} ${step} = ${answer}` },
    ],
    pick(["כמו לעלות במדרגות: כל מדרגה באותו גובה", "כמו לספור זוגות נעליים בקפיצות של 2, או אצבעות של ידיים בקפיצות של 5"], rng),
    { kind: "sequence", terms, gap: gapAt },
    rng,
  );
}

export function generateParityQuestion(difficulty: number, rng: Rng = Math.random): Question {
  return withoutLeakingHints(() => {
    switch (Math.min(3, Math.max(1, Math.round(difficulty)))) {
      case 1: return nextOfParity(rng);
      case 2: return sequence(rng, false, 4);
      default: return rng() < 0.5 ? sequence(rng, false, randInt(1, 3, rng)) : sequence(rng, true, randInt(1, 4, rng));
    }
  });
}

export const PARITY_MIN_DIFFICULTY = 1;
export const PARITY_MAX_DIFFICULTY = 3;
export const PARITY_INITIAL_DIFFICULTY = 1;
export const PARITY_QUESTION_COUNT = 20;

export function nextParityDifficulty(current: number, wasCorrect: boolean, streak: number, pace: PaceLevel): number {
  return nextAdaptiveDifficulty(current, wasCorrect, streak, PARITY_MIN_DIFFICULTY, PARITY_MAX_DIFFICULTY, pace);
}
