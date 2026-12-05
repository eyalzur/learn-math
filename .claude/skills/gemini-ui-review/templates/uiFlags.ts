// Gemini polish pass: each area's new look stays behind a flag until the user approves it, then the area moves to
// APPROVED and becomes the default. Try one with ?ui2=practice (or ?ui2=all; ?ui2=0 clears); the choice is
// remembered in localStorage 'app-ui2' so it survives reloads.
export type UiArea = 'studentPicker' | 'topicPicker' | 'levelPicker' | 'practice' | 'result' | 'history' | 'notebook';

/** Extra class for a menu screen in the shared Gemini-pass menu look (styles.css .m2). */
export const m2 = (area: UiArea): string => (ui2(area) ? ' m2' : '');

/** Areas the user approved: the new look is on for everyone. */
const APPROVED: UiArea[] = []; // add an area here once the user approves its new look

const KEY = 'app-ui2';

function chosen(): string {
  try {
    const q = new URLSearchParams(location.search).get('ui2');
    if (q !== null) localStorage.setItem(KEY, q === '0' ? '' : q);
    return localStorage.getItem(KEY) ?? '';
  } catch {
    return '';
  }
}

const picked = new Set(chosen().split(',').map((s) => s.trim()).filter(Boolean));

export function ui2(area: UiArea): boolean {
  return APPROVED.includes(area) || picked.has('all') || picked.has(area);
}
