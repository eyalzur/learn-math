import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "../../src/index.css";
import "../../src/App.css";
import "../../src/cloud/cloud.css";
import { grades } from "../../src/data/curriculum";
import type { LevelIndex } from "../../src/data/levels";
import { SchoolWorld, type WorldTopic } from "../../src/cloud/SchoolWorld";

// Review harness for docs/features/school-open-bounce: the real map with demo data (not a real child).
// Tap a school: it springs to the middle of the screen, then the sheet pops open. Nothing here talks to the server.
const seed: LevelIndex[] = [1, 0, 2, 1, 0, 2, 1, 0];
const topics: WorldTopic[] = grades.find((g) => g.id === "2")!.topicSets.map((t, i) => ({
  id: t.id, title: t.title, state: t.reviewed ? "open" : "soon",
  level: seed[i % seed.length], reached: seed[i % seed.length],
  score: i < 4 ? 70 + i * 7 : null, lessons: [],
}));

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <div className="cloud-kids-scope">
      <SchoolWorld name="נועם" gradeId="2" gradeLabel="כיתה ב׳" topics={topics} onStart={() => {}} />
    </div>
  </StrictMode>,
);
