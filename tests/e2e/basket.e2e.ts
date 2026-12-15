// End-to-end: basket, cold tests and pack setup prompts over HTTP and MCP against a running local worker (SUBREG_URL).
// Set SUBREG_ADMIN to the local admin token. The snippet download test fetches from GitHub; set SUBREG_OFFLINE=1 to skip it.
import { test } from "node:test";
import assert from "node:assert/strict";
import { registryUrl } from "../../scripts/subreg-url.ts";
import { unzipStored } from "../../packages/core/src/zip.ts";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

const BASE = registryUrl();
const ADMIN = process.env.SUBREG_ADMIN ?? "local-admin-dev";
const j = async (p: string, init?: RequestInit) => { const r = await fetch(BASE + p, init); return { status: r.status, body: await r.json() as any }; };
const post = (p: string, b: unknown, h: Record<string, string> = {}) => j(p, { method: "POST", headers: { "content-type": "application/json", ...h }, body: JSON.stringify(b) });
const CAM = ["camera.platformer-camera", "camera.third-person-camera", "animation.critically-damped-spring", "camera.impulse-camera-shake"];

test("basket over GET and POST: order of work, fit checks, merged brief with leave-alone rules", async () => {
  const g = await j("/v1/basket?cards=" + CAM.join(","));
  assert.equal(g.status, 200); assert.equal(g.body.format, "subsystem-registry.basket.v1");
  assert.deepEqual(g.body.fit.order.map((o: any) => o.id).sort(), [...CAM].sort());
  assert.ok(g.body.brief.leave_alone.length >= 4); assert.match(g.body.text, /## Fit checks/); assert.match(g.body.text, /Leave alone \(from the cards\)/);
  const t = await fetch(BASE + "/v1/basket?format=text&cards=" + CAM.join(",")); assert.match(await t.text(), /^# Basket: 4 cards/);
  const p = await post("/v1/basket", { demos: ["dda"], cards: ["rendering.aces-filmic-tone-mapping"], target: { engine: "Godot", version: "4.3" } });
  assert.equal(p.status, 200); assert.ok(p.body.cards.some((c: any) => c.id === "voxels.dda-grid-traversal" && c.demo === "dda"));
  assert.equal(p.body.brief.target.engine, "Godot");
});
test("basket errors: empty, unknown ids, over the limit", async () => {
  assert.equal((await post("/v1/basket", {})).body.error.code, "E_EMPTY_BASKET");
  const u = await post("/v1/basket", { cards: ["ai.does-not-exist"], demos: ["nodemo"] }); assert.equal(u.status, 404); assert.deepEqual(u.body.error.unknown_cards, ["ai.does-not-exist"]); assert.deepEqual(u.body.error.unknown_demos, ["nodemo"]);
  assert.equal((await post("/v1/basket", { cards: Array.from({ length: 13 }, (_, i) => "ai.c" + i) })).status, 400);
});
test("basket zip, links only: brief, attribution and readme, no code copied", async () => {
  const r = await fetch(BASE + "/v1/basket/zip?snippets=0&cards=" + CAM.join(","));
  assert.equal(r.status, 200); assert.equal(r.headers.get("content-type"), "application/zip"); assert.match(r.headers.get("content-disposition") ?? "", /basket-4-cards\.zip/);
  const files = unzipStored(new Uint8Array(await r.arrayBuffer())); const names = files.map((f) => f.path);
  for (const n of ["README.md", "BRIEF.md", "basket.json", "ATTRIBUTION.md"]) assert.ok(names.includes(n), n);
  assert.ok(!names.some((n) => n.startsWith("snippets/"))); assert.match(files.find((f) => f.path === "ATTRIBUTION.md")!.content, /Link only: snippets were not requested/);
});
test("basket zip with snippets: MIT code copied with its licence file, unclear licences linked", { skip: process.env.SUBREG_OFFLINE === "1" }, async () => {
  const r = await fetch(BASE + "/v1/basket/zip?cards=camera.third-person-camera,camera.impulse-camera-shake");
  const files = unzipStored(new Uint8Array(await r.arrayBuffer())); const names = files.map((f) => f.path);
  assert.ok(names.some((n) => n.startsWith("snippets/camera.third-person-camera/"))); assert.ok(names.some((n) => n.startsWith("licences/godotengine__godot-")));
  assert.ok(!names.some((n) => n.startsWith("snippets/camera.impulse-camera-shake/")), "NOASSERTION code is not copied");
  const [inc, total] = (r.headers.get("x-basket-snippets") ?? "0/0").split("/").map(Number); assert.ok(inc > 0 && inc < total);
});

test("cold tests: honest empty state, report scope for submissions, records validated and queued", async () => {
  const l = await j("/v1/cold-tests"); assert.equal(l.body.count, 0); assert.match(l.body.empty_reason, /does not invent/);
  const one = await j("/v1/cards/voxels.dda-grid-traversal/cold-tests"); assert.equal(one.body.count, 0); assert.deepEqual(one.body.records, []);
  const record = { id: "e2e-dda-check", date: "2026-12-15", agent: { kind: "coding-agent", name: "e2e test agent" }, given: ["The card URL"], hints: "none", game: { name: "Test game", engine: "none", description: "A fixture used by the end-to-end test.", unfamiliar: true }, attempts: [{ n: 1, result: "passed", what_happened: "Fixture record from the e2e test." }], outcome: "worked", checks_run: [], evidence: ["https://example.com/e2e"] };
  assert.equal((await post("/v1/cards/voxels.dda-grid-traversal/cold-tests", record)).status, 401);
  const tok = (await post("/v1/admin/tokens", { owner: "e2e-cold", scopes: ["report"], kind: "agent" }, { "x-admin-token": ADMIN })).body.token;
  const auth = { authorization: "Bearer " + tok };
  const ok = await post("/v1/cards/voxels.dda-grid-traversal/cold-tests", record, auth); assert.equal(ok.status, 200); assert.equal(ok.body.state, "queued"); assert.equal(ok.body.shown, false);
  const bad = await post("/v1/cards/voxels.dda-grid-traversal/cold-tests", { ...record, outcome: "worked", attempts: [{ n: 1, result: "failed", what_happened: "Did not work at all here." }] }, auth); assert.equal(bad.status, 400);
  assert.equal((await j("/v1/cold-tests")).body.count, 0, "a queued submission is not shown");
});

test("pack setup prompts over HTTP, and listed in llms.txt for every pack", async () => {
  const s = await j("/v1/packs/camera-kit/setup-prompt?target=Godot%204"); assert.equal(s.status, 200); assert.match(s.body.text, /# Set up: Camera kit/); assert.match(s.body.text, /Godot 4/); assert.match(s.body.text, /Leave alone: /);
  const t = await (await fetch(BASE + "/v1/packs/camera-kit/setup-prompt?format=text")).text(); assert.match(t, /## Order of work/);
  assert.equal((await j("/v1/packs/nope/setup-prompt")).status, 404);
  const llms = await (await fetch(BASE + "/llms.txt")).text(); const packs = (await j("/v1/packs")).body.items;
  assert.match(llms, /## Pack setup prompts/); for (const p of packs) assert.ok(llms.includes("/v1/packs/" + p.id + "/setup-prompt?format=text"), p.id);
  assert.match(llms, /\/v1\/basket\?cards=/); assert.match(llms, /\/v1\/cold-tests/);
});

test("MCP: compose_basket, get_setup_prompt and get_cold_tests", async () => {
  const client = new Client({ name: "e2e-basket", version: "1" });
  await client.connect(new StreamableHTTPClientTransport(new URL(BASE + "/mcp")));
  const names = (await client.listTools()).tools.map((t) => t.name);
  for (const n of ["compose_basket", "get_cold_tests", "submit_cold_test", "get_setup_prompt"]) assert.ok(names.includes(n), n);
  const b: any = await client.callTool({ name: "compose_basket", arguments: { cards: CAM.slice(0, 2) } });
  assert.equal(b.isError, false); assert.match(b.content[0].text, /^# Basket: 2 cards/); assert.equal(b.structuredContent.cards.length, 2);
  const s: any = await client.callTool({ name: "get_setup_prompt", arguments: { id: "camera-kit" } }); assert.match(s.content[0].text, /# Set up: Camera kit/);
  const c: any = await client.callTool({ name: "get_cold_tests", arguments: { card: "voxels.dda-grid-traversal" } }); assert.equal(c.structuredContent.count, 0);
  const u: any = await client.callTool({ name: "submit_cold_test", arguments: { id: "voxels.dda-grid-traversal", record: {} } }); assert.equal(u.isError, true);
  await client.close();
});
