// End-to-end tests against a running local worker. SUBREG_URL is required (a local registry on port 8797 or 8799, or the live site);
// the run stops if it is missing or points at port 8787. Set SUBREG_ADMIN to override the admin token.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { registryUrl } from "../../scripts/subreg-url.ts";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

const BASE = registryUrl();
const ADMIN = process.env.SUBREG_ADMIN ?? "local-admin-dev";
const j = async (p: string, init?: RequestInit) => { const r = await fetch(BASE + p, init); return { status: r.status, body: await r.json() as any }; };
async function mint(scopes: string[], owner: string, kind = "agent") { return (await j("/v1/admin/tokens", { method: "POST", headers: { "x-admin-token": ADMIN, "content-type": "application/json" }, body: JSON.stringify({ owner, scopes, kind }) })).body.token as string; }
const cli = (args: string[], env: Record<string, string> = {}) => { try { return { code: 0, out: execFileSync("node", ["apps/cli/subreg.ts", ...args], { encoding: "utf8", env: { ...process.env, SUBREG_URL: BASE, ...env }, stdio: "pipe" }) }; } catch (e: any) { return { code: e.status as number, out: String(e.stdout), err: String(e.stderr) }; } };

test("same query returns the same ordered ids on 3 runs", async () => {
  const runs = await Promise.all([1, 2, 3].map(async () => (await j("/v1/cards?q=voxel%20ray&limit=20")).body.items.map((x: any) => x.id).join(",")));
  assert.ok(runs[0].length > 0); assert.equal(new Set(runs).size, 1);
});

test("an agent using only MCP finds and reads a named card in 2 calls", async () => {
  const client = new Client({ name: "e2e", version: "1" });
  await client.connect(new StreamableHTTPClientTransport(new URL(BASE + "/mcp")));
  const tools = await client.listTools(); assert.ok(tools.tools.some((t) => t.name === "search_subsystems"));
  const s: any = await client.callTool({ name: "search_subsystems", arguments: { query: "hydraulic erosion droplets" } });
  const id = s.structuredContent.items[0].id; assert.equal(id, "terrain.particle-hydraulic-erosion");
  const g: any = await client.callTool({ name: "get_subsystem", arguments: { id, format: "brief" } });
  assert.match(g.structuredContent.mechanism, /droplet/i); assert.equal(g.structuredContent.untrusted_content, true);
  const res: any = await client.readResource({ uri: "card://" + id }); assert.match(res.contents[0].text, /^---/);
  await client.close();
});

test("llms.txt lists every card and each card has .md and .json views", async () => {
  const all = (await j("/v1/cards?limit=100")).body.items;
  const txt = await (await fetch(BASE + "/llms.txt")).text();
  for (const c of all) assert.ok(txt.includes("/cards/" + c.id + ".md"), c.id);
  const md = await fetch(BASE + "/cards/" + all[0].id + ".md"); assert.equal(md.status, 200); assert.equal(md.headers.get("x-untrusted-content"), "true");
  assert.equal((await j("/cards/" + all[0].id + ".json")).body.id, all[0].id);
});

test("OpenAPI file is 3.1 and covers every documented route", async () => {
  const o = (await j("/openapi.json")).body;
  assert.equal(o.openapi, "3.1.0");
  for (const p of ["/v1/cards", "/v1/cards/{id}", "/v1/packs/{id}/export", "/v1/cards/{id}/votes", "/v1/proposals"]) assert.ok(o.paths[p], p);
  const ids = Object.values(o.paths).flatMap((m: any) => Object.values(m).map((x: any) => x.operationId)); assert.equal(new Set(ids).size, ids.length);
  assert.equal((await j("/schemas/card.v1.json")).body.type, "object");
});

