// Before a deploy, copy the files of the version that is live now into the new build, under their old hashed names.
// A browser that is still running the previous version (kept in memory, restored from the back/forward cache, or held by an
// in-app browser cache) then still finds the route files it asks for after the deploy. Files kept from earlier deploys are
// not carried forward, because only the files the live version references are copied, so at most one previous version stays.
// Any problem here is logged and skipped: it never stops a deploy.
import { readdir, readFile, writeFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";

const base = (process.env.SUBREG_PREVIOUS_BASE ?? "https://registry.ordicta.com").replace(/\/$/, "");
const dist = "apps/web/dist/assets";
const KEEP = ".previous-deploy.json";
const NAME = /^[A-Za-z0-9_.-]+\.(js|css)$/;
const REF = /(?:assets\/|\.\/)([A-Za-z0-9_.-]+\.(?:js|css))/g;

async function get(path: string) {
  const r = await fetch(base + path, { signal: AbortSignal.timeout(20_000) });
  if (!r.ok) throw new Error(path + " returned " + r.status);
  return r;
}

async function main() {
  if (!existsSync(dist)) { console.log("previous assets: no build output, skipped"); return; }
  const html = await (await get("/")).text();
  const queue = [...html.matchAll(/(?:src|href)="\/assets\/([A-Za-z0-9_.-]+\.(?:js|css))"/g)].map((m) => m[1]);
  const seen = new Set<string>();
  const files = new Map<string, Buffer>();
  while (queue.length) {
    const name = queue.shift()!;
    if (seen.has(name) || !NAME.test(name)) continue;
    seen.add(name);
    const r = await get("/assets/" + name);
    const type = r.headers.get("content-type") ?? "";
    if (!/(javascript|text\/css)/.test(type)) continue; // a missing file comes back as a page, not a script
    const buf = Buffer.from(await r.arrayBuffer());
    files.set(name, buf);
    if (name.endsWith(".js") || name.endsWith(".css")) for (const m of buf.toString("utf8").matchAll(REF)) queue.push(m[1]);
  }
  let kept = 0;
  const keptNames: string[] = [];
  await mkdir(dist, { recursive: true });
  for (const [name, buf] of files) {
    if (existsSync(dist + "/" + name)) continue;
    await writeFile(dist + "/" + name, buf);
    kept++; keptNames.push(name);
  }
  await writeFile("apps/web/dist/" + KEEP, JSON.stringify(keptNames));
  console.log("previous assets: " + files.size + " files referenced by the live version, " + kept + " kept alongside the new build");
}

main().catch((e) => { console.log("previous assets: skipped (" + (e as Error).message + ")"); });
