import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import "../../src/index.css";
import "../../src/App.css";
import "../../src/cloud/cloud.css";
import { grades } from "../../src/data/curriculum";
import type { LevelIndex } from "../../src/data/levels";
import { SchoolWorld, type WorldTopic } from "../../src/cloud/SchoolWorld";

/** Demo progress in grade ב׳ (not a real child): one lesson left half-way, one topic never opened. */
const day = (n: number) => new Date(Date.now() - n * 86_400_000).toISOString();
type Seed = { level: LevelIndex; scores: number[]; halfway?: number };
const seed: Seed[] = [
  { level: 1, scores: [70, 90, 80] },
  { level: 0, scores: [60], halfway: 3 },
  { level: 2, scores: [90, 80, 100] },
];

function topics(): WorldTopic[] {
  return grades.find((g) => g.id === "2")!.topicSets.map((t, i) => {
    const s = seed[i];
    const lessons = (s?.scores ?? []).map((score, k) => ({ at: day(k + 1), level: s!.level, score }));
    return {
      id: t.id,
      title: t.title,
      state: t.reviewed ? "open" : "soon",
      level: s?.level ?? 0,
      reached: s?.level ?? 0,
      score: lessons.length ? Math.round(lessons.reduce((n, x) => n + x.score, 0) / lessons.length) : null,
      lessons,
      inProgress: s?.halfway !== undefined,
      ...(s?.halfway !== undefined ? { progress: { answered: s.halfway, total: 10 } } : {}),
    };
  });
}

function Demo() {
  const [note, setNote] = useState("");
  const [key, setKey] = useState(0);
  const list = topics();
  return (
    <div className="cloud-kids-scope">
      {note && (
        <div role="status" className="demo-note" style={{ position: "fixed", inset: "40% 16px auto", zIndex: 99, padding: 16, borderRadius: 16, background: "#fff", textAlign: "center", fontWeight: 700, boxShadow: "0 6px 20px #0004" }}>
          {note}
          <br />
          <button type="button" onClick={() => { setNote(""); setKey((k) => k + 1); }} style={{ marginTop: 10 }}>↺ חזרה למפה</button>
        </div>
      )}
      <SchoolWorld
        key={key}
        name="נועם"
        gradeId="2"
        gradeLabel="כיתה ב׳"
        topics={list}
        onStart={(id, l) => setNote(`כאן נפתח השיעור: ${list.find((t) => t.id === id)?.title}${l !== null ? `, רמה ${["קלה", "בינונית", "קשה"][l]}` : " — ממשיכים מאיפה שעצרנו"}`)}
      />
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<StrictMode><Demo /></StrictMode>);
