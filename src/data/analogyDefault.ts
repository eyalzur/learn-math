/**
 * Whether the 💡 analogy is shown when the child never chose: on in grades 1–5, off from grade 6
 * (user, 2026-12-11: "מי כיתה ו׳ ... בהתחלה יהיה כבוי"). docs/features/analogy-setting.
 */
export function analogiesOnByDefault(gradeId: string): boolean {
  const n = Number(gradeId);
  return !Number.isFinite(n) || n < 6;
}
