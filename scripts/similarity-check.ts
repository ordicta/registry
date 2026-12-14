// Word-overlap check against another corpus (used for Blueprintbin): flags any sentence in our cards, goals, packs, prompts
// or changelog that shares a run of N or more consecutive words (default 8) with the corpus. Code identifiers and file paths count
// as words too, so citations of the same upstream file can match; those are listed separately.
// Usage: node scripts/similarity-check.ts <corpus-dir> [--n 8] [--json out.json]
import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
const args = process.argv.slice(2); const corpusDir = args[0]; if (!corpusDir) { console.error("usage: similarity-check.ts <corpus-dir> [--n 8]"); process.exit(2); }
const N = Number(args[args.indexOf("--n") + 1]) || 8; const jsonOut = args.includes("--json") ? args[args.indexOf("--json") + 1] : "";
const words = (s: string) => s.toLowerCase().replace(/[’']/g, "").match(/[a-z0-9]+/g) ?? [];
async function walk(d: string, ok: (f: string) => boolean, out: string[] = []) { for (const e of await readdir(d, { withFileTypes: true })) { if (e.name === ".git" || e.name === "node_modules") continue; const p = path.join(d, e.name); if (e.isDirectory()) await walk(p, ok, out); else if (ok(p)) out.push(p); } return out; }
const corpus = new Set<string>();
const cfiles = await walk(corpusDir, (f) => /\.(md|mdx|ya?ml|json|txt|html|ts|tsx|js)$/.test(f) && !/package-lock|pnpm-lock/.test(f));
for (const f of cfiles) { const w = words(await readFile(f, "utf8")); for (let i = 0; i + N <= w.length; i++) corpus.add(w.slice(i, i + N).join(" ")); }
const ours = [...(await walk("content/cards", (f) => f.endsWith(".md"))), ...(await walk("content/goals", (f) => f.endsWith(".yaml"))), ...(await walk("content/packs", (f) => f.endsWith(".yaml"))), "content/changelog.yaml", "packages/core/src/prompts.ts", "scripts/data/implementations.json", "scripts/data/new-cards.ts"];
const hits: { file: string; sentence: string; run: string; kind: "prose" | "path-or-code" }[] = []; let sentences = 0;
for (const f of ours) {
  const text = await readFile(f, "utf8");
  for (const s of text.split(/(?<=[.!?])\s+|\n+/)) { if (/^\s*"[a-z0-9.-]+":\s*\[?\s*$/.test(s)) continue; const w = words(s); if (w.length < N) continue; sentences++;
    for (let i = 0; i + N <= w.length; i++) { const run = w.slice(i, i + N).join(" "); if (w.slice(i, i + N).every((x) => /^\d+$/.test(x))) continue; if (corpus.has(run)) { const code = /[\/_]|\.(rs|cpp|h|ts|js|c|glsl|hlsl|wgsl)\b|\b[a-z]+[A-Z]/.test(s) && /^(\s*(-\s*)?(repo|path|commit|symbol|note|sha256)\b|.*https?:)/.test(s); hits.push({ file: f, sentence: s.trim().slice(0, 300), run, kind: code ? "path-or-code" : "prose" }); break; } } }
}
const prose = hits.filter((h) => h.kind === "prose");
console.log(JSON.stringify({ n: N, corpus_files: cfiles.length, corpus_shingles: corpus.size, our_files: ours.length, our_sentences: sentences, flagged: hits.length, flagged_prose: prose.length }));
for (const h of hits.slice(0, 60)) console.log("- [" + h.kind + "] " + h.file + ": \"" + h.run + "\" in: " + h.sentence);
if (jsonOut) await writeFile(jsonOut, JSON.stringify({ n: N, flagged: hits }, null, 1));
process.exit(prose.length ? 1 : 0);
