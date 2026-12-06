import { useEffect, useState } from "react";
import hello1 from "../assets/world/professor/hello-1.webp";
import hello2 from "../assets/world/professor/hello-2.webp";
import talk from "../assets/world/professor/talk.webp";
import happy from "../assets/world/professor/happy.webp";
import jump from "../assets/world/professor/jump.webp";
import sad from "../assets/world/professor/sad.webp";
import ohno from "../assets/world/professor/ohno.webp";
import idle from "../assets/world/professor/idle.webp";
import "./professor.css";

/** What the professor is doing (docs/features/app-name-splash). Poses cut from one Gemini pose sheet
 *  (assets/ai-art/gemini/professor/poses-1.jpg), all on the same canvas and baseline, so swapping
 *  frames never moves him. */
export type ProfessorMood = "hello" | "talk" | "happy" | "jump" | "sad" | "ohno" | "idle";

/** The frames each mood cycles through, and how long each frame stays. */
const MOODS: Record<ProfessorMood, { frames: string[]; ms: number }> = {
  hello: { frames: [hello1, hello2], ms: 260 }, // waving and talking: hand and mouth move together
  talk: { frames: [talk, idle], ms: 180 },
  happy: { frames: [happy, idle], ms: 320 },
  jump: { frames: [idle, jump, happy], ms: 240 },
  sad: { frames: [sad], ms: 1000 },
  ohno: { frames: [ohno], ms: 1000 },
  idle: { frames: [idle], ms: 1000 },
};
const ALL = [hello1, hello2, talk, happy, jump, sad, ohno, idle];

const reducedMotion = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** The professor, animated. Decorative: the words he says live in the page, not in the picture. */
export function Professor({ mood, className = "" }: { mood: ProfessorMood; className?: string }) {
  const { frames, ms } = MOODS[mood];
  const [i, setI] = useState(0);
  useEffect(() => {
    setI(0);
    if (frames.length < 2 || reducedMotion()) return;
    const t = window.setInterval(() => setI((x) => (x + 1) % frames.length), ms);
    return () => window.clearInterval(t);
  }, [frames, ms]);
  const shown = frames[i % frames.length];
  return (
    <span className={`prof prof-${mood} ${className}`} aria-hidden="true">
      {/* Every frame stays in the DOM (decoded once), only the current one is visible: no flicker. */}
      {ALL.map((src) => (
        <img key={src} src={src} alt="" draggable={false} className={src === shown ? "on" : undefined} />
      ))}
    </span>
  );
}