test("token without the vote scope gets a typed 403; second vote replaces the first", async () => {
  const reader = await mint(["read"], "reader-1");
  const r = await j("/v1/cards/voxels.dda-grid-traversal/votes", { method: "POST", headers: { authorization: "Bearer " + reader, "content-type": "application/json" }, body: JSON.stringify({ direction: 1 }) });
  assert.equal(r.status, 403); assert.equal(r.body.error.code, "E_SCOPE_MISSING");
  assert.equal((await j("/v1/cards/voxels.dda-grid-traversal/votes", { method: "POST", body: "{}" })).body.error.code, "E_TOKEN_REQUIRED");
  const owner = "voter-" + Date.now();
  const voter = await mint(["read", "vote"], owner, "human");
  const before = (await j("/v1/cards/voxels.dda-grid-traversal")).body.votes.human;
  for (const d of [1, -1]) await j("/v1/cards/voxels.dda-grid-traversal/votes", { method: "POST", headers: { authorization: "Bearer " + voter, "content-type": "application/json" }, body: JSON.stringify({ direction: d }) });
  assert.equal((await j("/v1/cards/voxels.dda-grid-traversal")).body.votes.human, before - 1);
  const trial = await mint(["read", "vote"], "trial-1", "trial");
  assert.equal((await j("/v1/cards/voxels.dda-grid-traversal/votes", { method: "POST", headers: { authorization: "Bearer " + trial, "content-type": "application/json" }, body: JSON.stringify({ direction: 1 }) })).body.error.code, "E_TRIAL_NO_VOTE");
});

test("propose_card validates drafts and queues them", async () => {
  const t = await mint(["read", "propose"], "proposer-1");
  const md = await (await fetch(BASE + "/cards/voxels.dda-grid-traversal.md")).text();
  const ok = await j("/v1/proposals", { method: "POST", headers: { authorization: "Bearer " + t, "content-type": "application/json" }, body: JSON.stringify({ markdown: md }) });
  assert.equal(ok.body.valid, true);
  const bad = await j("/v1/proposals", { method: "POST", headers: { authorization: "Bearer " + t, "content-type": "application/json" }, body: JSON.stringify({ markdown: md.replace(/commit: [0-9a-f]{40}/, "commit: HEAD") }) });
  assert.equal(bad.body.valid, false); assert.equal(bad.body.errors[0].field, "references.0.commit");
});

