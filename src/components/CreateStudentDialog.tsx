import { useState } from "react";
import type { Grade } from "../data/curriculum";
import { AvatarPicker } from "./AvatarPicker";
import { CloseButton } from "../cloud/NavButtons";

export interface CreateStudentDialogProps {
  open: boolean;
  grades: Grade[];
  onCreate: (name: string, gradeId: string, avatar?: string) => void;
  onClose: () => void;
}

/**
 * Same overlay+card anatomy as `VersionLog`, under its own class names — see the
 * comment above `.settings-backdrop` in App.css for why dialogs here don't share one
 * set of classes.
 */
export function CreateStudentDialog({ open, grades, onCreate, onClose }: CreateStudentDialogProps) {
  const [name, setName] = useState("");
  const [gradeId, setGradeId] = useState(grades[0]?.id ?? "");
  /** Optional — null means "none picked", and the student gets the id-derived default. */
  const [avatar, setAvatar] = useState<string | null>(null);

  if (!open) return null;

  const trimmedName = name.trim();

  function submit() {
    if (!trimmedName) return;
    onCreate(trimmedName, gradeId, avatar ?? undefined);
    setAvatar(null);
    setName("");
    setGradeId(grades[0]?.id ?? "");
  }

  return (
    <div className="create-student-backdrop" onClick={onClose}>
      <div
        className="create-student-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-student-title"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ✕ in the corner, like every kids' layer (UI pass round 2); the copy speaks to the child, no "/ה". */}
        <CloseButton onClick={onClose} />
        <h2 className="create-student-title" id="create-student-title">
          פרופיל חדש
        </h2>

        <label className="create-student-label" htmlFor="create-student-name">
          איך קוראים לך?
        </label>
        <input
          id="create-student-name"
          className="create-student-input"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <p className="create-student-label">באיזו כיתה?</p>
        <div className="grade-list create-student-grade-list">
          {grades.map((grade) => (
            <button
              key={grade.id}
              type="button"
              className={`grade-card grade-card-${grade.id} ${
                grade.id === gradeId ? "grade-card-selected" : ""
              }`}
              onClick={() => setGradeId(grade.id)}
            >
              <span className="grade-card-letter" aria-hidden="true">
                {grade.shortLabel}
              </span>
              <span className="grade-card-label">{grade.label}</span>
            </button>
          ))}
        </div>
        <p className="create-student-hint">אפשר ללמוד מכל כיתה גם אחר כך</p>

        <p className="create-student-label">בוחרים חיה (לא חובה)</p>
        <AvatarPicker compact value={avatar} onChange={(id) => setAvatar(id === avatar ? null : id)} />

        <div className="settings-actions">
          <button type="button" onClick={submit} disabled={!trimmedName}>
            יצירה
          </button>
        </div>
      </div>
    </div>
  );
}
