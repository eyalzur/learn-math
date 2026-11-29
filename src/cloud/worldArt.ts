/** The school pictures and topic signs for the kids' school world (docs/design/school-world/). */
import l1 from "../assets/world/school-l1.webp";
import l2 from "../assets/world/school-l2.webp";
import l3 from "../assets/world/school-l3.webp";
import israeli1 from "../assets/world/themes/israeli-l1.webp";
import israeli2 from "../assets/world/themes/israeli-l2.webp";
import israeli3 from "../assets/world/themes/israeli-l3.webp";
import greek1 from "../assets/world/themes/greek-l1.webp";
import greek2 from "../assets/world/themes/greek-l2.webp";
import greek3 from "../assets/world/themes/greek-l3.webp";
import bauhaus1 from "../assets/world/themes/bauhaus-l1.webp";
import bauhaus2 from "../assets/world/themes/bauhaus-l2.webp";
import bauhaus3 from "../assets/world/themes/bauhaus-l3.webp";
import classic1 from "../assets/world/themes/classic-l1.webp";
import classic2 from "../assets/world/themes/classic-l2.webp";
import classic3 from "../assets/world/themes/classic-l3.webp";

export type Art = readonly [string, string, string];
export const SCHOOL_ART: Art = [l1, l2, l3];

/** Each grade has its own architecture (user's choice, 2026-11-29): the building grows
 *  within its style. Ten directions were drawn — the other six wait in
 *  assets/ai-art/gemini/school-world/options/ for future grades and places. */
export const GRADE_ART: Record<string, Art> = {
  "1": [israeli1, israeli2, israeli3], // ישראלי: קרוואן ← אבן ירושלמית ← קמפוס
  "2": [greek1, greek2, greek3], // אקדמיה יוונית: עץ זית ← מקדש ← אקדמיה
  "6": [bauhaus1, bauhaus2, bauhaus3], // העיר הלבנה
  "8": [classic1, classic2, classic3], // קלאסי אקדמי
};
/** A sign for each topic's badge — symbols, not words, so a pre-reader can find "her" school. */
export function topicGlyph(title: string): string {
  const rules: [RegExp, string][] = [
    [/חיבור וחיסור/, "±"],
    [/חיבור/, "+"],
    [/חיסור/, "−"],
    [/כפל|חילוק/, "×"],
    [/שעון|זמן/, "🕐"],
    [/צורות|גופים|שטח|היקף/, "▲"],
    [/עשרוני/, "0.5"],
    [/שבר/, "½"],
    [/אחוז/, "%"],
    [/יחס|פרופורציה/, "∶"],
    [/ממוצע/, "x̄"],
    [/חזקות|שורשים/, "x²"],
    [/פיתגורס/, "a²"],
    [/זוויות|משולש/, "∠"],
    [/פונקציה/, "📈"],
    [/משוואות/, "="],
    [/ביטויים/, "xy"],
    [/מילוליות/, "?"],
    [/עשרות|יחידות/, "10"],
    [/מספרים/, "123"],
  ];
  return rules.find(([re]) => re.test(title))?.[1] ?? "★";
}

