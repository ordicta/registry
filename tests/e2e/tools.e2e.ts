// Stateless tools against a running local worker (SUBREG_URL, never port 8787): budget, and the later tool sections.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { registryUrl } from "../../scripts/subreg-url.ts";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

const BASE = registryUrl();
const j = async (p: string, init?: RequestInit) => { const r = await fetch(BASE + p, init); return { status: r.status, body: await r.json() as any }; };
const post = (p: string, b: unknown) => j(p, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(b) });
const cli = (args: string[]) => { try { return { code: 0, out: execFileSync("node", ["apps/cli/subreg.ts", ...args], { encoding: "utf8", env: { ...process.env, SUBREG_URL: BASE }, stdio: "pipe" }) }; } catch (e: any) { return { code: e.status as number, out: String(e.stdout) }; } };
async function mcp<T>(f: (c: Client) => Promise<T>) { const c = new Client({ name: "e2e-tools", version: "1" }); await c.connect(new StreamableHTTPClientTransport(new URL(BASE + "/mcp"))); try { return await f(c); } finally { await c.close(); } }

test("budget: the registry machine's numbers are judged per environment, and API, MCP and CLI agree", async () => {
  const list = (await j("/v1/budget")).body; assert.ok(list.groups.length >= 3); assert.ok(list.environments.length >= 1);
  const r = (await j("/v1/budget/broadphase?fps=60&share=10")).body; const e = r.by_environment[0];
  assert.equal(e.ok, true); assert.equal(e.budget_ms, 1.667); assert.ok(e.verdicts.find((v: any) => v.method === "brute").fits_at_largest === false, "testing every pair of 4000 boxes does not fit 1.7 ms");
  const m: any = await mcp((c) => c.callTool({ name: "choose_affordable", arguments: { group: "broadphase", fps: 60, share: 10 } }));
  assert.deepEqual(m.structuredContent.by_environment[0].verdicts.map((v: any) => v.fits_at_largest), e.verdicts.map((v: any) => v.fits_at_largest));
  const c = cli(["budget", "broadphase", "--fps", "60", "--share", "10"]); assert.equal(c.code, 0); assert.equal(JSON.parse(c.out).by_environment[0].cheapest_at_largest, e.cheapest_at_largest);
  assert.equal((await j("/v1/budget/nope")).status, 404); assert.equal((await j("/v1/budget/broadphase?fps=5")).status, 400);
});
test("budget: a measurement from another machine is judged on its own, and a different harness version is refused", async () => {
  const c = cli(["budget", "measure", "fractal-noise"]); assert.equal(c.code, 0); const m = JSON.parse(c.out);
  const r = await post("/v1/budget/evaluate", { group: "fractal-noise", fps: 30, share: 50, measurement: m }); assert.equal(r.status, 200); assert.equal(r.body.environment.id, "node-local");
  const bad = await post("/v1/budget/evaluate", { group: "fractal-noise", fps: 30, share: 50, measurement: { ...m, harness_version: 999 } }); assert.equal(bad.status, 400); assert.equal(bad.body.error.code, "E_NOT_COMPARABLE");
  assert.equal((await post("/v1/budget/evaluate", { group: "fractal-noise", measurement: { nope: 1 } })).status, 400);
});
