import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execSync } from "node:child_process";
import { loadBundle, norm, search, lint, writeIndexes, stale, sha, appendLog, trustTier, addVerification, findRoot, initBundle, parseDoc } from "./lib.mjs";

const TYPES = `---
type: Reference
title: Structure
description: Writing rules.
kb_title: Test KB
kb_description: A test bundle.
generated: {by: "human:t", at: "2026-11-26T10:00:00Z"}
---
x
`;
function bundle(files, { types = true } = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "kb-"));
  if (types && !("_types.md" in files)) files = { "_types.md": TYPES, ...files };
  for (const [rel, content] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
    fs.writeFileSync(path.join(root, rel), content);
  }
  return root;
}
const doc = (o = {}, body = "גוף") => `---
type: Trap
title: ${o.title ?? "כותרת"}
description: ${o.description ?? "תיאור קצר."}
generated: {by: "human:t", at: "2026-11-26T10:00:00Z"}
${o.extra ?? ""}---
${body}
`;

test("norm folds final letters and niqqud", () => {
  assert.equal(norm("בלון"), "בלונ");
  assert.equal(norm("בלונים"), "בלונימ");
  assert.notEqual(norm("זהה"), "");
  assert.equal(norm("שָׁלוֹם"), norm("שלום"));
});

test("search finds by alias, prefers exact", () => {
  const root = bundle({ "traps/a.md": doc({ title: "כיווניות", extra: "aliases: [rtl, bidi]\n" }), "traps/b.md": doc({ title: "אחר", description: "על משהו אחר." }) });
  const hits = search(loadBundle(root), "RTL");
  assert.equal(hits[0].rel, "/traps/a.md");
  assert.equal(search(loadBundle(root), "כיווניות")[0].exact, true);
});

test("lint: clean bundle passes once indexes are written", () => {
  const root = bundle({ "traps/a.md": doc({ title: "א" }) });
  assert.ok(lint(loadBundle(root)).errors.some((e) => e.includes("index is out of date")));
  writeIndexes(loadBundle(root));
  assert.deepEqual(lint(loadBundle(root)).errors, []);
});

test("lint: duplicate title/alias, near-duplicate, bad timestamp, broken link, missing type", () => {
  const root = bundle({
    "traps/a.md": doc({ title: "זהה" }),
    "traps/b.md": doc({ title: "זהה", description: "משהו שונה לגמרי." }),
    "traps/c.md": doc({ title: "ג", extra: "aliases: [זהה]\n" }),
    "traps/d.md": doc({ title: "ד" }, "[x](./nope.md)"),
    "traps/e.md": "---\ntitle: ה\n---\nx\n",
    "traps/f.md": doc({ title: "ו" }).replace("2026-11-26T10:00:00Z", "2026-11-26"),
  });
  writeIndexes(loadBundle(root));
  const e = lint(loadBundle(root)).errors.join("\n");
  assert.match(e, /already a title\/alias/);
  assert.match(e, /broken link/);
  assert.match(e, /missing `type`/);
  assert.match(e, /UTC offset/);
});

test("lint: near-duplicate bodies are rejected", () => {
  const long = Array.from({ length: 60 }, (_, i) => `מילה${i}`).join(" ");
  const root = bundle({ "traps/a.md": doc({ title: "אחד", description: "ראשון." }, long), "traps/b.md": doc({ title: "שניים", description: "שני." }, long) });
  writeIndexes(loadBundle(root));
  assert.match(lint(loadBundle(root)).errors.join("\n"), /near-duplicate/);
});

test("stale: detects a changed source", () => {
  const root = bundle({ "src.txt": "v1", "traps/a.md": "" });
  const h = sha(path.join(root, "src.txt"));
  fs.writeFileSync(path.join(root, "traps/a.md"), doc({ extra: `sources:\n  - {resource: ../src.txt, hash: ${h}}\n` }));
  assert.deepEqual(stale(loadBundle(root)), []);
  fs.writeFileSync(path.join(root, "src.txt"), "v2");
  assert.match(stale(loadBundle(root))[0], /changed/);
});

