import { LEVEL_NAMES, type LevelIndex } from "../data/levels";
import type { FinishResult } from "./server/types";
import { Professor, type ProfessorMood } from "./Professor";
import type { Art } from "./worldArt";
import "./kid-screens.css";

/** The words under the score (design §4, Copy): a headline, and the next step on its own line
 *  (user, 2026-12-11: "8 תשובות נכונות בשיעור הבא ועולים צריך להיות בשורה נפרדת"). */
function levelMessage(r: Pick<FinishResult, "played" | "before" | "after" | "score">): { title: string; sub?: string } | null {
  const { played, before, after, score } = r;
  if (played === null || before === null || after === null) return null;
  if (played < before) return { title: `תרגלת ברמה ${LEVEL_NAMES[played]}`, sub: `הרמה שלך בנושא נשארת ${LEVEL_NAMES[before]}` };
  if (after > before) return { title: `עלית לרמה ${LEVEL_NAMES[after]}!` };
  if (after < before) return { title: `חוזרים לרמה ${LEVEL_NAMES[after]}`, sub: "כדי לחזק את הבסיס" };
  if (score >= 80) return { title: "אלופים!", sub: "הצלחת ברמה הקשה ביותר" };
  if (score <= 40) return { title: "נשארת ברמה קלה", sub: "בשיעור הבא זה יהיה קל יותר!" };
  return { title: `נשארת ברמה ${LEVEL_NAMES[after]}`, sub: "8 נכונות בשיעור הבא — ועולים!" };
}

/** Which celebration the card gets: each outcome has its own colour and motion (user, 2026-12-11: "כל
 *  דבר צריך אולי עם אנימציה אחרת קצת, גלואינג אחר"). */
function toneFor(r: FinishResult): "perfect" | "up" | "stay" | "down" {
  const same = r.before !== null && r.after !== null && r.played === r.before;
  if (r.score >= 100) return "perfect";
  if (same && r.after! > r.before!) return "up";
  if (same && r.after! < r.before!) return "down";
  return "stay";
}

/** The professor at the top of the card instead of an emoji (docs/features/professor-corner): he
 *  celebrates a level-up or a perfect lesson, claps a good one, and calms a hard one. */
function moodFor(r: FinishResult): ProfessorMood {
  const same = r.before !== null && r.after !== null && r.played === r.before;
  if (r.score >= 100 || (same && r.after! > r.before!)) return "levelup";
  if (same && r.after! < r.before!) return "itsok";
  // Stayed at the level: a thumbs-up — "good, keep going", not a celebration (user, 2026-12-11).
  if (r.score >= 60) return "thumbs";
  return "itsok";
}

/**
 * The end of a lesson in the two-app version: the score out of 100 instead of stars, what
 * happened to the level, and the topic's score. The live site keeps its own `Result`.
 * See docs/features/cloud-levels-and-grades/design.md §4.
 */
export function LevelResult({
  result,
  art,
  nextLevel,
  onNext,
  onHome,
}: {
  result: FinishResult;
  /** The grade's three buildings: each level pill shows its building, as on the map and in the sheet. */
  art: Art;
  /** The level the next lesson starts at — null when the server could not be reached. */
  nextLevel: LevelIndex | null;
  onNext: () => void;
  onHome: () => void;
}) {
  const message = levelMessage(result);
  const tone = toneFor(result);
  const up = result.before !== null && result.after !== null && result.after > result.before && result.played === result.before;
  // The ring (docs/features/kids-practice-result-design): the score as a share of a circle, filled on arrival.
  const R = 54;
  const C = 2 * Math.PI * R;
  return (
    <div className={`kr kr-${tone}`}>
      <div className="kr-card">
        <Professor mood={moodFor(result)} className="kr-professor" />
        <div className="kr-ring" role="img" aria-label={`ציון ${result.score}, ${result.correct} מתוך ${result.total} נכונות`}>
          <svg viewBox="0 0 128 128" aria-hidden="true">
            <circle className="kr-ring-track" cx="64" cy="64" r={R} />
            <circle
              className="kr-ring-fill"
              cx="64"
              cy="64"
              r={R}
              style={{ strokeDasharray: C, ["--kr-off" as string]: C * (1 - result.score / 100), ["--kr-c" as string]: C }}
            />
          </svg>
          {(tone === "perfect" || tone === "up") && (
            <span className="kr-sparkles" aria-hidden="true">
              {Array.from({ length: 8 }, (_, i) => <i key={i} style={{ ["--i" as string]: i }} />)}
            </span>
          )}
          <span className="kr-score" aria-hidden="true">{result.score}</span>
          <span className="kr-of" aria-hidden="true">
            <bdi dir="ltr">{result.correct}/{result.total}</bdi> נכונות
          </span>
        </div>
        {message && (
          <div className="kr-words">
            <h1 className="kr-message">{message.title}</h1>
            {message.sub && <p className="kr-sub">{message.sub}</p>}
          </div>
        )}
        {result.after !== null && (
          <ol className="kr-levels" aria-label="הרמה בנושא">
            {LEVEL_NAMES.map((name, i) => (
              <li
                key={name}
                className={`kr-level${i === result.after ? " now" : ""}${i < result.after! ? " done" : ""}${up && i === result.after ? " up" : ""}`}
                aria-current={i === result.after ? "step" : undefined}
              >
                <img src={art[i]} alt="" draggable={false} />
                <span className="kr-level-name">{name}</span>
                <span className="kr-level-mark" aria-hidden="true">{i === result.after ? "הרמה שלך" : i < result.after! ? "✓" : ""}</span>
              </li>
            ))}
          </ol>
        )}
        {/* One score per card: the topic score lives on the map (UX review 2026-12-11). */}
      </div>
      <div className="kr-dock">
        <button type="button" className="kr-next" onClick={onNext}>
          {nextLevel !== null ? `לשיעור הבא · רמה ${LEVEL_NAMES[nextLevel]}` : "לשיעור הבא"}
        </button>
        <button type="button" className="kr-home" onClick={onHome}>
          <span aria-hidden="true">🗺️</span> חזרה למפה
        </button>
      </div>
    </div>
  );
}
