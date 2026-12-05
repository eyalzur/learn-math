import type { Question, Topic } from "../curriculum";
import { level } from "../level";
import { nextAdaptiveDifficulty, type PaceLevel } from "../adaptivePace";
import { generatorOf, type TopicDef } from "./kit";

/**
 * A topic of docs/features/all-grades-topics as the app runs it: adaptive practice from
 * its generator (tiers 1–3, 20 questions), and three written levels of 10 questions each.
 *
 * The written levels are the first 10 distinct questions each tier's generator writes from
 * a fixed seed — the same 10 every time, and pinned question by question by
 * tests/unit/allGradesTopics.test.ts, so any change to them is a deliberate re-freeze (see
 * architecture.md, "Risks"). Generated, not pasted as literals, to keep ~1,700 questions
 * with animations out of the source and the bundle.
 *
 * Imports curriculum.ts for types only (kb/traps/circular-data-imports).
 */

export const MORE_WRITTEN_PER_LEVEL = 10;

/** A small seeded generator (Park–Miller), so the written levels never change by accident. */
function seeded(seed: number): () => number {
  let s = seed % 2147483647 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 1000003, 7);

/** The written questions of one tier: 10 distinct prompts, ids `<def.id>-<e|m|h><n>`. */
export function writtenQuestions(def: TopicDef, tier: 1 | 2 | 3): Question[] {
  const gen = generatorOf(def);
  const rng = seeded(hash(def.id) * 7 + tier * 1009);
  const out: Question[] = [];
  const seen = new Set<string>();
  const letter = ["e", "m", "h"][tier - 1];
  // A tier with fewer than 10 different questions (a few shape facts, say) is filled from
  // the nearest other tier: the same tier first, then one step away, then the far one.
  const order = [tier, ...([1, 2, 3] as const).filter((t) => t !== tier).sort((x, y) => Math.abs(x - tier) - Math.abs(y - tier))];
  for (let i = 0; out.length < MORE_WRITTEN_PER_LEVEL && i < 1500; i++) {
    const q = gen(order[Math.min(Math.floor(i / 500), 2)], rng);
    if (seen.has(q.prompt)) continue;
    seen.add(q.prompt);
    out.push({ ...q, id: `${def.id}-${letter}${out.length + 1}` });
  }
  return out;
}

export function topicOf(def: TopicDef): Topic {
  return {
    id: def.id,
    title: def.title,
    reviewed: true,
    adaptive: {
      generate: generatorOf(def),
      minDifficulty: 1,
      maxDifficulty: 3,
      initialDifficulty: 1,
      nextDifficulty: (current: number, wasCorrect: boolean, streak: number, pace: PaceLevel) => nextAdaptiveDifficulty(current, wasCorrect, streak, 1, 3, pace),
      questionCount: 20,
    },
    levels: [level("easy", writtenQuestions(def, 1)), level("medium", writtenQuestions(def, 2)), level("hard", writtenQuestions(def, 3))],
  };
}
