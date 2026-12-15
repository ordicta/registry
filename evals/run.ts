// Retrieval eval: can an agent find the right card for a plain question in the top 3 results?
// This measures search only, not whether an agent then builds the subsystem correctly (see docs/roadmap.md).
import tasks from "./tasks.json" with { type: "json" };
import { registryUrl } from "../scripts/subreg-url.ts";
const BASE = registryUrl();
let pass = 0; const rows: string[] = [];
for (const t of tasks) {
  const r = await (await fetch(BASE + "/v1/cards?limit=3&q=" + encodeURIComponent(t.query))).json() as any;
  const ids = r.items.map((x: any) => x.id); const ok = ids.includes(t.expect); if (ok) pass++;
  rows.push((ok ? "PASS " : "FAIL ") + t.query + " -> " + ids.join(", "));
}
console.log(rows.join("\n")); console.log("top-3 retrieval: " + pass + "/" + tasks.length);
process.exit(pass === tasks.length ? 0 : 1);
