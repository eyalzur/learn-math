/**
 * The two text rules nikud is keyed on, shared by the build script and the runtime so
 * they can never disagree.
 */

/** A Hebrew word: letters plus any vowel marks already on them. */
export const HEBREW_WORD = /[א-ת֑-ׇ]+/g;

/** The template of a text: every number becomes 7, so texts differing only in their
 *  numbers share one vowelling. */
export const templateOf = (text: string) => text.replace(/\d+/g, "7");

/** Removes vowel marks (and cantillation) — back to the plain spelling. */
export const stripNikud = (text: string) => text.replace(/[֑-ׇ]/g, "");