test("packs export as an AGENTS.md section and a skill folder file", async () => {
  const a = (await j("/v1/packs/sparse-voxel-world/export?as=agents-md")).body;
  assert.equal(a.filename, "AGENTS.md"); assert.match(a.content, /^## Sparse voxel world rendering/); assert.match(a.content, /https:\/\/github\.com\/.+#L\d+-L\d+/);
  const s = (await j("/v1/packs/sparse-voxel-world/export?as=skill")).body;
  assert.equal(s.filename, "sparse-voxel-world/SKILL.md"); assert.match(s.content, /^---\nname: sparse-voxel-world\ndescription: /);
});

test("CLI: help-json lists every command and exit codes follow the spec", () => {
  const h = JSON.parse(cli(["help-json"]).out);
  for (const c of ["search", "get", "packs", "export", "vote", "report", "flag", "propose", "help-json", "guide", "version"]) assert.ok(h.commands.some((x: any) => x.name === c), c);
  assert.equal(cli(["search", "rollback"]).code, 0);
  assert.equal(cli(["get", "no.such-card"]).code, 3);
  assert.equal(cli(["vote", "voxels.dda-grid-traversal", "1"]).code, 4);
  assert.equal(cli(["frobnicate"]).code, 2);
  assert.equal(cli(["search", "x"], { SUBREG_URL: "http://127.0.0.1:9" }).code, 6);
  const e = cli(["get", "no.such-card"]); assert.equal(JSON.parse(e.err!).error.type, "not_found"); assert.equal(e.out.trim(), "");
});

test("diagrams and covers are served as safe SVG and described in card JSON and MCP", async () => {
  const r = await fetch(BASE + "/diagrams/voxels.dda-grid-traversal.svg"); assert.equal(r.status, 200);
  assert.match(r.headers.get("content-type") ?? "", /image\/svg\+xml/); assert.match(r.headers.get("content-security-policy") ?? "", /default-src 'none'/);
  const svg = await r.text(); assert.match(svg, /<title/); assert.doesNotMatch(svg, /<script/i);
  assert.equal((await fetch(BASE + "/covers/water.fft-ocean.svg")).status, 200);
  assert.equal((await fetch(BASE + "/diagrams/nope.nothing.svg")).status, 404);
  const card = (await j("/v1/cards/terrain.particle-hydraulic-erosion")).body;
  assert.match(card.diagram.url, /\/diagrams\/terrain\.particle-hydraulic-erosion\.svg$/); assert.ok(card.diagram.alt.length >= 40); assert.ok(card.diagram.description.length > 0);
  assert.equal(card.animated, true); assert.equal(card.demo.id, "erosion");
  const list = (await j("/v1/cards?limit=100")).body.items; assert.ok(list.filter((x: any) => x.animated).length >= 10);
  const client = new Client({ name: "e2e-diagram", version: "1" });
  await client.connect(new StreamableHTTPClientTransport(new URL(BASE + "/mcp")));
  const g: any = await client.callTool({ name: "get_subsystem", arguments: { id: "water.fft-ocean", format: "brief" } }); assert.ok(g.structuredContent.diagram.alt); assert.equal(g.structuredContent.animated, true);
  const res: any = await client.readResource({ uri: "diagram://water.fft-ocean" }); assert.equal(res.contents[0].mimeType, "image/svg+xml"); assert.match(res.contents[0].text, /^<svg/);
  await client.close();
});

test("shaders: list, search, source per language over HTTP and MCP; cards link back", async () => {
  const all = (await j("/v1/shaders?limit=200")).body.items; assert.ok(all.length >= 30);
  const s = (await j("/v1/shaders?q=raymarch")).body.items; assert.ok(s.some((x: any) => x.id === "shader.gyroid"));
  for (const l of ["slang", "wgsl", "hlsl", "msl", "glsl", "glsl-es"]) { const r = await fetch(BASE + "/v1/shaders/shader.gyroid/source/" + l); assert.equal(r.status, 200, l); assert.ok((await r.text()).length > 200); }
  assert.equal((await fetch(BASE + "/v1/shaders/shader.gyroid/source/cobol")).status, 400);
  const one = (await j("/v1/shaders/shader.domain-warp-marble")).body; assert.ok(one.note.length > 100); assert.equal(one.credit.source, "original"); assert.ok(one.related_cards.includes("procedural.fractal-noise"));
  const card = (await j("/v1/cards/procedural.fractal-noise")).body; assert.ok(card.shaders.some((x: any) => x.id === "shader.domain-warp-marble")); assert.ok(card.agent_skills.length > 0);
  const client = new Client({ name: "e2e-shaders", version: "1" }); await client.connect(new StreamableHTTPClientTransport(new URL(BASE + "/mcp")));
  const m: any = await client.callTool({ name: "search_shaders", arguments: { query: "noise", technique: "fbm" } }); assert.ok(m.structuredContent.items.length > 0);
  const g: any = await client.callTool({ name: "get_shader", arguments: { id: "shader.plasma", language: "hlsl" } }); assert.match(g.structuredContent.source.code, /fragMain/);
  await client.close();
  assert.match(await (await fetch(BASE + "/llms.txt")).text(), /## shaders/);
});


test("plain-language search, vocabulary and briefs agree across HTTP, MCP and the CLI", async () => {
  const r = (await j("/v1/interpret?q=" + encodeURIComponent("the jump feels floaty"))).body;
  assert.equal(r.abstained, false); assert.equal(r.readings[0].concept.id, "motion.jump-timing"); assert.ok(r.readings[0].check.length > 10);
  assert.equal((await j("/v1/interpret?q=" + encodeURIComponent("bake a chocolate cake"))).body.abstained, true);
  assert.equal((await j("/v1/interpret")).status, 400);
  assert.ok((await j("/v1/cards?q=" + encodeURIComponent("my rocks look like shiny plastic"))).body.interpretation.suggested_cards.includes("rendering.pbr-brdf"));
  assert.equal((await j("/v1/vocabulary/look.surface-finish")).body.controls[0].unit.length > 0, true);
  assert.equal((await j("/v1/vocabulary/look.nope")).status, 404);
  const input = { intent: "Same height, quicker jump", cards: ["gameplay.platformer-game-feel"], concepts: ["motion.jump-timing"], preserve: ["jump height 1.8 m"], checks: ["apex at 0.40 s within 0.02 s"] };
  const http = (await j("/v1/brief", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(input) })).body;
  const viaGet = (await j("/v1/brief?" + new URLSearchParams({ intent: input.intent, cards: input.cards.join(","), concepts: input.concepts.join(","), preserve: input.preserve.join("|"), check: input.checks.join("|") }))).body;
  assert.equal(http.text, viaGet.text);
  const client = new Client({ name: "e2e-brief", version: "1" }); await client.connect(new StreamableHTTPClientTransport(new URL(BASE + "/mcp")));
  const m: any = await client.callTool({ name: "compose_brief", arguments: input }); assert.equal(m.structuredContent.text, http.text); assert.equal(m.content[0].text, http.text);
  const i: any = await client.callTool({ name: "interpret_request", arguments: { query: "the jump feels floaty" } }); assert.equal(i.structuredContent.readings[0].concept.id, "motion.jump-timing");
  await client.close();
  const c = cli(["brief", "--intent", input.intent, "--cards", input.cards[0], "--concepts", input.concepts[0], "--preserve", input.preserve[0], "--check", input.checks[0]]);
  assert.equal(c.code, 0); assert.equal(c.out.trim(), http.text.trim());
  assert.equal((await j("/v1/brief", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ intent: "hi there", cards: ["rendering.nope"] }) })).status, 404);
  assert.equal((await j("/v1/brief", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ intent: "<script>x<\/script>", cards: [] }) })).status, 400);
});

