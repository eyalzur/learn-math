import { useEffect, useState } from "react";
import bg from "../assets/world/bg-campus.webp";
import { Professor } from "./Professor";
import "./splash.css";

/** How long the splash stays (docs/features/app-name-splash: the user asked for 1–1.5s). */
export const SPLASH_MS = 1500;
const FADE_MS = 280;

/** The name, one letter at a time so each can pop in with its own colour. Real text (not a picture),
 *  so the Hebrew is always right; RTL order comes from the page. */
const NAME = "חשבונדו";
/** Math signs floating around the name — decoration only. */
const SIGNS: [string, number, number][] = [
  ["+", 10, 30], ["−", 84, 24], ["×", 22, 52], ["÷", 78, 50], ["=", 6, 70], ["2", 90, 68], ["7", 30, 16], ["½", 66, 14],
]; // [sign, left %, top %]

/**
 * The kids' app's splash (docs/features/app-name-splash): the name "חשבונדו" as a playful wordmark
 * and the professor waving and saying hello, on the map's sky and grass. Shown once per app opening,
 * over the app, which loads under it.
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
    <div className={`splash${leaving ? " leaving" : ""}`} role="status" aria-label={NAME} style={{ ["--bg-art" as string]: `url(${bg})` }}>
      <div className="splash-sky" aria-hidden="true" />
      <div className="splash-signs" aria-hidden="true">
        {SIGNS.map(([s, x, y], i) => (
          <span key={i} className="splash-sign" style={{ ["--i" as string]: i, left: `${x}%`, top: `${y}%` }}>{s}</span>
        ))}
      </div>
      <h1 className="splash-name" aria-hidden="true">
        {[...NAME].map((ch, i) => (
          <span key={i} className="splash-letter" style={{ ["--i" as string]: i }}>{ch}</span>
        ))}
      </h1>
      <div className="splash-hero">
        <div className="splash-bubble" aria-hidden="true">שלום!</div>
        <Professor mood="hello" className="splash-professor" />
      </div>
    </div>
  );
}
