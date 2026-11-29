/**
 * Three named levels per topic (קלה / בינונית / קשה) for the two-app version (/next/).
 * Pure helpers only — shared by the server service, the in-browser demo and the screens.
 * See docs/features/cloud-levels-and-grades/.
 */

export type LevelIndex = 0 | 1 | 2;

export const LEVEL_NAMES = ["קלה", "בינונית", "קשה"] as const;
export const LEVEL_TONES = ["easy", "medium", "hard"] as const;
export type LevelTone = (typeof LEVEL_TONES)[number];

/** A lesson in the new apps is always this many questions (spec M3). */
export const LESSON_LENGTH = 10;

/** How many of the newest lessons make up a topic's score (spec M7). */
export const TOPIC_SCORE_WINDOW = 5;

/**
 * Splits a difficulty range into 3 contiguous bands covering every difficulty, the extra
 * ones going to the outer bands first: 3 → [1][2][3], 5 → [1,2][3][4,5], 6 → [1,2][3,4][5,6].
 */
export function levelBands(min: number, max: number): number[][] {
  const n = Math.max(1, max - min + 1);
  const base = Math.floor(n / 3);
  const extra = n - base * 3;
  // extras: 1 → outer-low, 2 → both outer.
  const sizes = [base + (extra >= 1 ? 1 : 0), base, base + (extra >= 2 ? 1 : 0)].map((s) => Math.max(1, s));
  const bands: number[][] = [];
  let d = min;
  for (const size of sizes) {
    const band: number[] = [];
    for (let i = 0; i < size; i++) band.push(Math.min(max, d++));
    bands.push(band);
  }
  return bands;
}

/** Which level a saved adaptive difficulty falls in. */
export function levelOfDifficulty(min: number, max: number, difficulty: number): LevelIndex {
  const bands = levelBands(min, max);
  const d = Math.min(max, Math.max(min, Math.round(difficulty)));
  const i = bands.findIndex((b) => b.includes(d));
  return (i < 0 ? 0 : i) as LevelIndex;
}

/** The difficulty for each of `count` positions in a lesson at `level`: the band's
 *  difficulties in ascending order, split as evenly as possible. */
export function difficultiesForLesson(min: number, max: number, level: LevelIndex, count = LESSON_LENGTH): number[] {
  const band = levelBands(min, max)[level];
  return Array.from({ length: count }, (_, i) => band[Math.min(band.length - 1, Math.floor((i * band.length) / count))]);
}

/** A lesson's score out of 100. */
export const lessonScore = (correct: number, total: number) => (total > 0 ? Math.round((100 * correct) / total) : 0);

/**
 * The recommended level after a lesson (spec M4). A replay below the recommended level never
 * moves it; at the recommended level, 80+ goes up and 40 or less goes down, clamped to the ends.
 */
export function nextLevel(recommended: LevelIndex, played: LevelIndex, correct: number, total: number): LevelIndex {
  if (played < recommended) return recommended;
  const score = lessonScore(correct, total);
  if (score >= 80) return Math.min(2, recommended + 1) as LevelIndex;
  if (score <= 40) return Math.max(0, recommended - 1) as LevelIndex;
  return recommended;
}

/** A topic's score: the mean of the newest lessons' scores, or null when there are none. */
export function topicScore(entries: { at: string; correct: number; total: number }[]): number | null {
  const newest = [...entries].sort((a, b) => b.at.localeCompare(a.at)).slice(0, TOPIC_SCORE_WINDOW);
  if (newest.length === 0) return null;
  return Math.round(newest.reduce((n, e) => n + lessonScore(e.correct, e.total), 0) / newest.length);
}

export const isLevel = (v: unknown): v is LevelIndex => v === 0 || v === 1 || v === 2;
