import { PACE_LEVELS } from "../data/adaptivePace";
import { speechSupported } from "../data/speech";
import { NIKUD_MODES } from "../data/preferences";
import { BackButton } from "../cloud/NavButtons";
import type { SettingsValues } from "../lib/settingsVisibility";

/**
 * The ⚙️ settings dialog — extracted from `TopicPicker.tsx` (docs/features/
 * notebook-nav-buttons-visibility/) so it's controlled from one shared ancestor
 * (`App.tsx`) rather than owned by the screen that opens it. `hasAnySettings`, which the
 * topic-list screen uses to decide whether to show its own ⚙️ button, lives in
 * `src/lib/settingsVisibility.ts` rather than here — a component file with more than one
 * export breaks React Fast Refresh.
 */
export interface SettingsDialogProps extends SettingsValues {
  open: boolean;
  onClose: () => void;
}

export function SettingsDialog({
  readAloud,
  onReadAloudChange,
  paceLevel,
  onPaceLevelChange,
  nikudMode,
  onNikudModeChange,
  analogies,
  onAnalogiesChange,
  open,
  onClose,
}: SettingsDialogProps) {
  const showReadAloud = readAloud !== undefined && onReadAloudChange !== undefined && speechSupported();
  const showPaceLevel = paceLevel !== undefined && onPaceLevelChange !== undefined;
  const showNikud = nikudMode !== undefined && onNikudModeChange !== undefined;
  const showAnalogies = analogies !== undefined && onAnalogiesChange !== undefined;

  if (!open) return null;
  if (!showReadAloud && !showPaceLevel && !showNikud && !showAnalogies) return null;

  return (
    /* Same anatomy as the notebook's confirm dialog, but `dialog` rather than `alertdialog`
       (nothing here is a warning) and with an explicit close. Clicking the dimmed backdrop
       closes too; the card stops the click from reaching it, which also covers a tap that
       lands on the card's own padding. */
    <div className="settings-backdrop" onClick={onClose}>
      <div
        className="settings-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Opened from the kids' menu: one step back to it (UI pass round 2, docs/features/kids-ui-pass-2). */}
        <BackButton onClick={onClose} />
        <h2 className="settings-title" id="settings-title">
          הגדרות
        </h2>

        <div className="settings-body">
          {showReadAloud && (
            <div className="read-aloud-setting">
              <span className="read-aloud-icon" aria-hidden="true">
                🔊
              </span>
              <span className="read-aloud-text">
                <span className="read-aloud-title">להקריא את השאלות בקול</span>
                <span className="read-aloud-note">למי שעוד לומדים לקרוא</span>
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={readAloud}
                className={`read-aloud-switch ${readAloud ? "on" : "off"}`}
                onClick={() => onReadAloudChange!(!readAloud)}
              >
                <span className="read-aloud-knob" />
                <span className="visually-hidden">להקריא את השאלות בקול</span>
              </button>
            </div>
          )}

          {showAnalogies && (
            <div className="read-aloud-setting analogies-setting">
              <span className="read-aloud-icon" aria-hidden="true">
                💡
              </span>
              <span className="read-aloud-text">
                <span className="read-aloud-title">דוגמאות בהסבר</span>
                <span className="read-aloud-note">אחרי טעות: דוגמה מהחיים, מתחת לשלבים</span>
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={analogies}
                className={`read-aloud-switch ${analogies ? "on" : "off"}`}
                onClick={() => onAnalogiesChange!(!analogies)}
              >
                <span className="read-aloud-knob" />
                <span className="visually-hidden">דוגמאות בהסבר</span>
              </button>
            </div>
          )}

          {showPaceLevel && (
            <div className="pace-setting">
              <div className="pace-header">
                <span className="pace-icon" aria-hidden="true">
                  🎯
                </span>
                <span className="read-aloud-text">
                  <span className="read-aloud-title">קצב שינוי הקושי</span>
                  <span className="read-aloud-note">כמה מהר רמת הקושי עולה ויורדת</span>
                </span>
              </div>
              <div className="pace-options" role="group" aria-label="קצב שינוי הקושי">
                {PACE_LEVELS.map((level) => (
                  <button
                    key={level.id}
                    type="button"
                    className="pace-option"
                    aria-pressed={level.id === paceLevel}
                    onClick={() => onPaceLevelChange!(level.id)}
                  >
                    {level.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {showNikud && (
            <div className="pace-setting nikud-setting">
              <div className="pace-header">
                <span className="pace-icon" aria-hidden="true">
                  ✏️
                </span>
                <span className="read-aloud-text">
                  <span className="read-aloud-title">ניקוד</span>
                  <span className="read-aloud-note">
                    ניקוד לשאלות, לרמזים ולהסברים{nikudMode === "auto" ? " · עם ניקוד בכיתות א׳ ו-ב׳" : ""}
                  </span>
                </span>
              </div>
              <div className="pace-options" role="group" aria-label="ניקוד">
                {NIKUD_MODES.map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    className="nikud-option"
                    aria-pressed={mode.id === nikudMode}
                    onClick={() => onNikudModeChange!(mode.id)}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
