// The KB tool's source is the shared copy at ~/.claude/skills/kb/tools (used by every app and
// by the kb-add / kb-ask skills). This folder is an exact copy of it, kept in the repo only so
// GitHub Actions — which cannot see ~/.claude — can run `npm run kb -- lint`.
// Never edit kb.mjs / lib.mjs / kb.test.mjs here: change the shared copy, then run
//   npm run kb:sync            copy the shared tool in
//   npm run kb:sync -- --check fail if this copy differs from the shared one
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const FILES = ["kb.mjs", "lib.mjs", "kb.test.mjs"];
const here = path.dirname(fileURLToPath(import.meta.url));
const shared = process.env.KB_TOOLS ?? path.join(os.homedir(), ".claude/skills/kb/tools");
const check = process.argv.includes("--check");

if (!fs.existsSync(path.join(shared, "kb.mjs"))) {
  console.error(`shared KB tool not found at ${shared} (set KB_TOOLS)`);
  process.exit(check ? 0 : 1); // nothing to compare against (e.g. CI) is not a failure
}
const differ = FILES.filter((f) => {
  const a = fs.readFileSync(path.join(shared, f), "utf8");
  const b = fs.existsSync(path.join(here, f)) ? fs.readFileSync(path.join(here, f), "utf8") : null;
  return a !== b;
});
if (check) {
  if (differ.length) {
    console.error(`scripts/kb is out of date with ${shared}: ${differ.join(", ")} — run npm run kb:sync`);
    process.exit(1);
  }
  console.log("scripts/kb matches the shared KB tool");
} else {
  for (const f of FILES) fs.copyFileSync(path.join(shared, f), path.join(here, f));
  console.log(differ.length ? `updated: ${differ.join(", ")}` : "already up to date");
}