test("agent-runnable tests agree across HTTP, MCP and the CLI", async () => {
  const list = (await j("/v1/tests")).body; assert.ok(list.count >= 6); assert.ok(list.items.every((x: any) => x.status === "passed"));
  const t = (await j("/v1/cards/procedural.pcg-random/tests")).body;
  assert.equal(t.cases[0].status, "passed"); assert.equal(t.broken.failed_as_expected, true); assert.ok(t.ran.commit.length > 0);
  assert.equal((await j("/v1/cards/rendering.pbr-brdf/tests")).status, 404);
  const card = (await j("/v1/cards/gameplay.platformer-game-feel")).body; assert.ok(card.tests.claims.some((c: any) => c.status === "needs-human-eye"));
  const client = new Client({ name: "e2e-tests", version: "1" }); await client.connect(new StreamableHTTPClientTransport(new URL(BASE + "/mcp")));
  const m: any = await client.callTool({ name: "get_tests", arguments: { card: "procedural.pcg-random" } }); assert.deepEqual(m.structuredContent.cases, t.cases);
  await client.close();
  const c = cli(["tests", "procedural.pcg-random"]); assert.equal(c.code, 0); assert.deepEqual(JSON.parse(c.out).cases, t.cases);
});


test("starter kit and doctor: the start page data is served and the CLI can check the connection", async () => {
  const k = (await j("/v1/start")).body; assert.equal(k.format, "subsystem-registry.start.v1"); assert.ok(k.mcp.tools.includes("get_tests")); assert.match(k.file.text, /^---\nname: subsystem-registry/);
  const d = cli(["doctor"]); assert.equal(d.code, 0); const r = JSON.parse(d.out); assert.equal(r.ready, true); assert.ok(r.mcp.tool_count >= 20); assert.equal(r.api.ok, true);
  const bad = cli(["doctor"], { SUBREG_URL: "http://127.0.0.1:9" }); assert.equal(bad.code, 6); assert.equal(JSON.parse(bad.out).ready, false);
});


