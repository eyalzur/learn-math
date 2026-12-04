/**
 * Builds src/data/nikudData.ts: nikud (vowel marks) for every piece of learning text that
 * grades א׳ and ב׳ show — prompts, hints, steps, analogies, the method sentence and the
 * explanation-animation captions, for the written questions and a large seeded sample of
 * every adaptive generator.
 *
 * Run after changing grade-1/2 content:  npx tsx scripts/nikud/build.tsx
 *
 * Each text is reduced to a template (every number → 7), so "ל-12" and "ל-35" share one
 * entry. Templates are vowelled by Dicta's Nakdan (nakdan-2-0.loadbalancer.dicta.org.il),
 * which reads each sentence in context — the same word gets different marks in different
 * sentences (חֲצִי שָׁעָה / חֵצִי מִ-10). Only the app's own question text is sent, never
 * anything about a student. Results are cached in scripts/nikud/dicta-cache.json so a
 * rebuild with unchanged content needs no network, and the cache is pruned to the
 * templates in use.
 *
 * Dicta writes vowelled text in ktiv chaser (עֻגִיּוֹת, not עוּגִיּוֹת), as children's books
 * do. Its known misreadings in a maths context are corrected at runtime by
 * src/data/nikudFixes.ts, not here, so the fixes stay visible and reviewable.
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { grades } from "../../src/data/curriculum";
import { buildExplanation } from "../../src/data/questionExplanation";
import { sceneFor } from "../../src/components/explain-anim/scenes";
import { HEBREW_WORD, templateOf } from "../../src/data/nikudText";
import type { Question } from "../../src/data/curriculum";

const CACHE = "scripts/nikud/dicta-cache.json";
const OUT = "src/data/nikudData.ts";
const SAMPLES_PER_TIER = 400;

const seeded = (seed: number) => {
  let s = seed;
  return () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);
};

/** Every learning text a grade-1/2 screen can show, as the screens receive it. */
export function learningTexts(): Set<string> {
  const texts = new Set<string>();
  const add = (t: unknown) => {
    if (typeof t === "string" && /[א-ת]/.test(t)) texts.add(t);
  };
  const take = (q: Question) => {
    add(q.prompt);
    q.hints?.forEach(add);
    add(q.analogy);
    q.steps?.forEach((s) => add(s.label));
    const b = buildExplanation(q);
    add(b.method);
    b.explanation?.steps.forEach((s) => add(s.label));
    add(b.explanation?.analogy);
    if (b.anim) sceneFor(b.anim).captions.forEach((c) => c.split("\n").forEach(add));
  };
  for (const g of grades.filter((g) => g.id === "1" || g.id === "2")) {
    for (const t of g.topicSets) {
      for (const l of t.levels ?? []) for (const q of l.questions) take(q);
      if (t.adaptive) {
        for (let d = t.adaptive.minDifficulty; d <= t.adaptive.maxDifficulty; d++) {
          const rng = seeded(d * 31 + t.title.length);
          for (let i = 0; i < SAMPLES_PER_TIER; i++) take(t.adaptive.generate(d, rng));
        }
      }
    }
  }
  // Text the animation block shows before it is played.
  add("לחצו על ״הראו לי״ ונראה איך פותרים.");
  return texts;
}

async function vowel(lines: string[]): Promise<string[] | null> {
  const data = lines.join("\n");
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const r = await fetch("https://nakdan-2-0.loadbalancer.dicta.org.il/api", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ task: "nakdan", data, genre: "modern" }),
      });
      const words: { word: string; sep: boolean; options?: string[] }[] = await r.json();
      const out = words.map((w) => (w.sep ? w.word : (w.options?.[0] ?? w.word).replace(/\|/g, ""))).join("").split("\n");
      return out.length === lines.length ? out : null;
    } catch {
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
  return null;
}

async function main() {
  const templates = [...new Set([...learningTexts()].map(templateOf))].sort();
  const cache: Record<string, string> = existsSync(CACHE) ? JSON.parse(readFileSync(CACHE, "utf8")) : {};
  const todo = templates.filter((t) => !(t in cache));
  console.log(`${templates.length} templates, ${todo.length} new`);

  let batch: string[] = [];
  const flush = async () => {
    if (!batch.length) return;
    const out = await vowel(batch.map((t) => t.replace(/\n/g, " ")));
    if (!out) throw new Error("Dicta did not answer for a batch; run again");
    batch.forEach((t, i) => (cache[t] = out[i]));
    batch = [];
  };
  for (const t of todo) {
    if (batch.join("\n").length + t.length > 2500) await flush();
    batch.push(t);
  }
  await flush();

  // Per template: its vowelled Hebrew words, in order. Only words — punctuation, numbers
  // and direction marks always come from the text being shown, never from Dicta.
  const T: Record<string, string> = {};
  // Per word: the vowelling it gets most often, for text no template covers.
  const counts = new Map<string, Map<string, number>>();
  for (const t of templates) {
    const plain = t.match(HEBREW_WORD) ?? [];
    const voc = cache[t].match(HEBREW_WORD) ?? [];
    if (plain.length !== voc.length) throw new Error(`word count changed: ${t}`);
    T[t] = voc.join(" ");
    plain.forEach((p, i) => {
      const m = counts.get(p) ?? new Map<string, number>();
      m.set(voc[i], (m.get(voc[i]) ?? 0) + 1);
      counts.set(p, m);
    });
  }
  const W: Record<string, string> = {};
  for (const [p, m] of [...counts].sort(([a], [b]) => a.localeCompare(b))) {
    W[p] = [...m].sort((a, b) => b[1] - a[1])[0][0];
  }

  const pruned = Object.fromEntries(templates.map((t) => [t, cache[t]]));
  writeFileSync(CACHE, JSON.stringify(pruned, null, 0) + "\n");
  writeFileSync(
    OUT,
    `// Generated by scripts/nikud/build.tsx — do not edit by hand. Fixes go in nikudFixes.ts.\n` +
      `/** Template (numbers → 7) → its vowelled Hebrew words, space-separated. */\n` +
      `export const NIKUD_TEMPLATES: Record<string, string> = ${JSON.stringify(T, null, 0)};\n` +
      `/** Plain word → its most common vowelling, for text no template covers. */\n` +
      `export const NIKUD_WORDS: Record<string, string> = ${JSON.stringify(W, null, 0)};\n`,
  );
  console.log(`wrote ${OUT}: ${Object.keys(T).length} templates, ${Object.keys(W).length} words`);
}

if (process.argv[1]?.endsWith("build.tsx")) void main();
