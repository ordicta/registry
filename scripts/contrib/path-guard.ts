// Path guard and size limits for contribution pull requests.
// usage: node scripts/contrib/path-guard.ts --changes <file> [--root <dir>] [--json out.json]
//   --changes lists one changed path per line, optionally prefixed by a git status letter and a tab ("M\tpath").
// Card and content pull requests may only touch content/**. Anything else (workflows, scripts, packages, apps,
// schemas, root files) is labelled needs-maintainer and fails the contributor gate, so a maintainer reviews it by hand.
// Exit code 1 when the gate fails.
import { readFile, writeFile, stat } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";

const LIMITS = { files: 60, totalBytes: 8 * 1024 * 1024, md: 80 * 1024, svg: 40 * 1024, visualTs: 60 * 1024, image: 600 * 1024, other: 400 * 1024 };
const ALLOWED_CONTENT = /^content\/(cards\/[a-z]+\/[a-z0-9-]+\.(md|svg|visual\.ts|visual\.json|visual\.webp|visual\.thumb\.webp)|changelog\.yaml|goals\/[a-z0-9-]+\.yaml|packs\/[a-z0-9-]+\.yaml|vocabulary\/[a-z0-9.-]+\.yaml|sources\/[A-Za-z0-9._-]+\.(yaml|json)|tests\/[a-z0-9.-]+\.yaml|skills\/[a-z0-9.-]+\.yaml)$/;

export function classify(changes: { status: string; file: string }[]) {
  const outside = changes.filter((c) => !c.file.startsWith("content/"));
  const odd = changes.filter((c) => c.file.startsWith("content/") && !ALLOWED_CONTENT.test(c.file));
  const workflows = changes.filter((c) => c.file.startsWith(".github/"));
  return { outside, odd, workflows, contentOnly: outside.length === 0 };
}

async function main() {
  const args = process.argv.slice(2);
  const val = (f: string) => { const i = args.indexOf(f); return i >= 0 ? args[i + 1] : undefined; };
  const root = val("--root") ?? ".";
  const lines = (await readFile(val("--changes")!, "utf8")).split("\n").map((s) => s.replace(/\r$/, "")).filter((s) => s.trim());
  const changes = lines.map((l) => { const t = l.split("\t"); return t.length > 1 ? { status: t[0], file: t[t.length - 1] } : { status: "M", file: l.trim() }; });
  const c = classify(changes);
  const problems: string[] = []; const notes: string[] = [];
  if (changes.length > LIMITS.files) problems.push("too many files changed (" + changes.length + ", limit " + LIMITS.files + ")");
  let total = 0;
  for (const ch of changes) {
    if (ch.file.includes("..") || ch.file.startsWith("/")) { problems.push("unsafe path: " + ch.file); continue; }
    const p = path.join(root, ch.file);
    if (!existsSync(p)) continue; // deleted
    const st = await stat(p);
    total += st.size;
    const f = ch.file;
    const lim = /\.md$/.test(f) ? LIMITS.md : /\.svg$/.test(f) ? LIMITS.svg : /\.visual\.ts$/.test(f) ? LIMITS.visualTs : /\.webp$|\.png$/.test(f) ? LIMITS.image : LIMITS.other;
    if (st.size > lim) problems.push(f + " is " + Math.round(st.size / 1024) + " KB, over the " + Math.round(lim / 1024) + " KB limit");
    if (/\.(exe|zip|gz|tar|7z|dmg|bin|wasm|jar)$/i.test(f)) problems.push("binary or archive file not allowed: " + f);
    if (!/\.(md|svg|ts|json|yaml|yml|webp|txt)$/i.test(f)) problems.push("unexpected file type: " + f);
  }
  if (total > LIMITS.totalBytes) problems.push("total size of changed files is over 8 MB");
  if (c.outside.length) notes.push("changes outside content/: " + c.outside.map((x) => x.file).join(", "));
  if (c.odd.length) notes.push("unexpected paths under content/: " + c.odd.map((x) => x.file).join(", "));
  const needsMaintainer = c.outside.length > 0 || c.odd.length > 0;
  const result = { files: changes.length, contentOnly: c.contentOnly, needsMaintainer, gateFailed: needsMaintainer || problems.length > 0, problems, notes, outside: c.outside.map((x) => x.file) };
  if (val("--json")) await writeFile(val("--json")!, JSON.stringify(result, null, 1));
  console.log("files changed: " + changes.length + ", content only: " + c.contentOnly + ", needs maintainer: " + needsMaintainer + ", problems: " + problems.length);
  for (const n of notes) console.log("- [needs-maintainer] " + n);
  for (const p of problems) console.log("- [problem] " + p);
  process.exit(result.gateFailed ? 1 : 0);
}
if (process.argv[1] && import.meta.url === new URL("file://" + path.resolve(process.argv[1])).href) await main();
