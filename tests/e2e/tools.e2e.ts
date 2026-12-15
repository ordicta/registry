// Stateless tools against a running local worker (SUBREG_URL, never port 8787): budget, and the later tool sections.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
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

test("asset check: API, MCP and CLI agree, unknowns stay unknown, and bad input is refused", async () => {
  const gltf = JSON.parse(readFileSync("tests/fixtures/assets/hero.gltf", "utf8")); const report = JSON.parse(readFileSync("tests/fixtures/assets/hero.report.json", "utf8"));
  const requirements = { height_m: { min: 1.5, max: 2.1 }, pivot: "bottom-centre", budget: { max_triangles: 1000 }, collision: "named-meshes", animations: { required: ["Idle", "Run"] } };
  const a = await post("/v1/asset-check", { report, gltf, requirements }); assert.equal(a.status, 200);
  const st = (r: any, id: string) => r.checks.find((c: any) => c.id === id)?.status;
  assert.equal(st(a.body, "scale"), "pass"); assert.equal(st(a.body, "collision"), "pass"); assert.equal(st(a.body, "animations"), "fail"); assert.equal(a.body.verdict, "fix before import");
  const onlyReport = await post("/v1/asset-check", { report, requirements }); assert.equal(st(onlyReport.body, "scale"), "unknown");
  assert.equal((await post("/v1/asset-check", { requirements })).body.error.code, "E_NOTHING_TO_CHECK");
  assert.equal((await post("/v1/asset-check", { gltf, requirements: { pivot: "top" } })).status, 400);
  const m: any = await mcp((c) => c.callTool({ name: "check_asset", arguments: { report, gltf, requirements } })); assert.deepEqual(JSON.parse(m.content[0].text).checks, a.body.checks);
  const dir = mkdtempSync(join(tmpdir(), "assetcheck-")); writeFileSync(join(dir, "req.json"), JSON.stringify(requirements));
  const r = cli(["asset-check", "--model", "tests/fixtures/assets/hero.gltf", "--report", "tests/fixtures/assets/hero.report.json", "--req", join(dir, "req.json")]); assert.equal(r.code, 0); assert.deepEqual(JSON.parse(r.out).checks, a.body.checks);
});

test("diagnose: a measured screenshot gives the same packet over API, MCP and CLI", async () => {
  const { deflateSync } = await import("node:zlib");
  const crc = (b: Buffer) => { let c = ~0; for (const x of b) { c ^= x; for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1; } return ~c >>> 0; };
  const chunk = (t: string, d: Buffer) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
  const W = 60, H = 40; const rows: Buffer[] = []; for (let y = 0; y < H; y++) { const r = [0]; for (let x = 0; x < W; x++) { const inside = x >= 20 && x < 40 && y >= 10 && y < 30; r.push(...(inside ? [126, 124, 122] : [120, 120, 120])); } rows.push(Buffer.from(r)); }
  const ih = Buffer.alloc(13); ih.writeUInt32BE(W, 0); ih.writeUInt32BE(H, 4); ih[8] = 8; ih[9] = 2;
  const dir = mkdtempSync(join(tmpdir(), "diagnose-")); const file = join(dir, "shot.png");
  writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ih), chunk("IDAT", deflateSync(Buffer.concat(rows))), chunk("IEND", Buffer.alloc(0))]));
  const r = cli(["diagnose", "characters blend into the background", "--image", file, "--region", "20,10,20,20"]); assert.equal(r.code, 0, r.out); const viaCli = JSON.parse(r.out);
  assert.equal(viaCli.measurements.image.region.w, 20); assert.ok(viaCli.readings.some((x: any) => x.concept.id === "look.silhouette" && x.measured_support.length));
  const a = await post("/v1/diagnose", { description: "characters blend into the background", image: viaCli.measurements.image }); assert.equal(a.status, 200); assert.deepEqual(a.body.readings, viaCli.readings);
  const m: any = await mcp((c) => c.callTool({ name: "diagnose_problem", arguments: { description: "characters blend into the background", image: viaCli.measurements.image } })); assert.deepEqual(JSON.parse(m.content[0].text).readings, viaCli.readings);
  assert.equal((await post("/v1/diagnose", { description: "abc", image: { pixels: 1 } })).status, 400);
  assert.equal((await post("/v1/diagnose", { description: "abc def", concept: "look.nope" })).status, 400);
  assert.match(cli(["diagnose", "characters blend into the background", "--image", file, "--text"]).out, /Next test:/);
});

test("translate: engines list, per-card translations with source lines, and the same answer over MCP and CLI", async () => {
  const l = await j("/v1/engines"); assert.equal(l.status, 200); assert.deepEqual(l.body.engines.map((e: any) => e.id).sort(), ["godot", "three"]);
  const t = await j("/v1/translate?cards=rendering.exponential-height-fog,voxels.marching-cubes&engine=three"); assert.equal(t.status, 200);
  assert.equal(t.body.items[0].engines[0].support, "partial"); assert.ok(t.body.items[0].engines[0].sources[0].line > 0); assert.equal(t.body.items[1].engines[0].support, "not mapped");
  assert.equal((await j("/v1/translate")).status, 400); assert.equal((await j("/v1/translate?cards=rendering.fxaa&engine=unreal")).status, 400);
  const m: any = await mcp((c) => c.callTool({ name: "translate_for_engine", arguments: { cards: ["rendering.exponential-height-fog", "voxels.marching-cubes"], engine: "three" } })); assert.deepEqual(JSON.parse(m.content[0].text).items, t.body.items);
  const r = cli(["translate", "rendering.exponential-height-fog", "voxels.marching-cubes", "--engine", "three"]); assert.equal(r.code, 0); assert.deepEqual(JSON.parse(r.out).items, t.body.items);
});

