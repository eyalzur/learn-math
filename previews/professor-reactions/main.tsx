import { useState } from "react";
import { createRoot } from "react-dom/client";
import "../../src/index.css";
import "../../src/App.css";
import "../../src/cloud/cloud.css";
import "./extra.css";
import { Practice } from "../../src/components/Practice";
import { ProfessorReaction } from "../../src/cloud/ProfessorReaction";
import { SchoolWorld, type WorldTopic } from "../../src/cloud/SchoolWorld";
import { gradeById } from "../../src/data/curriculum";
import { answerText } from "../../src/data/answerCheck";

// Mock-first harness (docs/features/professor-reactions): the real practice screen with the
// professor's reactions, every reaction side by side, and the map right after a level-up.
const topic = gradeById("2").topicSets.find((t) => t.title === "חיבור עד 100")!;
const questions = topic.levels[0].questions.slice(0, 10);

function PracticeDemo() {
  const [run, setRun] = useState(0);
  return (
    <>
      <div className="pv-bar">
        <button type="button" onClick={() => setRun((r) => r + 1)}>להתחיל שוב</button>
      </div>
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
          />
        </div>
      </div></div>
      <p className="pv-note">התשובות לשאלות כאן: {questions.map((q) => answerText(q)).join(" · ")}</p>
    </>
  );
}

function Gallery() {
  const items = [0, 1, 2, 3, 4].map((i) => [true, i] as const).concat([0, 1, 2, 3].map((i) => [false, i] as const));
  return (
    <div className="pv-gallery">
      {items.map(([c, i]) => (
        <figure key={`${c}-${i}`} className="feedback-demo">
          <ProfessorReaction correct={c} index={i} />
          <figcaption>{c ? "תשובה נכונה" : "תשובה לא נכונה"}</figcaption>
        </figure>
      ))}
    </div>
  );
}

const worldTopics: WorldTopic[] = gradeById("2").topicSets.map((t, i) => ({
  id: t.id, title: t.title, state: "open", level: (t.id === topic.id ? 1 : i % 2) as 0 | 1 | 2, reached: 1, score: t.id === topic.id ? 90 : null, lessons: [],
}));

function MapDemo() {
  const [n, setN] = useState(0);
  return (
    <>
      <div className="pv-bar"><button type="button" onClick={() => setN((x) => x + 1)}>שוב עלייה ברמה</button></div>
      <div className="pv-phone"><div className="pv-scroll">
        <div className="cloud-kids-scope">
          <SchoolWorld key={n} name="נועם" gradeId="2" gradeLabel="כיתה ב׳" topics={worldTopics} onStart={() => {}} celebrate={{ topicId: topic.id, from: 0 }} />
        </div>
      </div></div>
    </>
  );
}

function Page() {
  return (
    <div className="pv">
      <h2 className="pv-h">1 · בתרגול (הקלידו תשובה נכונה ולא נכונה)</h2>
      <PracticeDemo />
      <h2 className="pv-h">2 · כל התגובות</h2>
      <Gallery />
      <h2 className="pv-h">3 · במפה, אחרי עלייה ברמה</h2>
      <MapDemo />
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<Page />);
