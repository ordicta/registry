// Measures every budget group on this machine and stores the result in content/costs/measured.json, replacing any
// earlier entry for the same machine.
// The file records the machine (CPU model, core count, OS, Node version), the harness version and the timing rules,
// so the website only compares numbers that came from the same machine and harness. Run it on an idle machine:
//   node scripts/costs.ts [--label "short description"]
import os from "node:os";
import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { GROUPS, measureGroup, type Environment } from "../packages/core/src/budget.ts";

const i = process.argv.indexOf("--label");
const cpu = os.cpus()[0]?.model.replace(/\s+/g, " ").trim() ?? "unknown CPU"; const cores = os.cpus().length; const osName = os.type() + " " + os.arch(); const runner = "node " + process.versions.node;
const id = "node-" + createHash("sha256").update([cpu, cores, osName, runner].join("|")).digest("hex").slice(0, 10);
const env: Environment = { id, label: i > 0 ? process.argv[i + 1] : "Registry build machine: " + cpu + ", " + cores + " cores, " + runner, runner, cpu, cores, os: osName };
const out = [];
for (const g of GROUPS) { out.push(await measureGroup(g, env, { warmup: 3, samples: 9, minMs: 300 })); console.error("measured", g.id); }
mkdirSync("content/costs", { recursive: true });
const F = "content/costs/measured.json";
const all = (existsSync(F) ? JSON.parse(readFileSync(F, "utf8")) : []).filter((e: any) => e.environment.id !== id);
all.push({ environment: env, measurements: out });
writeFileSync(F, JSON.stringify(all, null, 1) + "\n");
console.log("updated " + F + " for " + id);
