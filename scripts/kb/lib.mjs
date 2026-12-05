// Shared helpers for the knowledge-base tools. No LLM, no network — plain files.
// Format: Open Knowledge Format (OKF) v0.3 — https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md
// Bundles that declare okf_version "0.2" (or none) keep working: path fields fall back to the bundle root (SPEC §6.2)
// and the v0.3-only house rules (x- keys, root index title/description) are not enforced on them.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { execSync } from "node:child_process";
import YAML from "yaml";

export const RESERVED = new Set(["index.md", "log.md"]);
export const MAX_LINES_WARN = 300;
export const MAX_LINES_ERROR = 400;
export const DEFAULT_VERSION = "0.3";
const SKIP_DIRS = new Set(["tools", "node_modules"]);

const FINAL = { ך: "כ", ם: "מ", ן: "נ", ף: "פ", ץ: "צ" };

/** Normalises text for matching: no niqqud, final letters folded (בלון ~ בלונים), lowercase. */
export function norm(s) {
  return String(s ?? "")
    .normalize("NFKD")
    .replace(/\p{M}/gu, "") // niqqud and Latin accents
    .toLowerCase()
    .replace(/[ךםןףץ]/g, (c) => FINAL[c])
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}
export const tokens = (s) => norm(s).split(" ").filter(Boolean);

/**
 * Cheap Hebrew stemming for search. Returns every plausible form of a token: as-is, without its
 * plural/feminine ending (ים ות ה), and with/without one leading prefix letter (ה ו ב כ ל מ ש).
 * All variants are indexed; a query token hits if any of its variants does ("בדיקות" ~ "הבדיקה").
 * Non-Hebrew tokens get a light English plural fold (transactions ~ transaction).
 */
export function variants(t) {
  if (!/^[א-ת]+$/.test(t)) {
    if (/^[a-z]+$/.test(t) && t.length > 3 && t.endsWith("s") && !t.endsWith("ss")) return [t, t.slice(0, -1)];
    return [t];
  }
  const noSuffix = (w) => (w.length > 3 && (w.endsWith("ימ") || w.endsWith("ות")) ? w.slice(0, -2) : w.length > 3 && w.endsWith("ה") ? w.slice(0, -1) : w);
  const out = new Set([t, noSuffix(t)]);
  if (t.length > 3 && "הובכלמש".includes(t[0])) { out.add(t.slice(1)); out.add(noSuffix(t.slice(1))); }
  return [...out];
}
const STOP = new Set(["מה", "למה", "איך", "מתי", "איפה", "מי", "כמה", "של", "את", "על", "עם", "זה", "זאת", "רק", "גם", "או", "אם", "כי", "לא", "יש", "אני", "הוא", "היא", "אנחנו", "ה", "אל", "מן",
  "the", "a", "an", "of", "is", "are", "to", "in", "on", "for", "and", "or", "how", "why", "what", "when", "where", "which", "do", "does", "we", "it"]);
const content = (s) => tokens(s).filter((t) => !STOP.has(t));
export const stems = (s) => content(s).flatMap(variants);

export function jaccard(a, b) {
  const A = new Set(a), B = new Set(b);
  if (!A.size || !B.size) return 0;
  let inter = 0;
  for (const x of A) if (B.has(x)) inter++;
  return inter / (A.size + B.size - inter);
}

const FM_RE = /^---\n([\s\S]*?)\n---\n?/;

export function parseDoc(raw) {
  const text = raw.replace(/\r\n/g, "\n").replace(/^﻿/, "");
  const m = text.match(FM_RE);
  if (!m) return { fm: null, body: text, error: "no frontmatter block" };
  try {
    const doc = YAML.parseDocument(m[1], { uniqueKeys: true });
    if (doc.errors.length) throw doc.errors[0];
    const fm = doc.toJS();
    if (!fm || typeof fm !== "object" || Array.isArray(fm)) return { fm: null, body: text.slice(m[0].length), error: "frontmatter is not a mapping" };
    return { fm, body: text.slice(m[0].length), fmRaw: m[0] };
  } catch (e) {
    return { fm: null, body: text.slice(m[0].length), error: `YAML error: ${String(e.message).split("\n")[0]}` };
  }
}

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith(".") || SKIP_DIRS.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith(".md")) out.push(p);
  }
  return out;
}