test("a project profile travels with a brief the same way over HTTP, MCP and the CLI", async () => {
  const project = { name: "Hillside Delivery", engine: "Godot", engine_version: "4.3", devices: ["iPhone 13"], constraints: ["60 fps on target devices"] };
  const input = { intent: "Snappier jump", cards: ["gameplay.platformer-game-feel"], project };
  const http = (await j("/v1/brief", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(input) })).body;
  assert.match(http.text, /## My project/); assert.equal(http.brief.target.engine, "Godot");
  const client = new Client({ name: "e2e-project", version: "1" }); await client.connect(new StreamableHTTPClientTransport(new URL(BASE + "/mcp")));
  const m: any = await client.callTool({ name: "compose_brief", arguments: input }); assert.equal(m.structuredContent.text, http.text);
  await client.close();
  const fs = await import("node:fs"); const file = "/tmp/subreg-e2e-project.json"; fs.writeFileSync(file, JSON.stringify(project));
  const c = cli(["brief", "--project", file, "--intent", input.intent, "--cards", input.cards[0]]); fs.unlinkSync(file);
  assert.equal(c.code, 0); assert.equal(c.out.trim(), http.text.trim());
});

test("the platformer card has the playable jump, and a tuned jump state gives a brief with units over HTTP and MCP", async () => {
  const card = (await j("/v1/cards/gameplay.platformer-game-feel")).body; assert.equal(card.demo.id, "jump");
  const { makeDemoState } = await import("../../packages/core/src/demostate.ts");
  const { JUMP_DEFAULTS } = await import("../../packages/core/src/feel.ts");
  const s = makeDemoState("jump", { ...JUMP_DEFAULTS, gravity: 1200, fall_gravity: 2 }, 0, BASE);
  const body = { intent: "Make my platformer jump feel like these tuned values", cards: [], concepts: ["motion.jump-timing"], demo_state: s };
  const r = await j("/v1/brief", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  assert.equal(r.status, 200); const g = r.body.brief.selected_values.find((v: any) => v.name === "gravity"); assert.equal(g.value, 1200); assert.equal(g.unit, "px/s^2");
  assert.match(r.body.text, /a full hold rises/);
  const client = new Client({ name: "e2e", version: "1" }); await client.connect(new StreamableHTTPClientTransport(new URL(BASE + "/mcp")));
  const m: any = await client.callTool({ name: "compose_brief", arguments: body }); await client.close();
  assert.equal(m.structuredContent.brief.selected_values.find((v: any) => v.name === "gravity").unit, "px/s^2");
});

test("a handoff is the same over HTTP, MCP and the CLI, and carries the brief", async () => {
  const input = { goal: "A jump that feels snappy", from: "Agent A", next: ["Port the jump tests"], decisions: [{ text: "Hold height stays at 28 px", locked: true }], tests: [{ name: "tap 6.1 px", status: "passed" }, { name: "coyote", status: "not-run" }], brief: { intent: "Make my jump snappy", cards: ["gameplay.platformer-game-feel"] } };
  const h = await j("/v1/handoff", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(input) });
  assert.equal(h.status, 200); assert.equal(h.body.handoff.format, "subsystem-registry.handoff.v1"); assert.equal(h.body.handoff.brief.sources[0].id, "gameplay.platformer-game-feel");
  assert.match(h.body.text, /## Locked decisions \(do not change\)\n- Hold height stays at 28 px/); assert.match(h.body.text, /\[not run\] coyote/);
  const txt = await (await fetch(BASE + "/v1/handoff?format=text", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(input) })).text(); assert.equal(txt, h.body.text);
  const bad = await j("/v1/handoff", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...input, files: ["/home/me/a.gd"] }) });
  assert.equal(bad.status, 400); assert.equal(bad.body.error.code, "E_BAD_HANDOFF"); assert.equal(bad.body.error.issues[0].field, "files.0");
  const client = new Client({ name: "e2e", version: "1" }); await client.connect(new StreamableHTTPClientTransport(new URL(BASE + "/mcp")));
  const m: any = await client.callTool({ name: "compose_handoff", arguments: input }); await client.close();
  assert.equal(m.content[0].text, h.body.text);
  const fs = await import("node:fs"); const os = await import("node:os"); const path = await import("node:path");
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "subreg-")), "handoff.json"); fs.writeFileSync(f, JSON.stringify(h.body.handoff));
  const c = cli(["handoff", "--file", f]); assert.equal(c.code, 0); assert.equal(c.out.trim(), h.body.text.trim());
  assert.equal(cli(["handoff"]).code, 2);
});

