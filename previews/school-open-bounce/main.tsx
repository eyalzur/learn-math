import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import "../../src/index.css";
import "../../src/App.css";
import "../../src/cloud/cloud.css";
import { grades } from "../../src/data/curriculum";
import type { LevelIndex } from "../../src/data/levels";
import { SchoolWorld, type OpenStyle, type WorldTopic } from "../../src/cloud/SchoolWorld";

// Review harness for docs/features/school-open-bounce: the real map with demo data (not a real child).
// Tap a school: it springs to the middle of the screen, then the sheet opens. Pick one of three at the top.
const seed: LevelIndex[] = [1, 0, 2, 1, 0, 2, 1, 0];
const topics: WorldTopic[] = grades.find((g) => g.id === "2")!.topicSets.map((t, i) => ({
  id: t.id, title: t.title, state: t.reviewed ? "open" : "soon",
  level: seed[i % seed.length], reached: seed[i % seed.length],
  score: i < 4 ? 70 + i * 7 : null, lessons: [],
}));
const NAMES: Record<OpenStyle, string> = { 1: "1 · עדין", 2: "2 · קפיצי", 3: "3 · שובב" };

function Harness() {
  const [style, setStyle] = useState<OpenStyle>(2);
  return (
    <>
      <div style={{ position: "fixed", top: 0, insetInline: 0, zIndex: 50, display: "flex", gap: 6, justifyContent: "center", padding: "8px 6px", background: "rgba(255,255,255,.92)", boxShadow: "0 1px 6px rgba(0,0,0,.12)", fontFamily: "Rubik, sans-serif" }}>
        {([1, 2, 3] as OpenStyle[]).map((s) => (
          <button key={s} type="button" onClick={() => setStyle(s)} style={{ padding: "8px 12px", borderRadius: 999, border: "2px solid #c2185b", background: s === style ? "#c2185b" : "#fff", color: s === style ? "#fff" : "#c2185b", fontWeight: 600, fontSize: 15 }}>{NAMES[s]}</button>
        ))}
      </div>
      <div className="cloud-kids-scope" style={{ paddingTop: 52 }}>
        <SchoolWorld key={style} name="נועם" gradeId="2" gradeLabel="כיתה ב׳" topics={topics} onStart={() => {}} openStyle={style} />
      </div>
    </>
  );
}

createRoot(document.getElementById("root")!).render(<StrictMode><Harness /></StrictMode>);
