import { createContext, useContext } from "react";
import { withNikud } from "../data/nikud";

/**
 * Whether learning text on this screen is shown with nikud (docs/features/nikud). App
 * provides it around the lesson and practice screens; everywhere else (menus, buttons)
 * the default — off — applies.
 */
export const NikudContext = createContext(false);

/** Returns a function that vowels learning text when nikud is on, and passes it through
 *  unchanged otherwise. Display only — never use its output for speech or checking. */
export function useNikud(): (text: string) => string {
  const on = useContext(NikudContext);
  return on ? withNikud : (text) => text;
}
