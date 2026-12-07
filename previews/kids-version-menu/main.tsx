import { useState } from "react";
import { createRoot } from "react-dom/client";
import "../../src/index.css";
import "../../src/App.css";
import "../../src/cloud/cloud.css";
import "./extra.css";
import { SchoolWorld, type WorldTopic } from "../../src/cloud/SchoolWorld";
import { KidMenu } from "../../src/cloud/KidMenu";
import { grades, gradeById } from "../../src/data/curriculum";
import { avatarFor } from "../../src/data/avatars";

// Mock-first harness (docs/features/kids-version-menu): the real map, the real avatar menu and its
// dialogs, with demo data — nothing here talks to the server.

function topicsOf(gradeId: string): WorldTopic[] {
  return gradeById(gradeId).topicSets.map((t, i) => ({
    id: t.id,
    title: t.title,
    state: "open",
    level: (i % 3) as 0 | 1 | 2,
    reached: (i % 3) as 0 | 1 | 2,
    score: i < 3 ? 60 + i * 12 : null,
    lessons: [],
  }));
}

function Phone() {
  const [gradeId, setGradeId] = useState("2");
  const [name, setName] = useState("נועם");
  const [avatar, setAvatar] = useState("fox");
  const [readAloud, setReadAloud] = useState(true);
  const [pace, setPace] = useState("medium");
  const emoji = avatarFor({ id: "demo", avatar }).emoji;
  return (
    <div className="pv">
      <div className="pv-phone"><div className="pv-scroll">
        <div className="cloud-kids-scope">
          <SchoolWorld
            name={name}
            gradeId={gradeId}
            gradeLabel={gradeById(gradeId).label}
            topics={topicsOf(gradeId)}
            onStart={() => {}}
            corner={
              <KidMenu
                name={name}
                avatarId={avatar}
                avatarEmoji={emoji}
                grades={grades.map((g) => ({ id: g.id, label: g.label, letter: `${g.shortLabel}׳` }))}
                gradeId={gradeId}
                onGrade={setGradeId}
                onSaveProfile={async (nm, av) => { await new Promise((r) => setTimeout(r, 500)); setName(nm); setAvatar(av); }}
                settings={{ readAloud, onReadAloudChange: setReadAloud, paceLevel: pace, onPaceLevelChange: setPace }}
              />
            }
          />
        </div>
      </div></div>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<Phone />);
