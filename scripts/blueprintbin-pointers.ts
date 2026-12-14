// Reads a Blueprintbin checkout (https://github.com/portons/blueprintbin) only for pointers: which technique, repository,
// commit, files and line ranges are worth covering. No prose, names or images are taken. Every pointed-at range is fetched at
// its commit, checked against the git blob Blueprintbin recorded, and given our sha256 line hash. Cards are then written by
// hand from the upstream code. Output: content/sources/blueprintbin-pointers.json (the work queue).
// usage: node scripts/blueprintbin-pointers.ts <blueprintbin dir>
import { readFile, writeFile, readdir } from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";
import { githubFetcher, sliceLines, hashLines } from "../packages/checker/src/source.ts";
const DIR = process.argv[2]; if (!DIR) { console.error("usage: blueprintbin-pointers.ts <dir>"); process.exit(2); }
const blob = (b: Buffer) => createHash("sha1").update(Buffer.concat([Buffer.from("blob " + b.length + "\0"), b])).digest("hex");
async function rawBytes(repo: string, commit: string, file: string) { const r = await fetch("https://raw.githubusercontent.com/" + repo + "/" + commit + "/" + file.split("/").map(encodeURIComponent).join("/")); return r.ok ? Buffer.from(await r.arrayBuffer()) : null; }
const out: any[] = []; let ok = 0, bad = 0;
const T = path.join(DIR, "content", "techniques");
for (const t of (await readdir(T)).sort()) {
  const idir = path.join(T, t, "implementations");
  for (const f of (await readdir(idir)).filter((f) => f.endsWith(".json")).sort()) {
    const g = JSON.parse(await readFile(path.join(idir, f), "utf8"));
    const refs: any[] = []; const problems: string[] = [];
    for (const e of g.evidence) {
      const text = await githubFetcher(g.repo, g.sha, e.path).catch(() => null);
      if (text == null) { problems.push(e.path + ": not found"); bad++; continue; }
      const want = g.blobs?.[e.path];
      if (want && blob(Buffer.from(text, "utf8")) !== want) { const raw = await rawBytes(g.repo, g.sha, e.path); if (!raw || blob(raw) !== want) { problems.push(e.path + ": blob differs"); bad++; continue; } }
      const ex = sliceLines(text, e.start, e.end); if (ex == null) { problems.push(e.path + ": lines out of range"); bad++; continue; }
      const key = String(e.symbol ?? "").split(/::|\.|#|\s|\(/).filter(Boolean).pop() ?? "";
      refs.push({ path: e.path, lines: [e.start, e.end], sha256: hashLines(ex), symbol: e.symbol ?? null, symbol_in_range: !key || ex.includes(key) }); ok++;
    }
    out.push({ pointer: g.id, technique: t, repo: g.repo, commit: g.sha, licence: g.license ?? "NOASSERTION", stack: g.tech, upstream_archived: g.upstream === "archived", refs, problems });
  }
}
await writeFile("content/sources/blueprintbin-pointers.json", JSON.stringify({ note: "Pointers only: technique, repo, commit and line ranges found via Blueprintbin (blueprintbin.com). No Blueprintbin text is stored here or in any card.", fetched: new Date().toISOString().slice(0, 10), pointers: out }, null, 1) + "\n");
console.log(JSON.stringify({ pointers: out.length, refs_verified: ok, refs_failed: bad }));
