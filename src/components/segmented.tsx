import { SegmentedText } from "./SegmentedText";

/** Hebrew wrapped around an arithmetic run, split so the run can be isolated. Shared by
 *  every screen that renders question text with backtick-marked numbers inside it —
 *  Practice.tsx and the lesson screen both call this one, not a copy each. Kept in its
 *  own file, not alongside a component: mixing a component export with a plain function
 *  export in one file disables fast refresh for that file.
 *
 *  Learning text passes through here, so this is also where nikud is applied
 *  (docs/features/nikud): the component reads whether it is on for this screen. */
export function segmented(text: string) {
  return <SegmentedText text={text} />;
}