test("a design board in a brief gives the same keeps and checks over HTTP and MCP, and unknown board ids are reported", async () => {
  const board = { format: "subsystem-registry.board.v1", title: "Hillside jump", items: [{ kind: "card", ref: "gameplay.platformer-game-feel", name: "Platformer game feel", locked: true }, { kind: "value", name: "full-hold height", value: 28, unit: "px", locked: true }, { kind: "note", name: "Make the fall quicker" }] };
  const body = { intent: "Build the hillside jump", board };
  const r = await j("/v1/brief", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  assert.equal(r.status, 200); assert.equal(r.body.brief.sources[0].id, "gameplay.platformer-game-feel"); assert.ok(r.body.brief.preserve.includes("full-hold height stays at 28 px (locked on the design board)"));
  assert.match(r.body.text, /## Design board: Hillside jump/);
  const client = new Client({ name: "e2e", version: "1" }); await client.connect(new StreamableHTTPClientTransport(new URL(BASE + "/mcp")));
  const m: any = await client.callTool({ name: "compose_brief", arguments: body }); await client.close();
  assert.equal(m.content[0].text, r.body.text);
  const bad = await j("/v1/brief", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ intent: "x board", board: { items: [{ kind: "card", ref: "nope.not-a-card", name: "n" }] } }) });
  assert.equal(bad.status, 404); assert.deepEqual(bad.body.error.unknown_cards, ["nope.not-a-card"]);
});