test("log groups by date, newest first", () => {
  const root = bundle({});
  appendLog(root, "Creation", "a", "2026-11-25");
  appendLog(root, "Update", "b", "2026-11-26");
  appendLog(root, "Update", "c", "2026-11-26");
  const md = fs.readFileSync(path.join(root, "log.md"), "utf8");
  assert.ok(md.indexOf("2026-11-26") < md.indexOf("2026-11-25"));
  assert.equal(md.match(/## 2026-11-26/g).length, 1);
});

test("search matches Hebrew prefixes and plurals", () => {
  const root = bundle({ "traps/a.md": doc({ title: "בדיקות מקביליות", description: "ריצה." }) });
  assert.equal(search(loadBundle(root), "הבדיקה")[0]?.rel, "/traps/a.md");
});

test("lint: unquoted numeric-looking hash is rejected (YAML reads 1217e735 as a number)", () => {
  const root = bundle({ "src.txt": "x", "traps/a.md": doc({ extra: "sources:\n  - {resource: ../src.txt, hash: 1217e735}\n" }) });
  writeIndexes(loadBundle(root));
  assert.match(lint(loadBundle(root)).errors.join("\n"), /quoted string/);
});

// ───────── v0.3 ─────────
test("root index gets okf_version 0.3, title and description from _types.md", () => {
  const root = bundle({ "traps/a.md": doc({ title: "א" }) });
  writeIndexes(loadBundle(root));
  const fm = parseDoc(fs.readFileSync(path.join(root, "index.md"), "utf8")).fm;
  assert.deepEqual(fm, { okf_version: "0.3", title: "Test KB", description: "A test bundle." });
  assert.deepEqual(lint(loadBundle(root)).errors, []);
});

test("existing root frontmatter is kept verbatim (v0.2 bundle stays v0.2)", () => {
  const root = bundle({ "index.md": '---\nokf_version: "0.2"\n---\n# old\n', "traps/a.md": doc({ title: "א", extra: "aliases: [x]\n" }) });
  writeIndexes(loadBundle(root));
  assert.match(fs.readFileSync(path.join(root, "index.md"), "utf8"), /^---\nokf_version: "0.2"\n---\n# Test KB/);
  const r = lint(loadBundle(root));
  assert.deepEqual(r.errors, []);
  assert.equal(r.warns.length, 0, "no v0.3 warnings on a v0.2 bundle");
});

test("v0.3: unprefixed aliases and hash warn; x-kb-aliases is searchable", () => {
  const root = bundle({ "traps/a.md": doc({ title: "Direction", extra: "x-kb-aliases: [bidi]\n" }), "traps/b.md": doc({ title: "Other", description: "Else.", extra: "aliases: [zz]\n" }) });
  writeIndexes(loadBundle(root));
  assert.equal(search(loadBundle(root), "bidi")[0].rel, "/traps/a.md");
  assert.match(lint(loadBundle(root)).warns.join("\n"), /x-kb-aliases/);
});

test("path fields: v0.3 resolves from the file, v0.2 falls back to the root", () => {
  const files = { "src.txt": "v1", "traps/a.md": doc({ extra: "sources:\n  - {resource: src.txt, x-kb-hash: \"00000000\"}\n" }) };
  const v3 = bundle(files);
  assert.match(stale(loadBundle(v3))[0], /no longer exists/);
  const v2 = bundle({ ...files, "index.md": '---\nokf_version: "0.2"\n---\n' });
  assert.match(stale(loadBundle(v2))[0], /changed/);
});

test("lint: log.md frontmatter, bad status, superseded_by without deprecated, bad actor, scalar tags", () => {
  const root = bundle({
    "log.md": "---\nx: 1\n---\n# Log\n",
    "traps/a.md": doc({ title: "a", extra: "status: done\n" }),
    "traps/b.md": doc({ title: "b", description: "B.", extra: "superseded_by: /traps/a.md\n" }),
    "traps/c.md": doc({ title: "c", description: "C.", extra: "tags: x, y\n" }).replace('"human:t"', '"eyal"'),
  });
  writeIndexes(loadBundle(root));
  const e = lint(loadBundle(root)).errors.join("\n");
  for (const re of [/log.md has no frontmatter/, /status must be/, /superseded_by only/, /must be an actor/, /tags` must be a YAML list/]) assert.match(e, re);
});

test("trust tier counts only verifications at/after generated.at", () => {
  const gen = { at: "2026-11-26T10:00:00Z", by: "claude-code/x" };
  assert.equal(trustTier({ generated: gen }), "unverified");
  assert.equal(trustTier({ generated: gen, verified: [{ by: "human:e", at: "2026-11-25T00:00:00Z" }] }), "unverified");
  assert.equal(trustTier({ generated: gen, verified: { by: "process:ci", at: "2026-11-27T00:00:00Z" } }), "machine-confirmed");
  assert.equal(trustTier({ generated: gen, verified: [{ by: "process:ci", at: "2026-11-27T00:00:00Z" }, { by: "human:e", at: "2026-11-27T00:00:00Z" }] }), "human-reviewed");
});

test("verify appends an event without rewriting other frontmatter", () => {
  for (const extra of ["", 'verified: [{by: "human:a", at: "2026-11-26T11:00:00Z"}]\n', 'verified:\n  - {by: "human:a", at: "2026-11-26T11:00:00Z"}\n']) {
    const root = bundle({ "traps/a.md": doc({ extra: "tags: [ 'x' ]\n" + extra }) });
    const f = path.join(root, "traps/a.md");
    assert.equal(addVerification(f, "human:eyal", "2026-11-27T00:00:00Z"), "human-reviewed");
    const raw = fs.readFileSync(f, "utf8");
    assert.match(raw, /tags: \[ 'x' \]/);
    assert.equal([].concat(parseDoc(raw).fm.verified).length, extra ? 2 : 1);
  }
  const root = bundle({ "traps/a.md": doc() });
  assert.throws(() => addVerification(path.join(root, "traps/a.md"), "eyal"), /not an actor/);
});

test("findRoot: from inside the bundle, from the app folder, and ambiguity", () => {
  const top = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "kbrepo-")));
  execSync("git init -q", { cwd: top });
  const mk = (rel) => { fs.mkdirSync(path.join(top, rel), { recursive: true }); fs.writeFileSync(path.join(top, rel, "_types.md"), TYPES); };
  mk("app/kb");
  fs.mkdirSync(path.join(top, "app/src"), { recursive: true });
  assert.equal(findRoot(path.join(top, "app/src")), path.join(top, "app/kb"));
  assert.equal(findRoot(path.join(top, "app/kb")), path.join(top, "app/kb"));
  mk("other/kb");
  assert.equal(findRoot(path.join(top, "other")), path.join(top, "other/kb"));
  assert.throws(() => findRoot(top), /several/);
});

test("init creates a lint-clean empty bundle and refuses to overwrite", () => {
  const dir = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "kbinit-")), "kb");
  initBundle(dir, { title: "My App", description: "Everything about My App.", dirs: { decisions: "Decisions made", traps: "Known traps" }, by: "claude-code/test" });
  const b = loadBundle(dir);
  assert.equal(b.version, "0.3");
  assert.deepEqual(lint(b).errors, []);
  assert.ok(fs.existsSync(path.join(dir, "decisions/index.md")));
  assert.throws(() => initBundle(dir, { title: "x", description: "y", by: "human:a" }), /already/);
});

test("v0.3: footnote labels must equal a sources[].id", () => {
  const root = bundle({ "traps/a.md": doc({ extra: "sources:\n  - {id: adr-1, resource: x.md}\n" }, "Fact.[^adr-1] Other.[^adr]\n\n[^adr-1]: a\n[^adr]: b\n") });
  writeIndexes(loadBundle(root));
  const w = lint(loadBundle(root)).warns.join("\n");
  assert.match(w, /footnote \[\^adr\] matches no/);
  assert.doesNotMatch(w, /\[\^adr-1\]/);
});
