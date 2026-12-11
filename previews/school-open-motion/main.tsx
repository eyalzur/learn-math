import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import "../../src/index.css";
import "../../src/App.css";
import "../../src/cloud/cloud.css";
import { grades } from "../../src/data/curriculum";
import type { LevelIndex } from "../../src/data/levels";
import { SchoolWorld, type OpenMotion, type WorldTopic } from "../../src/cloud/SchoolWorld";

// Review harness for docs/features/school-open-motion: the real map, demo data (not a real child),
// and a picker for the five ways a school's sheet can open. Nothing here talks to the server.
const MOTIONS: [OpenMotion, string][] = [
  ["grow", "1 · הבית נפתח לחלון"],
  ["zoom", "2 · זום פנימה"],
  ["drawer", "3 · מגירה מלמטה"],
  ["fade", "4 · החלפה רכה"],
  ["slide", "5 · החלקה הצידה"],
];
const seed: LevelIndex[] = [1, 0, 2, 1, 0, 2, 1, 0];
const topics: WorldTopic[] = grades.find((g) => g.id === "2")!.topicSets.map((t, i) => ({
  id: t.id, title: t.title, state: t.reviewed ? "open" : "soon",
  level: seed[i % seed.length], reached: seed[i % seed.length],
  score: i < 4 ? 70 + i * 7 : null, lessons: [],
}));

function Demo() {
  const [motion, setMotion] = useState<OpenMotion>("grow");
  return (
    <div className="cloud-kids-scope">
      <div role="toolbar" aria-label="סוג האנימציה" style={{ position: "fixed", insetInline: 8, top: 8, zIndex: 100, display: "flex", flexWrap: "wrap", gap: 6, justifyContent: "center", padding: 8, borderRadius: 18, background: "rgba(43,34,51,.88)" }}>
        {MOTIONS.map(([m, label]) => (
          <button key={m} type="button" aria-pressed={motion === m} onClick={() => setMotion(m)}
            style={{ font: "600 .85rem Rubik, sans-serif", padding: "7px 11px", minHeight: 0, borderRadius: 999, border: 0, boxShadow: "none", cursor: "pointer", background: motion === m ? "#fff" : "#ffffff2e", color: motion === m ? "#3f2a4f" : "#fff" }}>
            {label}
          </button>
        ))}
      </div>
      <SchoolWorld key={motion} name="נועם" gradeId="2" gradeLabel="כיתה ב׳" topics={topics} openMotion={motion} onStart={() => {}} showProfessor={false} />
      <div style={{ height: 1 }} />
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<StrictMode><Demo /></StrictMode>);
