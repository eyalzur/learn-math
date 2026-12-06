import { useState } from "react";
import { createRoot } from "react-dom/client";
import "../../src/index.css";
import "../../src/App.css";
import "../../src/cloud/cloud.css";
import "./extra.css";
import { Splash } from "../../src/cloud/Splash";
import { Professor, type ProfessorMood } from "../../src/cloud/Professor";
import { SchoolWorld, type WorldTopic } from "../../src/cloud/SchoolWorld";
import { gradeById } from "../../src/data/curriculum";

// Mock-first harness (docs/features/app-name-splash): the real splash over the real map.
const topics: WorldTopic[] = gradeById("2").topicSets.map((t, i) => ({
  id: t.id, title: t.title, state: "open", level: (i % 3) as 0 | 1 | 2, reached: (i % 3) as 0 | 1 | 2, score: null, lessons: [],
}));

const MOODS: [ProfessorMood, string][] = [["hello", "אומר שלום"], ["talk", "מדבר"], ["happy", "שמח"], ["jump", "קופץ"], ["sad", "עצוב"], ["ohno", "תופס את הראש"], ["idle", "עומד"]];

function Gallery() {
  return (
    <div className="pv-gallery">
      {MOODS.map(([m, label]) => (
        <figure key={m}>
          <Professor mood={m} />
          <figcaption>{label}</figcaption>
        </figure>
      ))}
    </div>
  );
}

function Phone() {
  const [run, setRun] = useState(0);
  const [splash, setSplash] = useState(true);
  return (
    <div className="pv">
      <div className="pv-bar">
        <button type="button" onClick={() => { setSplash(true); setRun((r) => r + 1); }}>לפתוח שוב את האפליקציה</button>
      </div>
      <div className="pv-phone"><div className="pv-scroll">
        <div className="cloud-kids-scope">
          <SchoolWorld name="נועם" gradeId="2" gradeLabel="כיתה ב׳" topics={topics} onStart={() => {}} />
          {splash && <Splash key={run} onDone={() => setSplash(false)} />}
        </div>
      </div></div>
      <h2 className="pv-h">כל המצבים של הפרופסור</h2>
      <Gallery />
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<Phone />);
