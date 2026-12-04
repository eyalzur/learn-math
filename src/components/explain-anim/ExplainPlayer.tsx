import { useEffect, useRef, useState } from "react";
import type { Scene } from "./sceneKit";
import { W, H } from "./geometry";

const BEAT_MS = 1150;
/** Read at play time, not load time, so a change of the system setting is honoured. */
const reducedMotion = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Plays any Scene on a click: moves p from 0 to scene.beats and shows the caption of the
 * current beat. Knows nothing about numbers or questions.
 */
export function useScenePlayer(scene: Scene) {
  const [p, setP] = useState(0);
  const [started, setStarted] = useState(false);
  const raf = useRef(0);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  function play() {
    cancelAnimationFrame(raf.current);
    setStarted(true);
    if (reducedMotion()) return setP(scene.beats);
    const t0 = performance.now();
    const tick = (now: number) => {
      const v = Math.min(scene.beats, (now - t0) / BEAT_MS);
      setP(v);
      if (v < scene.beats) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  }
  const done = started && p >= scene.beats;
  const caption = !started ? null : scene.captionAt ? scene.captionAt(p) : scene.captions[Math.min(scene.captions.length - 1, Math.floor(p))];
  return { p: started ? p : 0, started, done, caption, play };
}

/** The picture of a scene at progress p. */
export function SceneSvg({ scene, p }: { scene: Scene; p: number }) {
  return (
    <svg className="na-svg" viewBox={`0 0 ${W} ${scene.h ?? H}`} role="img" aria-label={scene.captions.join(" ")}>
      {scene.draw(p)}
    </svg>
  );
}
