import { Professor, type ProfessorMood } from "./Professor";

/** The professor's reaction to one answer (docs/features/professor-reactions): a pose and a short line
 *  that change from question to question. Big, in the bottom-right corner (docs/features/professor-corner). */
const CHEER: [ProfessorMood, string][] = [
  ["thumbs", "יופי!"],
  ["clap", "כל הכבוד!"],
  ["dance", "מעולה!"],
  ["point", "בדיוק!"],
  ["happy", "איזה יופי!"],
];
const COMFORT: [ProfessorMood, string][] = [
  ["shrug", "אופס, קורה"],
  ["itsok", "לא נורא, נמשיך"],
  ["facepalm", "אוי, כמעט!"],
  ["sad", "נלמד מזה"],
];

/** Which reaction a question gets: by its place in the lesson, so neighbours always differ and the
 *  same lesson replays the same way (tests can count on it). */
export function reactionFor(correct: boolean, index: number): { mood: ProfessorMood; line: string } {
  const list = correct ? CHEER : COMFORT;
  const [mood, line] = list[index % list.length];
  return { mood, line };
}

export function ProfessorReaction({ correct, index }: { correct: boolean; index: number }) {
  const { mood, line } = reactionFor(correct, index);
  return (
    <>
      <div className={`prof-reaction ${correct ? "cheer" : "comfort"}`} aria-hidden="true">
        <Professor key={`${index}-${mood}`} mood={mood} className="prof-reaction-figure" />
        <span className="prof-reaction-bubble">{line}</span>
      </div>
    </>
  );
}
