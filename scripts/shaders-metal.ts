// macOS only: compiles every content/shaders/out/*.metal with Apple's Metal compiler and records the result in report.json.
import { readFile, writeFile, readdir } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
const OUT = "content/shaders/out"; const report = JSON.parse(await readFile(OUT + "/report.json", "utf8"));
const v = execFileSync("xcrun", ["-sdk", "macosx", "metal", "--version"], { encoding: "utf8" }).split("\n")[0];
report.tools.metal = v; let bad = 0;
for (const f of (await readdir(OUT)).filter((x) => x.endsWith(".metal")).sort()) {
  const slug = f.replace(/\.metal$/, "");
  try { execFileSync("xcrun", ["-sdk", "macosx", "metal", "-c", OUT + "/" + f, "-o", tmpdir() + "/" + slug + ".air"], { stdio: "pipe" }); report.shaders[slug].metal = "compiled:metal"; }
  catch (e: any) { report.shaders[slug].metal = "failed: " + String(e.stderr).slice(0, 1500); bad++; console.error(slug, String(e.stderr).slice(0, 400)); }
}
await writeFile(OUT + "/report.json", JSON.stringify(report, null, 1) + "\n");
console.log("metal", v, "failed", bad); process.exit(bad ? 1 : 0);
