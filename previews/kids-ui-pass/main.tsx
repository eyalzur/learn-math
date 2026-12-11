import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "../../src/index.css";
import "../../src/App.css";
import "../../src/cloud/cloud.css";
import "./extra.css";
import { SchoolWorld, type WorldTopic } from "../../src/cloud/SchoolWorld";
import { KidMenu } from "../../src/cloud/KidMenu";
import { KidsApp } from "../../src/cloud/KidsApp";
import { Practice } from "../../src/components/Practice";
import { ProfessorReaction } from "../../src/cloud/ProfessorReaction";
import { LevelResult } from "../../src/cloud/LevelResult";
import { grades, gradeById } from "../../src/data/curriculum";
import { avatarFor } from "../../src/data/avatars";
import type { CloudApi } from "../../src/cloud/server/types";

// Review harness for docs/features/kids-ui-pass (PR #167): the real kids screens with demo data.
// Nothing here talks to the server.

function topicsOf(gradeId: string): WorldTopic[] {
  return gradeById(gradeId).topicSets.map((t, i) => ({
    id: t.id, title: t.title, state: "open",
    level: (i % 3) as 0 | 1 | 2, reached: (i % 3) as 0 | 1 | 2,
    score: i < 3 ? 60 + i * 12 : null, lessons: [],
  }));
}

function MapTab() {
  const [gradeId, setGradeId] = useState("2");
  const [tick, setTick] = useState(0);
  const [name, setName] = useState("נועם");
  const [avatar, setAvatar] = useState("fox");
  return (
    <div className="pv-scroll"><div className="cloud-kids-scope">
      <SchoolWorld
        name={name} gradeId={gradeId} gradeLabel={gradeById(gradeId).label}
        topics={topicsOf(gradeId)} onStart={() => {}}
        onGradeSign={() => setTick((n) => n + 1)}
        corner={
          <KidMenu
            name={name} avatarId={avatar} avatarEmoji={avatarFor({ id: "demo", avatar }).emoji}
            grades={grades.map((g) => ({ id: g.id, label: g.label, letter: `${g.shortLabel}׳` }))}
            gradeId={gradeId} onGrade={setGradeId} openGrade={tick}
            onSaveProfile={async (nm, av) => { setName(nm); setAvatar(av); }}
          />
        }
      />
    </div></div>
  );
}

const topic = gradeById("2").topicSets[0];
const questions = topic.levels[0].questions.slice(0, 10);
function PracticeTab() {
  const [run, setRun] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => {
      [...document.querySelectorAll<HTMLButtonElement>(".pv-phone button")].find((b) => b.textContent?.trim() === "9")?.click();
      setTimeout(() => [...document.querySelectorAll<HTMLButtonElement>(".pv-phone button")].find((b) => b.textContent?.trim() === "בדיקה")?.click(), 120);
    }, 500);
    return () => clearTimeout(t);
  }, [run]);
  return (
    <div className="pv-scroll"><div className="cloud-kids-scope">
      <Practice
        key={run} lesson={{ title: topic.title, questions }} readAloud={false} studentId="demo"
        onDisableReadAloud={() => {}} onAnswered={() => {}}
        onFinish={() => setRun((r) => r + 1)} onExit={() => setRun((r) => r + 1)}
        titleBadge={{ text: "רמה קלה", tone: "easy" }}
        reaction={(correct, i) => <ProfessorReaction correct={correct} index={i} />}
        dock
      />
    </div></div>
  );
}

function ResultTab() {
  return (
    <div className="pv-scroll"><div className="cloud-kids-scope">
      <LevelResult result={{ score: 80, correct: 8, total: 10, played: 0, before: 0, after: 1, topicScore: 75 }} nextLevel={1} onNext={() => {}} onHome={() => {}} />
    </div></div>
  );
}

function LandingTab() {
  useEffect(() => { try { localStorage.clear(); } catch { /* sandbox */ } }, []);
  return <div className="pv-scroll"><KidsApp api={{} as CloudApi} /></div>;
}

const TABS: [string, string, () => React.ReactElement][] = [
  ["1 · מפה", "נוגעים בשלט הוורוד \"כיתה ב׳\" למעלה מימין. מחכים 6 שניות: הבועה של הפרופסור נעלמת. נוגעים בפרופסור: היא חוזרת.", MapTab],
  ["2 · אחרי טעות", "השאלה נענית לבד בתשובה לא נכונה (9). רואים מה כתוב אחרי טעות, ואת \"הבא\" למטה.", PracticeTab],
  ["3 · סוף שיעור", "המסך שבסוף שיעור: ציון אחד, וכפתור \"חזרה למפה\".", ResultTab],
  ["4 · מסך פתיחה", "מה שרואה ילד שעוד אין לו פרופיל (אחרי מסך השם).", LandingTab],
];

function Page() {
  const [tab, setTab] = useState(0);
  const [, hint, Tab] = TABS[tab];
  return (
    <div className="pv">
      <div className="pv-tabs" role="toolbar">
        {TABS.map(([t], i) => <button key={t} type="button" aria-pressed={tab === i} onClick={() => setTab(i)}>{t}</button>)}
      </div>
      <p className="pv-hint">{hint}</p>
      <div className="pv-phone"><Tab key={tab} /></div>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<Page />);
