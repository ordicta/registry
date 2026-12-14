// Applies the hand-written registry content that grew out of the Blueprintbin pointer queue:
// 1. extra implementations on existing cards (scripts/data/implementations.json: our variant names and summaries),
// 2. new cards written by us from the upstream code (scripts/data/new-cards.ts).
// Citations come from content/sources/blueprintbin-pointers.json, where every range was fetched and hashed at its commit.
// No Blueprintbin text is used; each entry carries a light "discovered via" credit and the upstream repo is the source.
import { readFile, writeFile, readdir, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { parse, stringify } from "yaml";
import { NEW_CARDS as ALL_NEW } from "./data/new-cards.ts";
// --only id,id writes just those new cards and skips the implementation merge (used for later batches).
const onlyArg = process.argv.indexOf("--only"); const ONLY = onlyArg > 0 ? new Set(process.argv[onlyArg + 1].split(",")) : null;
const NEW_CARDS = ONLY ? ALL_NEW.filter((c: any) => ONLY.has(c.id)) : ALL_NEW;
const VIA = { name: "Blueprintbin", url: "https://blueprintbin.com" };
const P = new Map<string, any>((JSON.parse(await readFile("content/sources/blueprintbin-pointers.json", "utf8")).pointers as any[]).map((p) => [p.pointer, p]));
const MERGE: Record<string, string> = JSON.parse(await readFile("scripts/data/blueprintbin-merge.json", "utf8"));
const IMPL: Record<string, [string, string]> = JSON.parse(await readFile("scripts/data/implementations.json", "utf8"));
const TECH: Record<string, string> = { Unity: "C# (Unity compute shaders)", "Three.js": "JavaScript (three.js)", WebGL: "JavaScript / GLSL (WebGL)" };
const implId = (p: any) => p.repo.toLowerCase().replace(/[^a-z0-9]+/g, "-") + (p.pointer.split("--").length > 2 ? "-" + p.pointer.split("--").pop() : "");
export function refsOf(p: any, max = 99) {
  return p.refs.slice(0, max).map((r: any) => { const file = r.path.split("/").pop(); return { kind: "code", repo: p.repo, commit: p.commit, path: r.path, lines: r.lines, sha256: r.sha256, licence: p.licence, note: (r.symbol ? r.symbol + " in " + file : file + ", lines " + r.lines.join("-")).slice(0, 300) }; });
}
export function implOf(pointer: string, variant: string, summary: string) {
  const p = P.get(pointer); if (!p) throw new Error("unknown pointer " + pointer);
  const o: any = { id: implId(p), variant, repo: p.repo, commit: p.commit, tech: TECH[p.stack] ?? p.stack, licence: p.licence, summary, discovered_via: VIA, references: refsOf(p) };
  if (p.upstream_archived) o.archived = true; return o;
}
const ORDER = ["id", "title", "summary", "domain", "tags", "status", "render_pending", "diagram", "demo", "references", "implementations", "related", "discovered_via", "provenance", "updated", "stale"];
const dump = (fm: any) => { const o: any = {}; for (const k of ORDER) if (fm[k] !== undefined) o[k] = fm[k]; return "---\n" + stringify(o, { lineWidth: 0, aliasDuplicateObjects: false }) + "---\n"; };
const files = new Map<string, string>(); for (const d of await readdir("content/cards")) for (const f of await readdir("content/cards/" + d)) if (f.endsWith(".md")) files.set(d + "." + f.slice(0, -3), "content/cards/" + d + "/" + f);
// 1. merges
const byCard = new Map<string, any[]>();
for (const [pointer, [variant, summary]] of Object.entries(IMPL)) { const p = P.get(pointer)!; const card = MERGE[pointer] ?? MERGE[p.technique]; if (!card || !files.has(card)) continue; if (!byCard.has(card)) byCard.set(card, []); byCard.get(card)!.push(implOf(pointer, variant, summary)); }
for (const [card, impls] of ONLY ? [] : byCard) {
  const f = files.get(card)!; const raw = await readFile(f, "utf8"); const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)!; const fm = parse(m[1]);
  const ids = new Set<string>(); fm.implementations = impls.filter((i: any) => !fm.references.some((r: any) => r.kind === "code" && r.repo === i.repo)).map((i: any) => { let id = i.id, n = 2; while (ids.has(id)) id = i.id + "-" + n++; ids.add(id); return { ...i, id }; });
  fm.updated = "2026-12-14"; await writeFile(f, dump(fm) + m[2]);
}
// 2. new cards
const H: [string, string][] = [["inputs", "Inputs and assumptions"], ["mechanism", "Reference mechanism"], ["contract", "Data contract"], ["steps", "Implementation sequence"], ["pitfalls", "Pitfalls and failure modes"], ["perf", "Performance notes"], ["vectors", "Test vectors"], ["alts", "Alternatives"]];
for (const c of NEW_CARDS) {
  const [dom, ...rest] = c.id.split("."); const slug = rest.join(".");
  const impls = Object.entries(c.impls).map(([ptr, [v, s]]) => implOf(ptr, v, s));
  const lead = P.get(Object.keys(c.impls)[0])!;
  const refs = c.refs ? c.refs.map(([ptr, i]: [string, number]) => refsOf(P.get(ptr)!)[i]) : refsOf(lead, 8);
  const fm: any = { id: c.id, title: c.title, summary: c.summary, domain: dom, tags: [...c.tags, "discovered-via-blueprintbin"].slice(0, 10), status: "draft", render_pending: existsSync("content/cards/" + dom + "/" + c.id.split(".").slice(1).join(".") + ".visual.json") ? undefined : true, references: [...refs, ...(c.docs ?? []).map(([title, url]: [string, string]) => ({ kind: "doc", title, url }))], implementations: impls, related: c.related ?? [], discovered_via: VIA,
    provenance: { author: "agent", agent: "Grok Bot for Ordicta", written: "2026-12-14", review: "unreviewed", seed: "blueprintbin-pointers" }, updated: "2026-12-14" };
  const credit = "Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: " + [...new Set(impls.map((i: any) => i.repo + " (" + i.licence + ")"))].join(", ") + ", read at the pinned commits above. This card is the registry's own description of that code.";
  const body = H.map(([k, h]) => "## " + h + "\n\n" + c.s[k].trim() + "\n").join("\n") + "\n## Credits\n\n" + credit + "\n";
  await mkdir("content/cards/" + dom, { recursive: true });
  const prev = files.get(c.id); const keep = prev ? parse((await readFile(prev, "utf8")).match(/^---\n([\s\S]*?)\n---/)![1]) : null; if (keep?.diagram) fm.diagram = keep.diagram;
  await writeFile("content/cards/" + dom + "/" + slug + ".md", dump(fm) + "\n" + body);
}
console.log("implementations added to", byCard.size, "cards; new cards", NEW_CARDS.length);
