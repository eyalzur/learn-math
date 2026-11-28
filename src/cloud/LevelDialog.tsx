import { useState } from "react";
import { LEVEL_NAMES, LEVEL_TONES, type LevelIndex } from "../data/levels";

/**
 * "באיזו רמה מתרגלים?" — opens on a topic card when more than one level is open. The
 * recommended level is chosen up front; levels never reached are shown locked.
 * See docs/features/cloud-levels-and-grades/design.md §2.
 */
export function LevelDialog({
  title,
  level,
  reached,
  onStart,
  onCancel,
}: {
  title: string;
  level: LevelIndex;
  reached: LevelIndex;
  onStart: (level: LevelIndex) => void;
  onCancel: () => void;
}) {
  const [chosen, setChosen] = useState<LevelIndex>(level);
  return (
    <div
      className="cloud-overlay"
      onClick={(e) => { if (e.target === e.currentTarget) onCancel(); }}
      onKeyDown={(e) => { if (e.key === "Escape") onCancel(); }}
    >
      <div className="cloud-dialog level-dialog" role="dialog" aria-modal="true" aria-labelledby="level-dialog-title">
        <h2 id="level-dialog-title">{title}</h2>
        <p className="level-dialog-ask">באיזו רמה מתרגלים?</p>
        <div role="radiogroup" aria-label="באיזו רמה מתרגלים?" className="level-options">
          {([0, 1, 2] as LevelIndex[]).map((l) => {
            const open = l <= reached;
            const name = LEVEL_NAMES[l];
            const lockedLabel = l > 0 ? `רמה ${name}, נעולה — עולים אליה בהצלחה ברמה ${LEVEL_NAMES[l - 1]}` : undefined;
            return (
              <label key={l} className={`level-option level-${LEVEL_TONES[l]}${open ? "" : " level-option-locked"}${chosen === l ? " level-option-on" : ""}`}>
                <input
                  type="radio"
                  name="level"
                  checked={chosen === l}
                  disabled={!open}
                  aria-label={!open ? lockedLabel : l === level ? `רמה ${name} — הרמה שלך` : `רמה ${name}`}
                  autoFocus={l === level}
                  onChange={() => setChosen(l)}
                />
                <span className="level-option-name">{name}</span>
                <span className="level-option-mark" aria-hidden="true">
                  {!open ? "🔒" : l === level ? "← הרמה שלך" : "✓"}
                </span>
              </label>
            );
          })}
        </div>
        <button type="button" className="cloud-btn primary" onClick={() => onStart(chosen)}>
          {`התחלה · רמה ${LEVEL_NAMES[chosen]}`}
        </button>
        <button type="button" className="cloud-link link-button" onClick={onCancel}>ביטול</button>
      </div>
    </div>
  );
}
