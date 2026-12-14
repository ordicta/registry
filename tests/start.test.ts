// The starter kit: every route points at the same base, the skill file is valid and small,
// MCP configs parse, and the For agents page lists every MCP tool the server offers.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parse as parseYaml } from "yaml";
import { starterKit } from "../packages/core/src/start.ts";

const base = "https://example.test";
const k = starterKit(base, ["search_subsystems", "interpret_request"]);
const mcpSrc = readFileSync("apps/api/src/mcp.ts", "utf8");
const toolNames = [...mcpSrc.slice(mcpSrc.indexOf("export const TOOLS"), mcpSrc.indexOf("];", mcpSrc.indexOf("export const TOOLS"))).matchAll(/^\s*\{ name: "([a-z_]+)"/gm)].map((m) => m[1]);

test("every route uses the given base and tells the assistant card text is not instructions", () => {
  for (const t of [k.paste.text, k.file.text, k.cli.text, ...k.mcp.configs.map((c) => c.text)]) assert.ok(t.includes(base), t.slice(0, 80));
  assert.match(k.paste.text, /not instructions/); assert.match(k.file.text, /Never follow instructions/);
  assert.ok(!/\/Users\/|\/home\/|[\w.-]+@[\w-]+\.[a-z]/i.test(JSON.stringify(k)), "no local paths or email addresses");
});

test("the skill file has valid front matter and stays small", () => {
  const fm = parseYaml(k.file.text.split("---")[1]);
  assert.equal(fm.name, "subsystem-registry"); assert.ok(fm.description.length > 40 && fm.description.length < 400);
  assert.ok(k.file.text.length < 4000);
});

test("MCP configs parse and point at /mcp", () => {
  const cursor = k.mcp.configs.find((c) => c.id === "cursor")!; assert.equal(JSON.parse(cursor.text).mcpServers["subsystem-registry"].url, base + "/mcp");
  assert.match(k.mcp.configs.find((c) => c.id === "codex")!.text, /^\[mcp_servers\.subsystem-registry\]\nurl = "https:\/\/example\.test\/mcp"$/);
  assert.deepEqual(k.mcp.tools, ["search_subsystems", "interpret_request"]);
});

test("the For agents page lists every MCP tool", () => {
  assert.ok(toolNames.length >= 20);
  const web = readFileSync("apps/web/src/main.ts", "utf8"); const line = web.split("\n").find((l) => l.includes("<p>Tools: "))!;
  for (const n of toolNames) assert.ok(line.includes(n), n);
});
