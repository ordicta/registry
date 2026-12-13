// Deploy step for Workers Builds (runs only after the build command, which includes the checker, has passed).
// 1. Re-seed the content tables in D1 (votes, outcomes, flags, proposals and tokens are kept: build/seed.sql only drops content tables).
// 2. Deploy the Worker and static assets.
import { execFileSync } from "node:child_process";
const run = (args: string[]) => execFileSync("npx", ["wrangler", ...args], { cwd: "apps/api", stdio: "inherit" });
run(["d1", "execute", "registry", "--remote", "--yes", "--file=../../build/seed.sql"]);
run(["deploy"]);