export function loadBundle(root) {
  root = path.resolve(root);
  const docs = [], reserved = [];
  for (const file of walk(root).sort()) {
    const rel = "/" + path.relative(root, file).split(path.sep).join("/");
    const raw = fs.readFileSync(file, "utf8");
    if (RESERVED.has(path.basename(file))) { reserved.push({ rel, file, raw }); continue; }
    const { fm, body, error } = parseDoc(raw);
    docs.push({ rel, file, raw, fm, body, error, lines: raw.split("\n").length });
  }
  const rootIndex = reserved.find((r) => r.rel === "/index.md");
  const rootParsed = rootIndex ? parseDoc(rootIndex.raw) : null;
  const rootFm = rootParsed?.fm ?? null;
  const version = rootFm?.okf_version != null ? String(rootFm.okf_version) : null;
  return { root, docs, reserved, rootFm, rootFmRaw: rootParsed?.fm ? rootParsed.fmRaw : null, version };
}

/** True when the bundle follows v0.3+ rules (a bundle that declares nothing is treated as new = current version). */
export function isV03(bundle) {
  const v = bundle.version;
  if (v == null) return true;
  const [maj, min] = v.split(".").map(Number);
  return maj > 0 || min >= 3;
}

export const aliasesOf = (d) => [...[].concat(d.fm?.["x-kb-aliases"] ?? []), ...[].concat(d.fm?.aliases ?? [])].map(String);
export const hashOf = (src) => src?.["x-kb-hash"] ?? src?.hash;
export const titleOf = (d) => String(d.fm?.title ?? path.basename(d.rel, ".md"));
export const isHidden = (d) => path.basename(d.rel).startsWith("_");

export function sha(file) {
  return crypto.createHash("sha1").update(fs.readFileSync(file)).digest("hex").slice(0, 8);
}

const SCHEME = /^[a-z][a-z0-9+.-]*:/i;

/** Resolves a markdown link in a body. `/x` = bundle root, anything else = relative to the file. Null for URLs. */
export function resolveLink(bundle, fromRel, target) {
  const t = decodeURIComponent(target.split("#")[0].split("?")[0]);
  if (!t || SCHEME.test(t) || t.startsWith("//")) return null;
  return t.startsWith("/")
    ? path.join(bundle.root, t)
    : path.resolve(path.dirname(path.join(bundle.root, fromRel)), t);
}

/**
 * Resolves a path-bearing frontmatter field (resource, sources[].resource, superseded_by, …) per SPEC §6.2.
 * v0.3: like a link. v0.2 or older: if the file-relative form does not exist, fall back to the bundle root.
 * Returns { file, fallback } or null for URLs / scope descriptors.
 */
export function resolvePathField(bundle, fromRel, value) {
  const v = String(value ?? "");
  if (!v || /\s/.test(v)) return null;
  const file = resolveLink(bundle, fromRel, v);
  if (!file) return null;
  if (!fs.existsSync(file) && !v.startsWith("/") && !isV03(bundle)) {
    const alt = path.join(bundle.root, v);
    if (fs.existsSync(alt)) return { file: alt, fallback: true };
  }
  return { file, fallback: false };
}

// ───────── finding the bundle ─────────
const isBundleDir = (d) => fs.existsSync(path.join(d, "_types.md"));
const SKIP_SCAN = new Set(["node_modules", "dist", "build", "coverage", "vendor", "out", "target"]);

/**
 * Finds the KB root for a working directory, so one shared CLI serves every app.
 * Order: inside a bundle (walk up) → scan the repo (≤4 levels, skipping dot-dirs and build dirs) for
 * directories holding `_types.md`. Several → the one whose app folder contains cwd; still ambiguous → throw.
 */
