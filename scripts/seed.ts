// Regenerates seed cards from scripts/seed-data.ts, pinning every code citation at its commit.
// Writes content/cards/<domain>/<slug>.md. Safe to rerun; output is deterministic.
import { mkdir, writeFile } from "node:fs/promises";
import { stringify } from "yaml";
import { cards, KEYS } from "./seed-data.ts";
import { pin } from "../packages/checker/src/pin.ts";

const H: [string, string][] = [["inputs","Inputs and assumptions"],["mechanism","Reference mechanism"],["contract","Data contract"],["steps","Implementation sequence"],["pitfalls","Pitfalls and failure modes"],["perf","Performance notes"],["vectors","Test vectors"],["alts","Alternatives"]];
let failed = 0;
for (const c of cards as any[]) {
  const references: any[] = [];
  for (const [key, start, end, licence, note] of c.refs) {
    const [repo, commit, path] = KEYS[key];
    try {
      const p = await pin(repo, commit, path, start, end);
      references.push({ kind: "code", repo, commit, path, lines: p.lines, sha256: p.sha256, licence, note });
    } catch (e) { failed++; console.error("PIN FAIL", c.id, key, (e as Error).message); }
  }
  for (const [title, url] of c.papers) references.push({ kind: "doc", title, url });
  const fm = { id: c.id, title: c.title, summary: c.summary, domain: c.domain, tags: c.tags, status: "draft", references, related: c.related,
    provenance: { author: "agent", agent: "Grok Bot for Ordicta", written: "2026-12-13", review: "unreviewed", seed: c.seed }, updated: "2026-12-13" };
  const body = H.map(([k, h]) => "## " + h + "\n\n" + c.s[k] + "\n").join("\n");
  const slug = c.id.split(".").slice(1).join(".");
  await mkdir("content/cards/" + c.domain, { recursive: true });
  await writeFile("content/cards/" + c.domain + "/" + slug + ".md", "---\n" + stringify(fm, { lineWidth: 0 }) + "---\n\n" + body);
}
console.log("cards", cards.length, "pin failures", failed);
if (failed) process.exit(1);
