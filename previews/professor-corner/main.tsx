import { useState } from "react";
import { createRoot } from "react-dom/client";
import "../../src/index.css";
import "../../src/App.css";
import "../../src/cloud/cloud.css";
import "./extra.css";
import { Practice } from "../../src/components/Practice";
import { ProfessorReaction } from "../../src/cloud/ProfessorReaction";
import { LevelResult } from "../../src/cloud/LevelResult";
import type { FinishResult } from "../../src/cloud/server/types";
import { gradeById } from "../../src/data/curriculum";
import { answerText } from "../../src/data/answerCheck";

// Mock-first harness (docs/features/professor-corner): the real practice screen with the professor
// big in the bottom-right corner and the explanation playing by itself, and the real end-of-lesson card.
const topic = gradeById("1").topicSets.find((t) => t.title === "חיבור עד 10")!;
const questions = topic.levels[0].questions.slice(0, 10);

function PracticeDemo() {
  const [run, setRun] = useState(0);
  return (
    <>
      <div className="pv-bar"><button type="button" onClick={() => setRun((r) => r + 1)}>להתחיל שוב</button></div>
      <div className="pv-phone"><div className="pv-scroll">
        <div className="cloud-kids-scope">
          <Practice
            key={run}
            lesson={{ title: topic.title, questions }}
            readAloud={false}
            studentId="demo"
            onDisableReadAloud={() => {}}
            onAnswered={() => {}}
            onFinish={() => setRun((r) => r + 1)}
            onExit={() => setRun((r) => r + 1)}
            titleBadge={{ text: "רמה קלה", tone: "easy" }}
            reaction={(correct, i) => <ProfessorReaction correct={correct} index={i} />}
            autoPlayExplanationMs={1000}
          />
        </div>
      </div></div>
      <p className="pv-note">התשובות: {questions.map((q) => answerText(q)).join(" · ")}</p>
    </>
  );
}

const results: [string, FinishResult][] = [
  ["עלית רמה", { score: 80, correct: 8, total: 10, played: 0, before: 0, after: 1, topicScore: 80 }],
  ["100", { score: 100, correct: 10, total: 10, played: 2, before: 2, after: 2, topicScore: 100 }],
  ["ציון טוב, נשאר", { score: 70, correct: 7, total: 10, played: 1, before: 1, after: 1, topicScore: 72 }],
  ["ירד רמה", { score: 30, correct: 3, total: 10, played: 1, before: 1, after: 0, topicScore: 45 }],
];

function Page() {
  return (
    <div className="pv">
      <h2 className="pv-h">1 · בתרגול — עונים נכון, ואז טועים (999)</h2>
      <PracticeDemo />
      <h2 className="pv-h">2 · מסך הסיום</h2>
      <div className="pv-results">
        {results.map(([label, r]) => (
          <figure key={label}>
            <div className="pv-phone"><div className="pv-scroll"><div className="cloud-kids-scope">
              <LevelResult result={r} nextLevel={r.after} onNext={() => {}} onHome={() => {}} />
            </div></div></div>
            <figcaption>{label}</figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<Page />);
