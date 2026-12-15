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
import treehouse1 from "../assets/world/themes/treehouse-l1.webp";
import treehouse2 from "../assets/world/themes/treehouse-l2.webp";
import treehouse3 from "../assets/world/themes/treehouse-l3.webp";
import wooden1 from "../assets/world/themes/wooden-l1.webp";
import wooden2 from "../assets/world/themes/wooden-l2.webp";
import wooden3 from "../assets/world/themes/wooden-l3.webp";
import library1 from "../assets/world/themes/library-l1.webp";
import library2 from "../assets/world/themes/library-l2.webp";
import library3 from "../assets/world/themes/library-l3.webp";
import observatory1 from "../assets/world/themes/observatory-l1.webp";
import observatory2 from "../assets/world/themes/observatory-l2.webp";
import observatory3 from "../assets/world/themes/observatory-l3.webp";

export type Art = readonly [string, string, string];
export const SCHOOL_ART: Art = [l1, l2, l3];
/** A grade's three buildings (its style), or the default school. */
export const artOf = (gradeId: string): Art => GRADE_ART[gradeId] ?? SCHOOL_ART;

/** Each grade has its own architecture (user's choice, 2026-11-29; ג׳ ד׳ ה׳ ז׳ chosen 2026-12-05,
 *  docs/features/kids-profile-menu — cut from the concept sheets in
 *  assets/ai-art/gemini/school-world/options/): the building grows within its style. */
export const GRADE_ART: Record<string, Art> = {
  "1": [israeli1, israeli2, israeli3], // ישראלי: קרוואן ← אבן ירושלמית ← קמפוס
  "2": [greek1, greek2, greek3], // אקדמיה יוונית: עץ זית ← מקדש ← אקדמיה
  "3": [treehouse1, treehouse2, treehouse3], // בית עץ
  "4": [wooden1, wooden2, wooden3], // בקתת עץ ← בית עם חממה ← חווה
  "5": [library1, library2, library3], // ספרייה: חנות ספרים ← אולם לבנים ← היכל עם כיפת זכוכית
  "6": [bauhaus1, bauhaus2, bauhaus3], // העיר הלבנה
  "7": [observatory1, observatory2, observatory3], // מצפה כוכבים
  "8": [classic1, classic2, classic3], // קלאסי אקדמי
};

/** Each grade's style as the grade chooser shows it (docs/features/kids-profile-menu): its name, an
 *  accent (≥ 4.5:1 with white) and a card colour (≥ 4.5:1 with the ink). */
export interface GradeTheme {
  name: string;
  accent: string;
  card: string;
}
export const GRADE_THEME: Record<string, GradeTheme> = {
  "1": { name: "ישראלי", accent: "#8a5a1c", card: "#f6ead3" },
  "2": { name: "אקדמיה יוונית", accent: "#a84a2a", card: "#fbe9df" },
  "3": { name: "בית עץ", accent: "#2f6b2a", card: "#e4f2dc" },
  "4": { name: "בקתת עץ", accent: "#7a4a1e", card: "#f3e6d5" },
  "5": { name: "ספרייה", accent: "#9a2f28", card: "#f7e4df" },
  "6": { name: "העיר הלבנה", accent: "#2a55a3", card: "#e6eefa" },
  "7": { name: "מצפה כוכבים", accent: "#283a78", card: "#e3e8f6" },
  "8": { name: "קלאסי", accent: "#46632f", card: "#e9f0e0" },
};
const FALLBACK_THEME: GradeTheme = { name: "", accent: "#c4257a", card: "#fdeef5" };
export const themeOf = (gradeId: string): GradeTheme => GRADE_THEME[gradeId] ?? FALLBACK_THEME;
/** A sign for each topic's badge — symbols, not words, so a pre-reader can find "her" school. */
export function topicGlyph(title: string): string {
  const rules: [RegExp, string][] = [
    [/חיבור וחיסור/, "±"],
    [/חיבור/, "+"],
    [/חיסור/, "−"],
    [/כפל וחילוק/, "×÷"],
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
  // No glyph rather than a "★" that means nothing (UX review 2026-12-11).
  return rules.find(([re]) => re.test(title))?.[1] ?? "";
}

