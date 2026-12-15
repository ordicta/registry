// Gap finding and build outcomes against a running local worker (SUBREG_URL, never port 8787).
import { test } from "node:test";
import assert from "node:assert/strict";
import { registryUrl } from "../../scripts/subreg-url.ts";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

const BASE = registryUrl();
const j = async (p: string, init?: RequestInit) => { const r = await fetch(BASE + p, init); return { status: r.status, body: await r.json() as any }; };
const post = (p: string, b: unknown, ip = "203.0.113." + Math.floor(Math.random() * 200)) => j(p, { method: "POST", headers: { "content-type": "application/json", "cf-connecting-ip": ip }, body: JSON.stringify(b) });
const word = "zq" + Date.now().toString(36);

test("a finished empty search is logged as a gap; a search made while typing is not; personal details are dropped", async () => {
  assert.equal((await j("/v1/cards?q=" + word + "%20" + word + "x")).body.items.length, 0);
  await j("/v1/cards?q=" + word + "%20" + word + "typing&typing=1");
  await j("/v1/cards?q=" + word + "%20" + word + "x"); await j("/v1/cards?q=" + word + "x%20" + word);
  const g = (await j("/v1/gaps")).body; const hit = g.items.find((i: any) => i.topic.includes(word));
  assert.ok(hit, "searched 3 times so it is listed"); assert.equal(hit.searches, 3); assert.equal(hit.state, "open");
  assert.ok(!g.items.some((i: any) => i.topic.includes("typing")));
  const v = await post("/v1/gaps", { query: "email me at someone@example.com" }); assert.equal(v.status, 200); assert.equal(v.body.kept, false);
  const ok = await post("/v1/gaps", { query: word + " rope bridge", wanted: "a swaying bridge" }); assert.equal(ok.body.kept, true); assert.match(ok.body.next, /review/);
  assert.equal((await post("/v1/gaps", { query: "x", extra: 1 })).status, 400);
});
test("anonymous writes are rate limited per connection", async () => {
  const ip = "198.51.100." + Math.floor(Math.random() * 200); let last = 0;
  for (let i = 0; i < 8; i++) last = (await post("/v1/gaps", { query: word + " limit test " + i }, ip)).status;
  assert.equal(last, 429);
});
test("a build report is validated, counted as anonymous without a token, and shows in the card's outcomes and the rankings", async () => {
  const id = "tooling.fixed-timestep"; const card = (await j("/v1/cards/" + id)).body;
  assert.equal((await post("/v1/cards/" + id + "/outcomes", { result: "great" })).status, 400);
  assert.equal((await post("/v1/cards/nope.nope/outcomes", { result: "worked" })).status, 404);
  const r = await post("/v1/cards/" + id + "/outcomes", { result: "failed", card_hash: card.contentHash.slice(0, 12), engine: "Godot", engine_version: "4.3", task: "e2e " + word, checks: [{ name: "first vector", status: "failed" }], failures: ["spiral of death at 10 fps"], evidence: "log", evidence_url: "https://example.com/log" });
  assert.equal(r.status, 200); assert.equal(r.body.counted_as, "anonymous"); assert.equal(r.body.card_version, "current");
  const o = (await j("/v1/cards/" + id + "/outcomes")).body;
  assert.ok(o.build_reports.reports >= 1); assert.ok(o.build_reports.anonymous_reports >= 1); assert.equal(o.build_reports.repeatable.length, 0); assert.ok(o.human_review.status); assert.ok("human" in o.votes);
  const rk = (await j("/v1/rankings?task=" + word)).body; assert.equal(rk.items[0].card, id); assert.equal(rk.items[0].build_reports.score, null);
  const g = (await j("/v1/gaps")).body; assert.ok(g.retests.some((x: any) => x.card === id));
});
test("MCP exposes the same: report_gap, list_gaps, get_outcomes, rank_by_outcomes, and an empty search_subsystems is logged", async () => {
  const client = new Client({ name: "e2e-loop", version: "1" }); await client.connect(new StreamableHTTPClientTransport(new URL(BASE + "/mcp")));
  const names = (await client.listTools()).tools.map((t) => t.name); for (const n of ["report_gap", "list_gaps", "get_outcomes", "rank_by_outcomes"]) assert.ok(names.includes(n), n);
  const s: any = await client.callTool({ name: "search_subsystems", arguments: { query: word + " mcpgap" } }); assert.equal(s.structuredContent.items.length, 0);
  const o: any = await client.callTool({ name: "get_outcomes", arguments: { id: "tooling.fixed-timestep" } }); assert.ok(o.structuredContent.build_reports.reports >= 1);
  const rg: any = await client.callTool({ name: "report_gap", arguments: { query: word + " via mcp" } }); assert.equal(rg.structuredContent.kept, true);
  await client.close();
});
