import { useState } from "react";
import { createRoot } from "react-dom/client";
import "../../src/index.css";
import "../../src/App.css";
import "../../src/cloud/cloud.css";
import "../../src/cloud/kid-screens.css";
import "../../src/cloud/kid-fonts.css";
import { Practice } from "../../src/components/Practice";
import { ProfessorReaction } from "../../src/cloud/ProfessorReaction";
import type { Question } from "../../src/data/curriculum";

// Mock-first harness (docs/features/choice-answers): the real practice screen with the three new
// kinds of tap-to-answer buttons. Sample questions, written here for the preview.
document.documentElement.classList.add("kids-app");

const Q: Question[] = [
  {
    id: "pv-cmp", topic: "גדול, קטן, שווה", prompt: "השלימו את הסימן: `45 + 3 __ 45 − 3`", options: ["<", "=", ">"], answer: 2, animValue: 48,
    hints: ["מחשבים כל צד לבד, ואז משווים", "כמה זה `45 + 3`, וכמה `45 − 3`?"],
    steps: [{ label: "צד שמאל:", math: "45 + 3 = 48" }, { label: "צד ימין:", math: "45 − 3 = 42" }, { label: "48 גדול מ-42, אז:", math: "45 + 3 > 45 − 3" }],
    analogy: "כמו שתי קערות — סופרים כמה בכל אחת, ואז רואים באיזו יותר",
    anim: { kind: "chart", labels: ["45 + 3", "45 − 3"], values: [48, 42], ask: "max" },
  },
  {
    id: "pv-tf", topic: "מחלקים וכפולות", prompt: "נכון או לא נכון? `36` מתחלק ב-`4` בלי שארית.", options: ["נכון", "לא נכון"], answer: 0, animValue: 9,
    hints: ["מחלקים ובודקים אם נשארה שארית", "כמה פעמים `4` נכנס ב-`36`?"],
    steps: [{ label: "מחלקים:", math: "36 ÷ 4 = 9" }, { label: "אין שארית, אז זה נכון." }],
    analogy: "כמו לחלק 36 סוכריות ל-4 ילדים — אם לא נשארה אף אחת, החלוקה מדויקת",
    anim: { kind: "array", total: 36, cols: 4, ask: "rows" },
  },
  {
    id: "pv-4", topic: "מרובעים", prompt: "לאיזה מרובע יש 4 צלעות שוות ואין לו זווית ישרה?", options: ["ריבוע", "מלבן", "מעוין", "טרפז"], answer: 2, animValue: 4,
    hints: ["ריבוע ומעוין — לשניהם 4 צלעות שוות", "למי מהם אין זווית ישרה?"],
    steps: [{ label: "4 צלעות שוות: ריבוע או מעוין." }, { label: "לריבוע יש זוויות ישרות, למעוין אין." }],
    analogy: "מעוין הוא כמו ריבוע שמישהו דחף בצד",
    anim: { kind: "quad", shape: "rhombus", ask: "equal" },
  },
];

function Page() {
  const [run, setRun] = useState(0);
  return (
    <div className="cloud-kids-scope">
      <Practice
        key={run}
        lesson={{ title: "כפתורי תשובה חדשים", questions: Q }}
        readAloud={false}
        studentId="demo"
        onDisableReadAloud={() => {}}
        onAnswered={() => {}}
        onFinish={() => setRun((r) => r + 1)}
        onExit={() => setRun((r) => r + 1)}
        reaction={(correct, i) => <ProfessorReaction correct={correct} index={i} />}
        autoPlayExplanationMs={1000}
        dock
      />
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<Page />);