test("level plan: the sample checks the same over API, MCP and CLI, and a broken plan names the field", async () => {
  const s = await j("/v1/level-plan/sample"); assert.equal(s.status, 200);
  const a = await post("/v1/level-plan/check", s.body); assert.equal(a.status, 200); assert.equal(a.body.verdict, "works for this capsule"); assert.ok(a.body.route.length > 10);
  const m: any = await mcp((c) => c.callTool({ name: "check_level_plan", arguments: { plan: s.body } })); assert.deepEqual(JSON.parse(m.content[0].text).checks, a.body.checks);
  const dir = mkdtempSync(join(tmpdir(), "level-")); const file = join(dir, "plan.json"); writeFileSync(file, JSON.stringify({ ...s.body, capsule: { ...s.body.capsule, radius: 2 } }));
  const r = cli(["level-plan", "check", file]); assert.equal(r.code, 0); const narrow = JSON.parse(r.out); assert.equal(narrow.checks[0].id, "reachable"); assert.equal(narrow.checks[0].status, "fail");
  const bad = await post("/v1/level-plan/check", { ...s.body, goal: [99, 0] }); assert.equal(bad.status, 400); assert.ok(bad.body.error.issues.some((i: any) => i.field === "goal"));
});

test("captures: compared the same over API, MCP and CLI; the CLI adds the pixel difference; pictures are refused by the API", async () => {
  const { deflateSync } = await import("node:zlib");
  const crc = (b: Buffer) => { let c = ~0; for (const x of b) { c ^= x; for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1; } return ~c >>> 0; };
  const chunk = (t: string, d: Buffer) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
  const png = (v: (x: number, y: number) => number) => { const rows: Buffer[] = []; for (let y = 0; y < 20; y++) { const r = [0]; for (let x = 0; x < 20; x++) r.push(v(x, y), v(x, y), v(x, y)); rows.push(Buffer.from(r)); } const ih = Buffer.alloc(13); ih.writeUInt32BE(20, 0); ih.writeUInt32BE(20, 4); ih[8] = 8; ih[9] = 2; return "data:image/png;base64," + Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ih), chunk("IDAT", deflateSync(Buffer.concat(rows))), chunk("IEND", Buffer.alloc(0))]).toString("base64"); };
  const cap = (label: string, tm: number, pic: string) => ({ format: "subsystem-registry.capture.v1", label, engine: { name: "three.js", version: "187" }, scene: { name: "t", draw_calls: tm ? 9 : 8 }, camera: { position: [0, 1, 4], quaternion: [0, 0, 0, 1], fov: 50 }, viewport: { width: 20, height: 20, pixel_ratio: 1 }, settings: { "renderer.toneMapping": tm }, timing: { method: "requestAnimationFrame interval", frame_ms: Array(40).fill(tm ? 9 : 8) }, image: { width: 20, height: 20, data_url: pic } });
  const A = cap("before", 0, png(() => 90)), B = cap("after", 4, png((x) => (x < 10 ? 90 : 140)));
  const dir = mkdtempSync(join(tmpdir(), "captures-")); writeFileSync(join(dir, "a.json"), JSON.stringify(A)); writeFileSync(join(dir, "b.json"), JSON.stringify(B));
  const r = cli(["capture", "compare", join(dir, "a.json"), join(dir, "b.json")]); assert.equal(r.code, 0, r.out); const viaCli = JSON.parse(r.out);
  assert.equal(viaCli.comparable, true); assert.deepEqual(viaCli.settings.changed, [{ key: "renderer.toneMapping", a: 0, b: 4 }]); assert.equal(viaCli.pixels.changed_share, 0.5); assert.ok(viaCli.picture.mean_luminance.change > 0);
  const slim = (c: any, m: any) => { const { image, ...rest } = c; return { ...rest, image_measure: m }; };
  const body = { a: slim(A, viaCli.picture ? undefined : undefined), b: slim(B, undefined) };
  const api = await post("/v1/captures/compare", body); assert.equal(api.status, 200); assert.deepEqual(api.body.settings, viaCli.settings); assert.equal(api.body.timing.frame.median_change_pct, 12.5);
  const m: any = await mcp((c) => c.callTool({ name: "compare_captures", arguments: body })); assert.deepEqual(JSON.parse(m.content[0].text).settings, viaCli.settings);
  assert.equal((await post("/v1/captures/compare", { a: A, b: B })).body.error.code, "E_PICTURE_NOT_ACCEPTED");
  assert.equal((await post("/v1/captures/compare", { a: body.a, b: { ...body.b, format: "x" } })).status, 400);
  const adapter = await fetch(BASE + "/adapters/three-capture.js"); assert.equal(adapter.status, 200); assert.match(adapter.headers.get("content-type") ?? "", /javascript/); assert.match(await adapter.text(), /export async function captureThree/);
});
