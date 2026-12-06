import { LEVEL_NAMES, type LevelIndex } from "../data/levels";
import type { FinishResult } from "./server/types";
import { Professor, type ProfessorMood } from "./Professor";

/** The words under the score: what the lesson did to the level (design §4, Copy). */
function levelMessage(r: Pick<FinishResult, "played" | "before" | "after" | "score">): string | null {
  const { played, before, after, score } = r;
  if (played === null || before === null || after === null) return null;
  if (played < before) return `תרגלת ברמה ${LEVEL_NAMES[played]}. הרמה שלך בנושא נשארת ${LEVEL_NAMES[before]}.`;
  if (after > before) return `עלית לרמה ${LEVEL_NAMES[after]}!`;
  if (after < before) return `חוזרים לרמה ${LEVEL_NAMES[after]} כדי לחזק את הבסיס.`;
  if (score >= 80) return "אלופים! הצלחת ברמה הקשה ביותר.";
  if (score <= 40) return "נשארת ברמה קלה. בשיעור הבא זה יהיה קל יותר!";
  return `נשארת ברמה ${LEVEL_NAMES[after]}. 8 נכונות בשיעור הבא — ועולים!`;
}

/** The professor at the top of the card instead of an emoji (docs/features/professor-corner): he
 *  celebrates a level-up or a perfect lesson, claps a good one, and calms a hard one. */
function moodFor(r: FinishResult): ProfessorMood {
  const same = r.before !== null && r.after !== null && r.played === r.before;
  if (r.score >= 100 || (same && r.after! > r.before!)) return "levelup";
  if (same && r.after! < r.before!) return "itsok";
  if (r.score >= 60) return "clap";
  return "itsok";
}

/**
 * The end of a lesson in the two-app version: the score out of 100 instead of stars, what
 * happened to the level, and the topic's score. The live site keeps its own `Result`.
 * See docs/features/cloud-levels-and-grades/design.md §4.
 */
export function LevelResult({
  result,
  nextLevel,
  onNext,
  onHome,
}: {
  result: FinishResult;
  /** The level the next lesson starts at — null when the server could not be reached. */
  nextLevel: LevelIndex | null;
  onNext: () => void;
  onHome: () => void;
}) {
  const message = levelMessage(result);
  return (
    <div className="result">
      <div className="result-card">
        <Professor mood={moodFor(result)} className="result-professor" />
        <div className="level-score" aria-label={`ציון ${result.score}`}>{result.score}</div>
        <p className="score">{`${result.correct} מתוך ${result.total} נכונות`}</p>
        {message && <h1 className="level-message">{message}</h1>}
        {result.topicScore !== null && <p className="level-topic-score">{`ציון בנושא: ${result.topicScore}`}</p>}
        <div className="actions">
          <button onClick={onNext}>{nextLevel !== null ? `לשיעור הבא · רמה ${LEVEL_NAMES[nextLevel]}` : "לשיעור הבא"}</button>
          <button className="secondary" onClick={onHome}>חזרה לנושאים</button>
        </div>
      </div>
    </div>
  );
}
