// Deploy step for Workers Builds (runs only after the build command, which includes the checker, has passed).
// 1. Re-seed the content tables in D1 (votes, outcomes, flags, proposals and tokens are kept: build/seed.sql only drops content tables).
// 2. Deploy the Worker and static assets (with the previous version's files kept alongside).
import { execFileSync } from "node:child_process";
const run = (args: string[]) => execFileSync("npx", ["wrangler", ...args], { cwd: "apps/api", stdio: "inherit" });
// Keep the live version's hashed files so pages still running it keep working after this deploy.
try { execFileSync("node", ["scripts/keep-previous-assets.ts"], { stdio: "inherit" }); } catch { /* never blocks a deploy */ }
run(["d1", "execute", "registry", "--remote", "--yes", "--file=../../build/seed.sql"]);
run(["deploy"]);
