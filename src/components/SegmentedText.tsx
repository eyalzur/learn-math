import { promptSegments } from "../data/curriculum";
import { useNikud } from "./nikudContext";

/** Learning text with its backtick-marked runs isolated (see segmented.tsx), vowelled first
 *  when nikud is on — the whole text at once, so it matches its vowelling template. */
export function SegmentedText({ text }: { text: string }) {
  const nikud = useNikud();
  return (
    <>
      {promptSegments(nikud(text)).map((segment, i) =>
        segment.kind === "math" ? (
          <span key={i} className="prompt-math">
            {segment.value}
          </span>
        ) : (
          <span key={i}>{segment.value}</span>
        ),
      )}
    </>
  );
}
