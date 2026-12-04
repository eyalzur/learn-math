import { NIKUD_TEMPLATES, NIKUD_WORDS } from "./nikudData";
import { NIKUD_FIXES } from "./nikudFixes";
import { HEBREW_WORD, templateOf } from "./nikudText";

/**
 * Adds nikud to a learning text (docs/features/nikud).
 *
 * Only the Hebrew words change. Numbers, punctuation, backtick marks and direction
 * isolates are left exactly as they are, so everything that reads the text afterwards
 * (prompt segments, LTR maths) keeps working.
 *
 * Order of preference for each word: a fix from nikudFixes.ts; the vowelling the whole
 * sentence got in context (when the text matches a known template); the word's most
 * common vowelling; the word unchanged.
 *
 * Display only: never feed the result to speech, answer checking or any parser — those
 * read the plain text.
 */
export function withNikud(text: string): string {
  const inContext = NIKUD_TEMPLATES[templateOf(text)]?.split(" ");
  let i = 0;
  return text.replace(HEBREW_WORD, (word) => {
    const here = inContext?.[i++];
    if (/[֑-ׇ]/.test(word)) return word; // already vowelled
    return NIKUD_FIXES[word] ?? here ?? NIKUD_WORDS[word] ?? word;
  });
}
