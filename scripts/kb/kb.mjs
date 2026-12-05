#!/usr/bin/env node
// Shared knowledge-base CLI (OKF v0.3) — one copy for every app; each app owns only its bundle folder.
// Usage: node ~/.claude/skills/kb/tools/kb.mjs <command> [--root <bundle dir>]
// The bundle is found from the working directory (see findRoot in lib.mjs) unless --root or KB_ROOT is given.
//   where                    print the bundle root this command would use
//   index [--check]          rebuild every index.md from frontmatter (--check: fail if out of date)
//   search "text" [-k N]     ranked matches (path — title — description). 0 LLM tokens.
//   lint [--dupes]           structure, OKF shape, links, identity, near-duplicates, index freshness
//   validate [--strict]      run the official OKF validator (okf/validate.py)
//   stale                    concepts whose source file changed since they were written
//   trust [tier]             trust tier per concept (unverified | machine-confirmed | human-reviewed)
//   verify <concept.md> --by human:<id>   record that a person confirmed a concept (only when they said so)
//   hash <file>              short hash to paste into a source's `x-kb-hash:`
//   log <Creation|Update|Deprecation> "text"
//   init <dir> --title T --description D --by <actor> [--language L] [--license SPDX] [--dirs "slug=desc;slug=desc"]
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { loadBundle, writeIndexes, search, lint, stale, sha, appendLog, findRoot, trust, addVerification, initBundle } from "./lib.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const opt = (name) => {
  const i = argv.indexOf(name);
  if (i < 0) return undefined;
  const v = argv[i + 1];
  argv.splice(i, 2);
  return v;
};
const explicitRoot = opt("--root") ?? process.env.KB_ROOT;
const [cmd, ...args] = argv;
const flag = (n) => args.includes(n);
const die = (m) => { console.error(m); process.exit(2); };
const root = () => { try { return path.resolve(explicitRoot ?? findRoot()); } catch (e) { die(e.message); } };

switch (cmd) {
  case "where":
    console.log(root());
    break;
  case "index": {
    const changed = writeIndexes(loadBundle(root()), { check: flag("--check") });
    console.log(changed.length ? `${flag("--check") ? "out of date" : "updated"}: ${changed.join(", ")}` : "indexes up to date");
    process.exit(flag("--check") && changed.length ? 1 : 0);
  }
  case "search": {
    const kIdx = args.indexOf("-k");
    const k = kIdx >= 0 ? Number(args[kIdx + 1]) : 5;
    const q = args.filter((a, i) => a !== "-k" && !(kIdx >= 0 && i === kIdx + 1) && !a.startsWith("--")).join(" ");
    const hits = search(loadBundle(root()), q, k);
    if (flag("--json")) console.log(JSON.stringify(hits, null, 1));
    else if (!hits.length) console.log("no match");
    else for (const h of hits) console.log(`${h.exact ? "EXACT " : ""}${h.score.toFixed(1)}  ${h.rel} — ${h.title} — ${h.description}${h.status !== "stable" ? ` [${h.status}]` : ""}`);
    break;
  }
  case "lint": {
    const { errors, warns, report } = lint(loadBundle(root()), { dupes: flag("--dupes") });
    for (const w of warns) console.log(`warn  ${w}`);
    for (const r of report) console.log(`similar  ${r}`);
    for (const e of errors) console.log(`ERROR ${e}`);
    console.log(errors.length ? `${errors.length} error(s)` : "kb ok");
    process.exit(errors.length ? 1 : 0);
  }
  case "validate": {
    const venv = path.join(here, ".venv", "bin", "python");
    const py = fs.existsSync(venv) ? venv : "python3";
    const r = spawnSync(py, ["-I", path.join(here, "okf", "validate.py"), root(), ...args], { stdio: "inherit" });
    if (r.status === 2 && !fs.existsSync(venv)) console.error(`setup: python3 -m venv ${path.join(here, ".venv")} && ${venv} -m pip install pyyaml`);
    process.exit(r.status ?? 2);
  }
  case "stale": {
    const out = stale(loadBundle(root()));
    console.log(out.length ? out.join("\n") : "nothing stale");
    break;
  }
  case "trust": {
    const rows = trust(loadBundle(root()));
    const want = args[0];
    const counts = {};
    for (const r of rows) counts[r.tier] = (counts[r.tier] ?? 0) + 1;
    for (const r of rows) if (!want || r.tier === want) console.log(`${r.tier.padEnd(17)} ${r.status.padEnd(10)} ${r.rel}`);
    console.log(Object.entries(counts).map(([t, n]) => `${t}: ${n}`).join(" · ") || "no concepts");
    break;
  }
  case "verify": {
    const by = opt("--by") ?? (() => { const i = args.indexOf("--by"); return i >= 0 ? args[i + 1] : undefined; })();
    const target = args.find((a) => a.endsWith(".md"));
    if (!target || !by) die("usage: kb verify <concept.md> --by human:<id>");
    const file = path.isAbsolute(target) ? target : fs.existsSync(target) ? path.resolve(target) : path.join(root(), target.replace(/^\//, ""));
    try { console.log(`${path.relative(root(), file)}: ${addVerification(file, by)}`); } catch (e) { die(e.message); }
    break;
  }
  case "hash":
    console.log(sha(args[0]));
    break;
  case "log":
    appendLog(root(), args[0], args.slice(1).join(" "));
    console.log("logged");
    break;
  case "init": {
    const dir = args[0] && !args[0].startsWith("--") ? args[0] : explicitRoot;
    if (!dir) die("usage: kb init <dir> --title T --description D --by <actor> [...]");
    const dirs = Object.fromEntries((opt("--dirs") ?? "").split(";").filter(Boolean).map((p) => { const [k, ...v] = p.split("="); return [k.trim(), v.join("=").trim()]; }));
    try {
      const r = initBundle(dir, { title: opt("--title"), description: opt("--description"), language: opt("--language"), license: opt("--license"), by: opt("--by"), dirs });
      console.log(`created ${r}`);
    } catch (e) { die(e.message); }
    break;
  }
  default:
    console.log("usage: kb.mjs where|index|search|lint|validate|stale|trust|verify|hash|log|init  [--root <dir>]  (see header of kb.mjs)");
    process.exit(cmd ? 1 : 0);
}