export function findRoot(cwd = process.cwd()) {
  cwd = path.resolve(cwd);
  for (let d = cwd; ; d = path.dirname(d)) {
    if (isBundleDir(d)) return d;
    if (path.dirname(d) === d) break;
  }
  let top = cwd;
  try { top = execSync("git rev-parse --show-toplevel", { cwd, stdio: ["ignore", "pipe", "ignore"] }).toString().trim(); } catch {
    // not a repo: look up to 3 levels up, never to the home directory or a top-level system dir
    const home = process.env.HOME ?? "/";
    for (let i = 0; i < 3 && path.dirname(top) !== top && path.dirname(path.dirname(top)) !== path.dirname(top) && path.dirname(top) !== home; i++) top = path.dirname(top);
  }
  const found = [];
  const scan = (dir, depth) => {
    if (isBundleDir(dir)) { found.push(dir); return; }
    if (depth === 0) return;
    let entries = [];
    try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
    for (const e of entries) if (e.isDirectory() && !e.name.startsWith(".") && !SKIP_SCAN.has(e.name)) scan(path.join(dir, e.name), depth - 1);
  };
  scan(top, 4);
  if (found.length === 1) return found[0];
  if (!found.length) throw new Error(`no knowledge base found under ${top} — create one with /kb-init, or pass --root <dir>`);
  const owning = found.filter((f) => cwd === path.dirname(f) || cwd.startsWith(path.dirname(f) + path.sep));
  if (owning.length) return owning.sort((a, b) => b.length - a.length)[0];
  throw new Error(`several knowledge bases found — pass --root: ${found.map((f) => path.relative(top, f)).join(", ")}`);
}

// ───────── search ─────────
export function search(bundle, query, k = 5) {
  const q = content(query).map(variants);
  const qn = norm(query);
  const out = [];
  for (const d of bundle.docs) {
    if (!d.fm || isHidden(d)) continue;
    const title = norm(titleOf(d));
    const aliases = aliasesOf(d).map(norm);
    const titleS = new Set(stems(titleOf(d)));
    const aliasS = new Set(aliasesOf(d).flatMap(stems));
    const tagS = new Set([].concat(d.fm.tags ?? []).flatMap((t) => stems(String(t))));
    const descS = new Set(stems(d.fm.description));
    const bodyS = stems(d.body);
    let score = 0;
    const exact = title === qn || aliases.includes(qn);
    if (exact) score += 100;
    for (const vs of q) {
      const has = (set) => vs.some((v) => set.has(v));
      if (has(titleS)) score += 5;
      if (has(aliasS)) score += 5;
      if (has(tagS)) score += 3;
      if (has(descS)) score += 2;
      if (vs.some((v) => norm(d.rel).includes(v))) score += 1;
      score += Math.min(3, bodyS.filter((b) => vs.includes(b)).length) * 0.5;
    }
    if (d.fm.status === "deprecated") score *= 0.5;
    if (score > 0) out.push({ score, exact, rel: d.rel, title: titleOf(d), description: d.fm.description ?? "", status: d.fm.status ?? "stable" });
  }
  return out.sort((a, b) => b.score - a.score || a.rel.localeCompare(b.rel)).slice(0, k);
}

// ───────── index.md generation ─────────
export function meta(bundle) {
  const t = bundle.docs.find((d) => d.rel === "/_types.md");
  const f = t?.fm ?? {};
  return { title: f.kb_title ?? "Knowledge base", description: f.kb_description, license: f.kb_license, language: f.language, dirs: f.dirs ?? {} };
}

const q = (s) => JSON.stringify(String(s));

/** Root index frontmatter: kept verbatim when present (SPEC §8.1 — regenerating tools keep it); built from _types.md otherwise. */
function rootFrontmatter(bundle) {
  if (bundle.rootFmRaw) return bundle.rootFmRaw.endsWith("\n") ? bundle.rootFmRaw : bundle.rootFmRaw + "\n";
  const m = meta(bundle);
  let fm = `---\nokf_version: ${q(DEFAULT_VERSION)}\ntitle: ${q(m.title)}\n`;
  if (m.description) fm += `description: ${q(m.description)}\n`;
  if (m.license) fm += `license: ${q(m.license)}\n`;
  return fm + "---\n";
}

