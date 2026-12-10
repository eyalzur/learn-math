import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "../../src/index.css";
import "../../src/App.css";
import "../../src/cloud/cloud.css";
import "./extra.css";
import { Practice } from "../../src/components/Practice";
import { ProfessorReaction } from "../../src/cloud/ProfessorReaction";
import { LevelResult } from "../../src/cloud/LevelResult";
import { gradeById } from "../../src/data/curriculum";
import { answerText } from "../../src/data/answerCheck";
import type { FinishResult } from "../../src/cloud/server/types";

// Mock-first harness (docs/features/kids-practice-result-design): the real practice screen and the real
// end-of-lesson screen, in the new shared language.
document.documentElement.classList.add("kids-app");
const topic = gradeById("8").topicSets.find((t) => t.title === "ביטויים אלגבריים")!;
const questions = topic.levels[2].questions.slice(0, 10);

function PracticeDemo({ wrongFirst }: { wrongFirst: boolean }) {
  const [run, setRun] = useState(0);
  useEffect(() => {
    if (!wrongFirst) return;
    const t = setTimeout(() => {
      const key = [...document.querySelectorAll<HTMLButtonElement>(".number-pad button, button")].find((b) => b.textContent?.trim() === "1");
      key?.click();
      setTimeout(() => [...document.querySelectorAll<HTMLButtonElement>("button")].find((b) => b.textContent?.trim() === "בדיקה")?.click(), 80);
    }, 400);
    return () => clearTimeout(t);
  }, [run, wrongFirst]);
  return (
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
        titleBadge={{ text: "רמה קשה", tone: "hard" }}
        reaction={(correct, i) => <ProfessorReaction correct={correct} index={i} />}
        autoPlayExplanationMs={1000}
        dock
      />
    </div>
  );
}

const RESULTS: [string, FinishResult][] = [
  ["סיום: עלית רמה", { score: 80, correct: 8, total: 10, played: 0, before: 0, after: 1, topicScore: 75 }],
  ["סיום: נשארת", { score: 70, correct: 7, total: 10, played: 0, before: 0, after: 0, topicScore: 70 }],
  ["סיום: 100", { score: 100, correct: 10, total: 10, played: 2, before: 2, after: 2, topicScore: 96 }],
  ["סיום: קשה היה", { score: 30, correct: 3, total: 10, played: 1, before: 1, after: 0, topicScore: 48 }],
];

function Page() {
  const [tab, setTab] = useState(0);
  const tabs = ["תרגול: אחרי טעות", ...RESULTS.map(([n]) => n)];
  return (
    <>
      <div className="pv-tabs" role="toolbar">
        {tabs.map((t, i) => (
          <button key={t} type="button" aria-pressed={tab === i} onClick={() => setTab(i)}>{t}</button>
        ))}
      </div>
      {tab === 0 ? (
        <PracticeDemo wrongFirst />
      ) : (
        <div className="cloud-kids-scope">
          <LevelResult key={tab} result={RESULTS[tab - 1][1]} nextLevel={RESULTS[tab - 1][1].after} onNext={() => {}} onHome={() => {}} />
        </div>
      )}
    </>
  );
}
void answerText;
createRoot(document.getElementById("root")!).render(<Page />);
