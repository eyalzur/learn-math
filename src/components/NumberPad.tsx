interface NumberPadProps {
  /** Called with a digit, or with "." / "/" / "-" for the extra key. */
  onDigit: (digit: string) => void;
  onBackspace: () => void;
  /**
   * The key left of 0: the decimal point (every topic until now), the fraction key (fraction
   * topics from grade 4 — numerator, this key, denominator) or the minus key (topics with
   * negative answers). One slot, so the pad keeps its 3×4 shape. See
   * docs/features/all-grades-topics/design.md.
   */
  extraKey?: "decimal" | "fraction" | "minus";
}

const DIGITS = ["1", "2", "3", "4", "5", "6", "7", "8", "9"] as const;

/** Two boxes over a line: "a fraction", without words. */
function FractionIcon() {
  return (
    <svg viewBox="0 0 24 28" width="20" height="24" aria-hidden="true" focusable="false">
      <rect x="5" y="2" width="14" height="9" rx="2" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M 2 14 H 22" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
      <rect x="5" y="17" width="14" height="9" rx="2" fill="none" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

/** An on-screen keypad beside the existing text field, not instead of it — writes into
 *  the same answer string a physical keyboard would. The "." matters: the field it
 *  feeds is `inputMode="decimal"`, and grade 6 topics have decimal answers — without it
 *  the pad couldn't produce an answer a physical keyboard could.
 *
 *  Unmounted by the caller once feedback is on screen, rather than disabled in place —
 *  the correct/wrong screen has no use for it, and a disabled grid left sitting under the
 *  feedback was exactly the extra screen real-estate this removed. */
export function NumberPad({ onDigit, onBackspace, extraKey = "decimal" }: NumberPadProps) {
  const extra =
    extraKey === "fraction"
      ? { value: "/", label: "שבר", content: <FractionIcon />, className: " number-pad-fraction" }
      : extraKey === "minus"
        ? { value: "-", label: "מינוס", content: "−", className: " number-pad-minus" }
        : { value: ".", label: "נקודה עשרונית", content: ".", className: "" };
  return (
    <div className="number-pad">
      {DIGITS.map((key) => (
        <button key={key} type="button" className="number-pad-button" onClick={() => onDigit(key)}>
          {key}
        </button>
      ))}
      <button type="button" className={`number-pad-button${extra.className}`} aria-label={extra.label} onClick={() => onDigit(extra.value)}>
        {extra.content}
      </button>
      <button type="button" className="number-pad-button" onClick={() => onDigit("0")}>
        0
      </button>
      <button type="button" className="number-pad-button number-pad-backspace" aria-label="מחיקת ספרה" onClick={onBackspace}>
        ⌫
      </button>
    </div>
  );
}