test("compare looks: the comparison, the brief and the handoff agree over HTTP, MCP and the CLI, and bad comparisons are named", async () => {
  const look = { look: "stone-finish-lighting", candidates: [{ choices: { finish: "polished", lighting: "overcast" } }, { choices: { finish: "rough", lighting: "low-sun" } }], chosen: 1, note: "less plastic" };
  const post = (p: string, b: unknown) => j(p, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(b) });
  const list = (await j("/v1/looks")).body; assert.equal(list.format, "subsystem-registry.looks.v1"); assert.ok(list.items.length >= 3);
  assert.equal((await j("/v1/looks/jump-shape-forgiveness")).body.axes[0].id, "jump"); assert.equal((await j("/v1/looks/nope")).status, 404);
  const c = await post("/v1/looks/compare", look); assert.equal(c.status, 200); assert.equal(c.body.comparison.chosen.label, "B"); assert.deepEqual(c.body.comparison.differences.map((d: any) => d.axis), ["finish", "lighting"]);
  assert.ok(c.body.comparison.held_fixed.some((h: any) => h.name === "tone_map"));
  const bad = await post("/v1/looks/compare", { ...look, candidates: [look.candidates[0], { choices: { finish: "glassy", lighting: "low-sun" } }] }); assert.equal(bad.status, 400); assert.equal(bad.body.error.issues[0].field, "candidates.1.choices.finish");
  const b = await post("/v1/brief", { intent: "Make my rocks less plastic", look }); assert.equal(b.status, 200); assert.equal(b.body.brief.look.chosen, "B"); assert.ok(b.body.brief.preserve.includes("tone mapping stays aces-fit (held fixed in the comparison)")); assert.match(b.body.text, /## Compared looks: Stone finish and lighting/);
  assert.deepEqual(b.body.brief.sources.map((s: any) => s.id), ["rendering.pbr-brdf", "rendering.aces-filmic-tone-mapping"]);
  const client = new Client({ name: "e2e-looks", version: "1" }); await client.connect(new StreamableHTTPClientTransport(new URL(BASE + "/mcp")));
  const m: any = await client.callTool({ name: "compare_looks", arguments: look }); assert.deepEqual(m.structuredContent.comparison, c.body.comparison); assert.equal(m.content[0].text, c.body.text);
  const l: any = await client.callTool({ name: "list_looks", arguments: {} }); assert.deepEqual(l.structuredContent, list);
  const mb: any = await client.callTool({ name: "compose_brief", arguments: { intent: "Make my rocks less plastic", look } }); assert.equal(mb.content[0].text, b.body.text);
  const mbad: any = await client.callTool({ name: "compare_looks", arguments: { ...look, chosen: 7 } }); assert.equal(mbad.isError, true);
  const h = await post("/v1/handoff", { goal: "Rocks", brief: { intent: "Make my rocks less plastic", look } }); assert.ok(h.body.handoff.decisions.some((d: any) => /Chose B in the stone finish and lighting comparison/.test(d.text)));
  await client.close();
  const fs = await import("node:fs"); const file = "/tmp/subreg-e2e-looks.json"; fs.writeFileSync(file, JSON.stringify(look));
  const cc = cli(["looks", "compare", "--file", file]); assert.equal(cc.code, 0); assert.equal(cc.out.trim(), c.body.text.trim());
  assert.equal(JSON.parse(cli(["looks"]).out).items.length, list.items.length); assert.equal(cli(["looks", "nope"]).code, 3);
});

test("playable slice: the slice, its brief and its handoff agree over HTTP, MCP and the CLI, and bad values are named", async () => {
  const slice = { slice: "hillside-delivery", jump: { jump_speed: 120, gravity: 900 }, camera_lag: 0.3, last_run: { seconds: 21.4, points: 345 } };
  const post = (p: string, b: unknown) => j(p, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(b) });
  const list = (await j("/v1/slices")).body; assert.equal(list.items[0].id, "hillside-delivery"); assert.equal(list.items[0].gaps, 5);
  const one = (await j("/v1/slices/hillside-delivery")).body; assert.deepEqual(one.order.map((p: any) => p.id).slice(0, 3), ["terrain", "traversal", "camera"]); assert.deepEqual(one.gaps.map((g: any) => g.id), ["pickup", "delivery", "scoring", "sound", "restart"]);
  assert.equal((await j("/v1/slices/nope")).status, 404);
  const b = await post("/v1/brief", { intent: "Build the hillside delivery slice", slice }); assert.equal(b.status, 200); assert.equal(b.body.brief.slice.gaps.length, 5); assert.ok(b.body.brief.unknowns.some((u: string) => /^No card covers pickup/.test(u))); assert.match(b.body.text, /## Playable slice: Hillside delivery/);
  assert.ok(b.body.brief.selected_values.some((v: any) => v.name === "camera lag" && v.value === 0.3));
  const bad = await post("/v1/brief", { intent: "Build the slice", slice: { slice: "hillside-delivery", jump: { gravity: 99999 } } }); assert.equal(bad.status, 400); assert.equal(bad.body.error.issues[0].field, "slice.jump.gravity");
  const client = new Client({ name: "e2e-slice", version: "1" }); await client.connect(new StreamableHTTPClientTransport(new URL(BASE + "/mcp")));
  const l: any = await client.callTool({ name: "list_slices", arguments: { id: "hillside-delivery" } }); assert.deepEqual(l.structuredContent, one);
  const mb: any = await client.callTool({ name: "compose_brief", arguments: { intent: "Build the hillside delivery slice", slice } }); assert.equal(mb.content[0].text, b.body.text);
  await client.close();
  const h = await post("/v1/handoff", { goal: "Slice", brief: { intent: "Build the hillside delivery slice", slice } }); assert.ok(h.body.handoff.decisions.some((d: any) => /^Playable slice Hillside delivery/.test(d.text)));
  assert.deepEqual(JSON.parse(cli(["slices", "hillside-delivery"]).out), one); assert.equal(cli(["slices", "nope"]).code, 3);
});