export function buildIndexes(bundle) {
  const { title, dirs } = meta(bundle);
  const concepts = bundle.docs.filter((d) => d.fm && !isHidden(d));
  const byDir = new Map();
  for (const d of concepts) {
    const dir = path.posix.dirname(d.rel);
    if (!byDir.has(dir)) byDir.set(dir, []);
    byDir.get(dir).push(d);
  }
  // every ancestor directory of a concept gets an index; so does every directory declared in _types.md
  const allDirs = new Set(["/"]);
  for (const dir of [...byDir.keys(), ...Object.keys(dirs).map((k) => "/" + k)]) {
    let cur = dir;
    while (cur !== "/" && cur !== ".") { allDirs.add(cur); cur = path.posix.dirname(cur); }
  }
  const countUnder = (dir) => concepts.filter((d) => dir === "/" || d.rel.startsWith(dir + "/")).length;
  const files = {};
  for (const dir of [...allDirs].sort()) {
    const own = (byDir.get(dir) ?? []).sort((a, b) => titleOf(a).localeCompare(titleOf(b), "he"));
    const subs = [...allDirs].filter((x) => x !== dir && path.posix.dirname(x) === dir).sort();
    const heading = dir === "/" ? title : dir.slice(1);
    let md = dir === "/" ? rootFrontmatter(bundle) : "";
    md += `# ${heading}\n\n`;
    for (const s of subs) {
      const name = path.posix.basename(s);
      const d = dirs[s.slice(1)] ? ` - ${dirs[s.slice(1)]}` : "";
      md += `* [${name}/](${s}/index.md) (${countUnder(s)})${d}\n`;
    }
    for (const d of own) md += `* [${titleOf(d)}](${d.rel})${d.fm.description ? ` - ${d.fm.description}` : ""}${d.fm.status === "deprecated" ? " (deprecated)" : ""}\n`;
    files[dir === "/" ? "/index.md" : `${dir}/index.md`] = md;
  }
  return files;
}

export function writeIndexes(bundle, { check = false } = {}) {
  const want = buildIndexes(bundle);
  const stale = [];
  for (const [rel, md] of Object.entries(want)) {
    const file = path.join(bundle.root, rel);
    const have = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null;
    if (have !== md) {
      stale.push(rel);
      if (!check) { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, md); }
    }
  }
  // indexes of directories that no longer hold concepts
  for (const r of bundle.reserved) {
    if (path.basename(r.rel) === "index.md" && !(r.rel in want)) {
      stale.push(r.rel);
      if (!check) fs.rmSync(r.file);
    }
  }
  return stale;
}

// ───────── log.md (SPEC §9: no frontmatter, `## YYYY-MM-DD`, newest first) ─────────
export function appendLog(root, kind, text, date = new Date().toISOString().slice(0, 10)) {
  const file = path.join(root, "log.md");
  const entry = `* **${kind}** ${text}\n`;
  let md = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "# Log\n\n";
  const head = `## ${date}\n`;
  if (md.includes(head)) md = md.replace(head, head + "\n" + entry).replace(head + "\n" + entry + "\n", head + "\n" + entry);
  else md = md.replace(/^# Log\n\n?/, `# Log\n\n${head}\n${entry}\n`);
  fs.writeFileSync(file, md);
}

// ───────── trust (SPEC §5.3) ─────────
const DATETIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/i;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const ACTOR = /^([^\s/:]+\/\S+|[A-Za-z][A-Za-z0-9+.-]*:\S+)$/;
const STATUSES = new Set(["draft", "stable", "deprecated"]);
const ts = (v) => (v == null ? NaN : Date.parse(DATE.test(String(v)) ? `${v}T00:00:00Z` : String(v)));

/** unverified | machine-confirmed | human-reviewed — only verifications at/after generated.at count. */
export function trustTier(fm) {
  const gen = ts(fm?.generated?.at);
  const current = [].concat(fm?.verified ?? []).filter((e) => e?.by && e?.at && (isNaN(gen) || ts(e.at) >= gen));
  if (!current.length) return "unverified";
  return current.some((e) => String(e.by).startsWith("human:")) ? "human-reviewed" : "machine-confirmed";
}

export function trust(bundle) {
  return bundle.docs.filter((d) => d.fm && !isHidden(d)).map((d) => ({ rel: d.rel, tier: trustTier(d.fm), status: d.fm.status ?? "stable" }));
}

/**
 * Appends a `{by, at}` event to `verified` by editing text only — other frontmatter bytes stay as written
 * (OKF: do not re-serialise values you did not change). Throws without writing if the result does not parse.
 */
export function addVerification(file, by, at = new Date().toISOString().replace(/\.\d+Z$/, "Z")) {
  if (!ACTOR.test(by)) throw new Error(`"${by}" is not an actor (human:<id>, team:<id>, <tool>/<version>)`);
  const raw = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
  const m = raw.match(FM_RE);
  if (!m) throw new Error("no frontmatter");
  const lines = m[1].split("\n");
  const ev = `{by: ${q(by)}, at: ${q(at)}}`;
  const i = lines.findIndex((l) => /^verified:/.test(l));
  if (i < 0) lines.push(`verified: [${ev}]`);
  else {
    const rest = lines[i].replace(/^verified:\s*/, "");
    if (/^\[\s*\]\s*$/.test(rest)) lines[i] = `verified: [${ev}]`;
    else if (rest.startsWith("[")) lines[i] = lines[i].replace(/\]\s*$/, `, ${ev}]`);
    else if (rest.startsWith("{")) lines[i] = `verified: [${rest.trim()}, ${ev}]`;
    else {
      let j = i + 1;
      while (j < lines.length && /^\s+\S/.test(lines[j])) j++;
      const indent = (lines[i + 1]?.match(/^(\s*)-/) ?? [, "  "])[1];
      lines.splice(j, 0, `${indent}- ${ev}`);
    }
  }
  const out = raw.replace(m[0], `---\n${lines.join("\n")}\n---\n`);
  const check = parseDoc(out);
  if (check.error || trustTier(check.fm) === "unverified") throw new Error(`refusing to write: ${check.error ?? "event did not register (is it older than generated.at?)"}`);
  fs.writeFileSync(file, out);
  return trustTier(check.fm);
}

