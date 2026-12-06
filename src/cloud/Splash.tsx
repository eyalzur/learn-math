import { useEffect, useState } from "react";
import professor from "../assets/world/professor.webp";
import bg from "../assets/world/bg-campus.webp";
import "./splash.css";

/** How long the splash stays (docs/features/app-name-splash: about 1.2s, between 1 and 1.5). */
export const SPLASH_MS = 1200;
const FADE_MS = 250;

/**
 * The kids' app's splash (docs/features/app-name-splash): the name "חשבונדו" and the professor
 * waving, on the map's sky and grass. Shown once per app opening, over the app, which loads under it.
 */
export function Splash({ onDone }: { onDone: () => void }) {
  const [leaving, setLeaving] = useState(false);
  useEffect(() => {
    const a = window.setTimeout(() => setLeaving(true), SPLASH_MS - FADE_MS);
    const b = window.setTimeout(onDone, SPLASH_MS);
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(b);
    };
  }, [onDone]);
  return (
    <div className={`splash${leaving ? " leaving" : ""}`} role="status" aria-label="חשבונדו" style={{ ["--bg-art" as string]: `url(${bg})` }}>
      <div className="splash-sky" aria-hidden="true" />
      <h1 className="splash-name">חשבונדו</h1>
      <img className="splash-professor" src={professor} alt="" draggable={false} />
    </div>
  );
}
