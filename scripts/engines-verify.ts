// Checks every engine translation ref against the pinned engine release: fetches each file at the pinned commit from
// GitHub and records the line its match string is on. Writes content/engines/verified.json. Fails if any ref is missing.
// usage: pnpm engines:verify
import { readFileSync, writeFileSync } from "node:fs";
import { parse as parseYaml } from "yaml";
import { EnginesFile, refKey } from "../packages/core/src/engines.ts";

const data = EnginesFile.parse(parseYaml(readFileSync("content/engines/engines.yaml", "utf8")));
const out: { checked_at: string; engines: Record<string, { commit: string; lines: Record<string, number> }> } = { checked_at: new Date().toISOString().slice(0, 10), engines: {} };
const missing: string[] = []; const cache = new Map<string, string[]>();
for (const [id, e] of Object.entries(data.engines)) {
  out.engines[id] = { commit: e.commit, lines: {} };
  for (const m of data.mappings) { const side = (m as any)[id]; if (!side) continue;
    for (const r of side.refs) {
      const url = "https://raw.githubusercontent.com/" + e.repo + "/" + e.commit + "/" + r.file;
      if (!cache.has(url)) { const res = await fetch(url); if (!res.ok) { missing.push(id + " " + r.file + ": HTTP " + res.status); cache.set(url, []); continue; } cache.set(url, (await res.text()).split("\n")); }
      const i = cache.get(url)!.findIndex((l) => l.includes(r.match)); if (i < 0) missing.push(id + " " + m.card + " " + r.symbol + ": not in " + r.file); else out.engines[id].lines[refKey(r)] = i + 1;
    } }
}
if (missing.length) { console.error(missing.join("\n")); process.exit(1); }
writeFileSync("content/engines/verified.json", JSON.stringify(out, null, 1) + "\n");
console.log("verified", Object.values(out.engines).reduce((a, e) => a + Object.keys(e.lines).length, 0), "refs in", cache.size, "files");
