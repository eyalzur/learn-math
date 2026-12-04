/**
 * Words the automatic vowelling (Dicta, see scripts/nikud/build.tsx) reads wrongly in this
 * app's maths context. Each wins over whatever the generated data says, in every text.
 *
 * Keyed by the plain spelling as the app writes it. Add a word here when a review finds a
 * wrong reading; keep a note of why.
 */
export const NIKUD_FIXES: Record<string, string> = {
  // "מחברים" is always the verb "to add" here — Dicta often read "from friends".
  מחברים: "מְחַבְּרִים",
  // "מפרקים" — taking a ten apart (verb), not "joints".
  מפרקים: "מְפָרְקִים",
  // A notebook, not "from the company of".
  מחברת: "מַחְבֶּרֶת",
  // "שווה" in "= / שווה בשווה" — never "worth".
  שווה: "שָׁוֶה",
  // Tens (the place value), not "dozens of".
  עשרות: "עֲשָׂרוֹת",
  // "מראה" — the verb "shows", not a mirror.
  מראה: "מַרְאֶה",
  // In the units (plural), not "in unity".
  ביחידות: "בַּיְּחִידוֹת",
  // A part, not "smooth".
  חלק: "חֵלֶק",
  // Change (money).
  עודף: "עֹדֶף",
  // A whole (feminine), not the name Shlomo.
  שלמה: "שְׁלֵמָה",
  // A hexagon.
  משושה: "מְשֻׁשֶּׁה",
  // A metre.
  מטר: "מֶטֶר",
  // In a row, not "news".
  בשורה: "בְּשׁוּרָה",
  // "a number" — Dicta often chose the construct form (מִסְפַּר) in "איזה מספר בא אחרי".
  מספר: "מִסְפָּר",
  // The number, not "the storyteller".
  המספר: "הַמִּסְפָּר",
};
