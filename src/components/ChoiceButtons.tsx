export interface ChoiceItem {
  /** What the button shows: a number, a sign ("<", "=", ">"), or a word ("נכון"). */
  label: string;
  /** What tapping it answers with: the number itself, or the option's index. */
  value: number;
}

interface ChoiceButtonsProps {
  /** Two to four buttons, in the order the question names them. */
  items: readonly ChoiceItem[];
  /** The right one's value — used only to colour the result, never to decide anything. */
  answer: number;
  /** What the student picked, or `null` before they have. */
  chosen: number | null;
  /** `null` until an answer is in; every button is disabled from then on. */
  feedback: "correct" | "wrong" | null;
  onChoose: (value: number) => void;
}

/**
 * The answer area for a tap-to-answer question: big buttons instead of the number pad
 * (docs/features/two-choice-buttons/, docs/features/choice-answers/). Tapping one *is* the
 * answer — there is no "check".
 *
 * Each label is isolated left-to-right inside the right-to-left page, the same rule as
 * `.problem-box`, so "13" never reads as "31" and "<" is never mirrored into ">". A Hebrew
 * label ("לא נכון") reads right-to-left inside its own isolate. The DOM order is the
 * question's own order, which the RTL page lays out right-to-left — the first one named is
 * on the right, the way the sentence reads. Four buttons sit in two rows of two.
 */
export function ChoiceButtons({ items, answer, chosen, feedback, onChoose }: ChoiceButtonsProps) {
  const words = items.some((it) => /[֐-׿]/.test(it.label) || it.label.length > 4);
  return (
    <div className={`two-choice choice-${items.length}${words ? " choice-words" : ""}`} role="group" aria-label="בחרו תשובה">
      {items.map(({ label, value }) => {
        const isChosen = chosen === value;
        const state =
          feedback === null
            ? ""
            : isChosen
              ? feedback === "correct"
                ? "correct"
                : "wrong"
              : feedback === "wrong" && value === answer
                ? "reveal"
                : "";
        const hebrew = /[֐-׿]/.test(label);
        return (
          <button
            key={value}
            type="button"
            className={`two-choice-button ${state}`}
            disabled={feedback !== null}
            onClick={() => onChoose(value)}
            aria-label={label === "<" ? "קטן מ" : label === ">" ? "גדול מ" : label === "=" ? "שווה" : undefined}
          >
            <span className="two-choice-number" dir={hebrew ? "rtl" : "ltr"}>{label}</span>
            {(state === "correct" || state === "reveal") && (
              <span className="two-choice-mark" aria-hidden="true">✓</span>
            )}
            {state === "wrong" && <span className="two-choice-mark" aria-hidden="true">✗</span>}
          </button>
        );
      })}
    </div>
  );
}