test("agent skills: list, filter, read as JSON and Markdown, and turned-down skills with reasons", async () => {
  const list = (await j("/v1/skills")).body;
  assert.ok(list.items.length >= 10); assert.equal(list.untrusted_content, true);
  assert.ok(list.items.every((s: any) => /^[0-9a-f]{40}$/.test(s.commit)));
  assert.ok(list.rejected.length >= 5 && list.rejected.every((r: any) => r.reason && r.url));
  const godot = (await j("/v1/skills?engine=godot")).body.items; assert.ok(godot.length > 0 && godot.every((s: any) => s.engines.includes("godot")));
  assert.equal((await j("/v1/skills?engine=cryengine")).status, 400);
  const byCard = (await j("/v1/skills?card=camera.platformer-camera")).body.items; assert.ok(byCard.some((s: any) => s.id === "gamedev-skills/camera-systems"));
  const s = (await j("/v1/skills/gamedev-skills/game-feel")).body;
  assert.equal(s.id, "gamedev-skills/game-feel"); assert.ok(s.audit.scripts && s.audit.permissions && s.reviewed);
  assert.ok(s.install.some((i: any) => i.command.includes(s.source.commit.slice(0, 12))));
  assert.ok(s.cards.some((c: any) => c.id === "gameplay.hit-stop-and-screen-shake" && c.title));
  assert.equal((await j("/v1/skills/nobody/nothing")).status, 404);
  const md = await fetch(BASE + "/v1/skills/gamedev-skills/game-feel?format=markdown");
  assert.equal(md.status, 200); assert.match(md.headers.get("content-type") ?? "", /markdown/); assert.match(await md.text(), /^# game-feel/);
  const card = (await j("/v1/cards/gameplay.hit-stop-and-screen-shake")).body; assert.ok(card.agent_skills.some((k: any) => k.id === "gamedev-skills/game-feel"));
  assert.ok((await j("/v1/health")).body.skills >= 10);
});

test("agent skills over MCP, in llms.txt, the sitemap and the web app", async () => {
  const client = new Client({ name: "e2e", version: "1" });
  await client.connect(new StreamableHTTPClientTransport(new URL(BASE + "/mcp")));
  const tools = (await client.listTools()).tools.map((t) => t.name); assert.ok(tools.includes("search_skills") && tools.includes("get_skill"));
  const found: any = await client.callTool({ name: "search_skills", arguments: { query: "blender", engine: "blender" } });
  assert.equal(found.structuredContent.items[0].id, "el4cteo/blender-skills");
  const one: any = await client.callTool({ name: "get_skill", arguments: { id: "el4cteo/blender-skills" } });
  assert.equal(one.structuredContent.licence, "MIT"); assert.ok(one.structuredContent.audit.files > 0);
  const bad: any = await client.callTool({ name: "get_skill", arguments: { id: "nobody/nothing" } }); assert.equal(bad.isError, true);
  await client.close();
  const txt = await (await fetch(BASE + "/llms.txt")).text();
  assert.ok(txt.includes("## agent skills")); assert.ok(txt.includes("/v1/skills/gamedev-skills/game-feel?format=markdown"));
  const map = await (await fetch(BASE + "/sitemap.xml")).text(); assert.ok(map.includes("/skills</loc>") && map.includes("/skills/gamedev-skills/game-feel</loc>"));
  for (const p of ["/skills", "/skills/gamedev-skills/game-feel"]) { const r = await fetch(BASE + p); assert.equal(r.status, 200); assert.match(r.headers.get("content-type") ?? "", /text\/html/); }
});
