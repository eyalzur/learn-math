import { useEffect, useMemo } from "react";
import type { ExplainAnimation as AnimSpec } from "../../data/explainAnimation";
import { sceneFor } from "./scenes";
import { SceneSvg, useScenePlayer } from "./ExplainPlayer";
import "./explainAnim.css";
import { useNikud } from "../nikudContext";

/**
 * The animation block inside "איך פותרים?" (docs/features/grade1-explain-animations):
 * the drawing, a caption for the current step, and a play / replay button. Nothing moves
 * until the button is pressed. The panel around it already shows the steps and the
 * analogy, so the block shows neither. Give it a `key` per question so a new question
 * starts from the first frame.
 */
export function ExplainAnimation({ anim, autoPlayMs }: { anim: AnimSpec; autoPlayMs?: number }) {
  const scene = useMemo(() => sceneFor(anim), [anim]);
  const { p, started, done, caption, play } = useScenePlayer(scene);
  // The kids' app starts it by itself, a moment after the explanation appears (user, 2026-12-06:
  // "בכישלון אני רוצה שהאנימציה תתחיל מיד אחרי שנייה שאני רואה את ה-UI"). Elsewhere: on the button only.
  useEffect(() => {
    if (autoPlayMs === undefined) return;
    const t = window.setTimeout(play, autoPlayMs);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoPlayMs]);
  // Each caption line on its own: "sentence\nmaths", vowelled per line as it was built.
  const nikud = useNikud();
  return (
    <figure className="na-block" data-anim={anim.kind}>
      <SceneSvg scene={scene} p={p} />
      <figcaption className="na-caption" aria-live="polite">
        {(caption ?? "לוחצים על ״מראים לי״ ורואים איך פותרים.").split("\n").map(nikud).join("\n")}
      </figcaption>
      <button className="na-play" type="button" onClick={play}>
        {!started ? "מראים לי" : done ? "שוב" : "מההתחלה"}
      </button>
    </figure>
  );
}