// ───────── lint ─────────
export function lint(bundle, { dupes = false } = {}) {
  const errors = [], warns = [], report = [];
  const err = (rel, m) => errors.push(`${rel}: ${m}`);
  const warn = (rel, m) => warns.push(`${rel}: ${m}`);
  const ok = bundle.docs.filter((d) => d.fm && !d.error);
  const v03 = isV03(bundle);

  // reserved files
  const rootIdx = bundle.reserved.find((r) => r.rel === "/index.md");
  if (rootIdx && v03) {
    const f = bundle.rootFm ?? {};
    if (typeof f.okf_version !== "string") err("/index.md", 'root index needs a quoted okf_version, e.g. okf_version: "0.3"');
    if (!f.title) err("/index.md", "root index needs `title` (set kb_title in _types.md, delete the frontmatter, re-run index)");
    if (!f.description) err("/index.md", "root index needs a one-sentence `description` — what the bundle covers and when to use it");
  }
  for (const r of bundle.reserved) {
    const hasFm = r.raw.startsWith("---\n");
    if (path.basename(r.rel) === "log.md") {
      if (hasFm) err(r.rel, "log.md has no frontmatter (SPEC §9)");
      let prev = null;
      for (const l of r.raw.split("\n")) {
        if (!l.startsWith("## ")) continue;
        const h = l.slice(3).trim();
        if (!DATE.test(h)) err(r.rel, `log heading must be YYYY-MM-DD, got "${h}"`);
        else { if (prev && h > prev) err(r.rel, `log is newest-first; ${h} follows ${prev}`); prev = h; }
      }
    } else if (r.rel !== "/index.md" && hasFm) err(r.rel, "an index.md below the bundle root has no frontmatter (SPEC §8)");
  }

  for (const d of bundle.docs) {
    if (d.error) { err(d.rel, d.error); continue; }
    const fm = d.fm;
    if (typeof fm.type !== "string" || !fm.type.trim()) err(d.rel, "missing `type` (a non-empty string)");
    if (!isHidden(d)) {
      if (!fm.title) err(d.rel, "missing `title`");
      if (!fm.description) err(d.rel, "missing `description` (one sentence — it is what a reader sees before opening)");
      else if (/\n/.test(String(fm.description).trim())) err(d.rel, "`description` must be one line");
      if (!fm.generated?.by) err(d.rel, "missing `generated.by` (e.g. human:<id> or claude-code/<model>)");
    }
    for (const k of ["type", "title", "description", "status"]) if (fm[k] != null && typeof fm[k] !== "string") err(d.rel, `quote \`${k}\` — YAML read it as ${typeof fm[k]}`);
    if (fm.tags != null && !Array.isArray(fm.tags)) err(d.rel, "`tags` must be a YAML list, e.g. tags: [a, b]");

    // actors and timestamps
    const actor = (k, v) => { if (v != null && !ACTOR.test(String(v))) err(d.rel, `\`${k}\` must be an actor: <tool>/<version> or <scheme>:<id> (got "${v}")`); };
    const stamp = (k, v, { dateOk = true } = {}) => {
      if (v == null) return;
      const s = String(v);
      if (!(DATETIME.test(s) || (dateOk && DATE.test(s)))) err(d.rel, `\`${k}\` must be RFC 3339 with a UTC offset, e.g. 2026-11-26T10:00:00Z (got "${v}")`);
    };
    actor("generated.by", fm.generated?.by);
    stamp("generated.at", fm.generated?.at, { dateOk: false });
    stamp("stale_after", fm.stale_after);
    for (const [i, e] of [].concat(fm.verified ?? []).entries()) {
      if (!e?.by || !e?.at) { err(d.rel, `verified[${i}] needs both by and at`); continue; }
      actor(`verified[${i}].by`, e.by);
      stamp(`verified[${i}].at`, e.at, { dateOk: false });
    }

    // lifecycle
    if (fm.status != null && !STATUSES.has(fm.status)) err(d.rel, `status must be draft, stable or deprecated (got "${fm.status}")`);
    if (fm.superseded_by != null) {
      if (fm.status !== "deprecated") err(d.rel, "superseded_by only means something with status: deprecated");
      const r = resolvePathField(bundle, d.rel, fm.superseded_by);
      if (r && !fs.existsSync(r.file)) err(d.rel, `superseded_by ${fm.superseded_by} does not exist`);
    }

    // sources and path fields
    for (const [i, src] of [].concat(fm.sources ?? []).entries()) {
      if (!src?.resource) { err(d.rel, `sources[${i}] needs a resource`); continue; }
      const h = hashOf(src);
      if (h != null && typeof h !== "string") err(d.rel, `source hash must be a quoted string (YAML read ${JSON.stringify(h)} as a number) — write "${h}"`);
      if (v03 && src.hash != null) warn(d.rel, "sources[].hash is not an OKF key — write it as x-kb-hash");
    }
    for (const [k, v] of [["resource", fm.resource], ...[].concat(fm.sources ?? []).map((s, i) => [`sources[${i}].resource`, s?.resource])]) {
      const r = v == null ? null : resolvePathField(bundle, d.rel, v);
      if (r?.fallback) warn(d.rel, `${k} ${v} resolves only from the bundle root (v0.2 fallback) — write it as /${v}`);
    }
    if (v03 && fm.aliases != null) warn(d.rel, "`aliases` is not an OKF key — rename it to x-kb-aliases");
    if (v03) {
      const ids = new Set([].concat(fm.sources ?? []).map((s) => String(s?.id ?? "")).filter(Boolean));
      const prose = d.body.replace(/```[\s\S]*?```/g, "").replace(/`[^`\n]*`/g, "");
      for (const l of new Set([...prose.matchAll(/\[\^([^\]\s]+)\]/g)].map((m) => m[1])))
        if (!ids.has(l)) warn(d.rel, `footnote [^${l}] matches no sources[].id — label footnotes with the source id`);
    }

    if (d.lines > MAX_LINES_ERROR) err(d.rel, `${d.lines} lines — split it (limit ${MAX_LINES_ERROR})`);
    else if (d.lines > MAX_LINES_WARN) warn(d.rel, `${d.lines} lines — consider splitting (target ≤${MAX_LINES_WARN})`);
  }

  for (const d of [...bundle.docs, ...bundle.reserved.map((r) => ({ ...r, body: r.raw }))]) {
    const prose = d.body.replace(/```[\s\S]*?```/g, "").replace(/`[^`\n]*`/g, "");
    for (const m of prose.matchAll(/(?<!!)\]\(<?([^)\s>]+?)>?(?:\s+"[^"]*")?\)/g)) {
      const target = resolveLink(bundle, d.rel, m[1]);
      if (target && m[1].split("#")[0].endsWith(".md") && !fs.existsSync(target)) err(d.rel, `broken link ${m[1]}`);
    }
  }

  // identity: one title / alias → one file
  const owner = new Map();
  for (const d of ok.filter((x) => !isHidden(x))) {
    for (const name of [titleOf(d), ...aliasesOf(d)]) {
      const key = norm(name);
      if (!key) continue;
      const prev = owner.get(key);
      if (prev && prev !== d.rel) err(d.rel, `"${name}" is already a title/alias of ${prev} — merge or rename`);
      else owner.set(key, d.rel);
    }
  }
  // case-only path collisions break on case-insensitive disks
  const lower = new Map();
  for (const d of bundle.docs) {
    const k = d.rel.toLowerCase();
    if (lower.has(k) && lower.get(k) !== d.rel) err(d.rel, `differs only by case from ${lower.get(k)}`);
    lower.set(k, d.rel);
  }

  // near-duplicates
  const visible = ok.filter((d) => !isHidden(d) && d.fm.status !== "deprecated");
  const sig = new Map(visible.map((d) => [d.rel, tokens([titleOf(d), ...aliasesOf(d), d.fm.description, ...[].concat(d.fm.tags ?? [])].join(" "))]));
  const bodyTok = new Map(visible.map((d) => [d.rel, tokens(d.body)]));
  for (let i = 0; i < visible.length; i++) for (let j = i + 1; j < visible.length; j++) {
    const a = visible[i], b = visible[j];
    const s = jaccard(sig.get(a.rel), sig.get(b.rel));
    const long = bodyTok.get(a.rel).length > 40 && bodyTok.get(b.rel).length > 40;
    const bj = long ? jaccard(bodyTok.get(a.rel), bodyTok.get(b.rel)) : 0;
    const top = Math.max(s, bj);
    if (top >= 0.8) err(a.rel, `near-duplicate of ${b.rel} (${top.toFixed(2)}) — merge them`);
    else if (dupes && top >= 0.5) report.push(`${a.rel} ~ ${b.rel} (${top.toFixed(2)})`);
  }

  for (const rel of writeIndexes(bundle, { check: true })) err(rel, "index is out of date — run `kb index`");
  return { errors, warns, report };
}

// ───────── stale sources ─────────
export function stale(bundle) {
  const out = [];
  for (const d of bundle.docs) {
    if (!d.fm) continue;
    for (const s of [].concat(d.fm.sources ?? [])) {
      const h = hashOf(s);
      if (!h || !s.resource) continue;
      const r = resolvePathField(bundle, d.rel, s.resource);
      if (!r) continue;
      if (!fs.existsSync(r.file)) out.push(`${d.rel}: source ${s.resource} no longer exists`);
      else if (sha(r.file) !== String(h)) out.push(`${d.rel}: source ${s.resource} changed (${h} → ${sha(r.file)})`);
    }
    if (d.fm.stale_after && Date.now() >= ts(d.fm.stale_after)) out.push(`${d.rel}: past stale_after ${d.fm.stale_after}`);
  }
  return out;
}

// ───────── init ─────────
/**
 * Creates an empty bundle: _types.md (the per-app config the shared tools read) + root index + log.md.
 * dirs: { slug: "one-line description" }. Refuses to touch an existing bundle.
 */
export function initBundle(root, { title, description, language = "English", license, dirs = {}, types = [], by }) {
  root = path.resolve(root);
  if (fs.existsSync(path.join(root, "_types.md")) || fs.existsSync(path.join(root, "index.md"))) throw new Error(`${root} already holds a bundle`);
  if (!title || !description) throw new Error("init needs --title and --description");
  if (!by || !ACTOR.test(by)) throw new Error("init needs --by <actor>, e.g. claude-code/claude-opus-5-5");
  fs.mkdirSync(root, { recursive: true });
  const now = new Date().toISOString().replace(/\.\d+Z$/, "Z");
  const dirLines = Object.entries(dirs).map(([k, v]) => `  ${k}: ${q(v)}`).join("\n");
  const typeList = types.length ? types : Object.keys(dirs).map((k) => k.replace(/s$/, "").replace(/(^|-)(\w)/g, (_, a, c) => c.toUpperCase()));
  fs.writeFileSync(path.join(root, "_types.md"), `---
type: Reference
title: ${q(`${title} — KB structure and writing rules`)}
description: Which directories and concept types this knowledge base allows, and how to write a concept.
kb_title: ${q(title)}
kb_description: ${q(description)}
${license ? `kb_license: ${q(license)}\n` : ""}language: ${language}
dirs:
${dirLines || "  {}"}
types: [${typeList.join(", ")}]
generated: {by: ${q(by)}, at: ${q(now)}}
---
# Writing rules

House rules on top of OKF v0.3 — the full list is in the shared \`kb\` skill (\`~/.claude/skills/kb/reference/writing-rules.md\`).

* **One file = one concept.** The path is the identity; lowercase English slug.
* Required: \`type\`, \`title\`, \`description\` (one sentence), \`generated: {by, at}\`.
* One fact lives in one place; elsewhere, link to it.
* After every change: \`kb index\` then \`kb lint\`.
`);
  fs.writeFileSync(path.join(root, "log.md"), "# Log\n\n");
  appendLog(root, "Creation", "bundle created");
  writeIndexes(loadBundle(root));
  return root;
}
