/**
 * One language for leaving, on every kids' screen (UI pass round 2, docs/features/kids-ui-pass-2):
 * ✕ in the top corner where a line ends (left, in Hebrew) closes the layer; "→ חזרה" in the corner where
 * a line starts (right) goes one step back. Never both in one corner, and no text "close" buttons at the bottom.
 */
export function CloseButton({ onClick, label = "סגירה", className = "" }: { onClick: () => void; label?: string; className?: string }) {
  return (
    <button type="button" className={`kid-close ${className}`} aria-label={label} onClick={onClick}>
      <span aria-hidden="true">✕</span>
    </button>
  );
}

export function BackButton({ onClick, className = "" }: { onClick: () => void; className?: string }) {
  return (
    <button type="button" className={`kid-back ${className}`} onClick={onClick}>
      <span aria-hidden="true">→</span> חזרה
    </button>
  );
}
