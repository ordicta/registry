// End-to-end verification of the Game UI Reference Library across HTTP API, /ui-media,
// MCP tools & resources, CLI, OpenAPI, llms.txt, and desktop/mobile browser pages.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { registryUrl } from "../../scripts/subreg-url.ts";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

const BASE = registryUrl();
const j = async (p: string) => { const r = await fetch(BASE + p); return { status: r.status, headers: r.headers, body: await r.json() as any }; };
const cli = (args: string[]) => {
  try {
    return { code: 0, out: execFileSync("node", ["apps/cli/subreg.ts", ...args], { encoding: "utf8", env: { ...process.env, SUBREG_URL: BASE }, stdio: "pipe" }) };
  } catch (e: any) {
    return { code: e.status as number, out: String(e.stdout), err: String(e.stderr) };
  }
};

test("UI HTTP API: types, search, sets, single set/screen, Markdown, catalogue, typos and media serving", async () => {
  const health = (await j("/v1/health")).body;
  assert.ok(health.ui_sets >= 9, "health reports ui_sets");
  assert.ok(health.ui_screens >= 45, "health reports ui_screens");

  const types = (await j("/v1/ui/types")).body;
  assert.equal(types.sets, health.ui_sets);
  assert.equal(types.screens, health.ui_screens);
  assert.ok(types.categories.some((c: any) => c.category === "play" && c.screens >= 4));

  const expectedHuds = types.categories.flatMap((c: any) => c.types).find((t: any) => t.type === "hud")?.screens;
  const huds = (await j("/v1/ui/search?type=hud")).body;
  assert.ok(expectedHuds >= 4);
  assert.equal(huds.total, expectedHuds);
  assert.ok(huds.items.every((x: any) => x.type === "hud" && x.image.url.startsWith("http")));

  const typo = (await j("/v1/ui/search?type=inventry")).body;
  assert.equal(typo.total, 0);
  assert.ok(typo.not_understood?.[0]?.did_you_mean.includes("inventory"));

  const sets = (await j("/v1/ui/sets?style=pixel-art")).body;
  assert.ok(sets.total >= 1);
  assert.ok(sets.items.some((s: any) => s.id === "bramble-lantern"));

  const oneSet = (await j("/v1/ui/sets/cinderkeep-tactics")).body;
  assert.equal(oneSet.screens.length, 5);
  assert.equal(oneSet.palette.accent, "#E8A849");
  assert.ok(oneSet.prompt.includes("Cinderkeep Tactics"));

  const md = await fetch(BASE + "/v1/ui/sets/cinderkeep-tactics?format=markdown");
  assert.equal(md.status, 200);
  assert.equal(md.headers.get("x-untrusted-content"), "true");
  assert.match(await md.text(), /^# Cinderkeep Tactics/);

  const oneScreen = (await j("/v1/ui/sets/cinderkeep-tactics/battle-hud?target=Godot+4.8")).body;
  assert.equal(oneScreen.id, "battle-hud");
  assert.ok(oneScreen.prompt.includes("Godot 4.8"));
  assert.ok(oneScreen.cards.some((c: any) => c.id === "ui.combat-forecast-window"));

  const mediaUrl = oneScreen.image.url_480.replace(/^https?:\/\/[^/]+/, "");
  const img = await fetch(BASE + mediaUrl);
  assert.equal(img.status, 200);
  assert.match(img.headers.get("content-type") ?? "", /image\/webp/);
  assert.match(img.headers.get("cache-control") ?? "", /immutable/);
  assert.ok((await img.arrayBuffer()).byteLength > 2000);

  const missingMedia = await fetch(BASE + "/ui-media/cinderkeep-tactics/does-not-exist.480.webp");
  assert.equal(missingMedia.status, 404);

  assert.equal((await j("/v1/ui/sets/no-such-set")).status, 404);
  assert.equal((await j("/v1/ui/sets/cinderkeep-tactics/no-such-screen")).status, 404);

  const cat = (await j("/v1/ui/catalogue.json")).body;
  assert.equal(cat.sets.length, types.sets);
  assert.equal((await j("/schemas/ui-set.v1.json")).body.type, "object");

  const card = (await j("/v1/cards/ui.combat-forecast-window")).body;
  assert.ok(card.ui_screens.some((u: any) => u.set === "cinderkeep-tactics" && u.id === "battle-hud"));

  const llms = await (await fetch(BASE + "/llms.txt")).text();
  assert.match(llms, /## game ui reference library/);
  assert.ok(llms.includes("Cinderkeep Tactics"));

  const o = (await j("/openapi.json")).body;
  for (const p of ["/v1/ui/types", "/v1/ui/search", "/v1/ui/sets", "/v1/ui/sets/{set}", "/v1/ui/sets/{set}/{screen}", "/v1/ui/catalogue.json"]) {
    assert.ok(o.paths[p], "openapi missing " + p);
  }
});

test("UI MCP tools and ui-set:// resources", async () => {
  const client = new Client({ name: "e2e-ui", version: "1" });
  await client.connect(new StreamableHTTPClientTransport(new URL(BASE + "/mcp")));
  const tools = (await client.listTools()).tools.map((t) => t.name);
  for (const t of ["list_ui_types", "search_ui_screens", "search_ui_sets", "get_ui_set", "get_ui_screen"]) {
    assert.ok(tools.includes(t), "missing MCP tool " + t);
  }
  const tRes: any = await client.callTool({ name: "list_ui_types", arguments: {} });
  assert.ok(tRes.structuredContent.screens >= 20);

  const sRes: any = await client.callTool({ name: "search_ui_screens", arguments: { query: "visor oxygen", style: "sci-fi" } });
  assert.equal(sRes.structuredContent.items[0].set, "orbital-salvage-9");
  assert.equal(sRes.structuredContent.items[0].id, "visor-hud");

  const gRes: any = await client.callTool({ name: "get_ui_screen", arguments: { set: "orbital-salvage-9", screen: "visor-hud", target: "Rust + wgpu" } });
  assert.ok(gRes.structuredContent.prompt.includes("Rust + wgpu"));

  const rList = await client.listResources();
  assert.ok(rList.resources.some((r) => r.uri === "ui-set://cinderkeep-tactics"));
  const rRead: any = await client.readResource({ uri: "ui-set://cinderkeep-tactics" });
  assert.match(rRead.contents[0].text, /^# Cinderkeep Tactics/);
  await client.close();
});

test("UI CLI commands and exit codes", () => {
  const types = JSON.parse(cli(["ui", "types"]).out);
  assert.ok(types.sets >= 4);
  const found = JSON.parse(cli(["ui", "search", "drift", "--type", "hud"]).out);
  assert.equal(found.items[0].set, "solar-drift-circuit");
  const prompt = cli(["ui", "screen", "bramble-lantern", "forest-hud", "--prompt", "--target", "Godot"]);
  assert.equal(prompt.code, 0);
  assert.match(prompt.out, /Bramble Lantern/);
  assert.match(prompt.out, /Godot/);
  assert.equal(cli(["ui", "set", "does-not-exist"]).code, 3);
});

const chromeCandidates = [
  process.env.CHROME_PATH,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
].filter((x): x is string => !!x && existsSync(x));
const exe = chromeCandidates[0];

test("UI web gallery, detail stage, saved library, board pin and card cross-links on desktop and mobile", { skip: !exe && "no Chrome found" }, async () => {
  const types = (await j("/v1/ui/types")).body;
  const pixelArtScreens = (await j("/v1/ui/search?style=pixel-art&limit=200")).body.items.length;
  const { chromium } = await import("playwright-core");
  const browser = await chromium.launch({ executablePath: exe, args: ["--no-sandbox"] });
  try {
    for (const vp of [{ width: 1280, height: 900 }, { width: 390, height: 844 }]) {
      const p = await browser.newPage({ viewport: vp });
      const errs: string[] = [];
      p.on("pageerror", (e) => errs.push(String(e)));

      await p.goto(BASE + "/ui", { waitUntil: "networkidle" });
      await p.evaluate(() => localStorage.clear());
      await p.reload({ waitUntil: "networkidle" });

      assert.equal(await p.locator(".ui-card").count(), Math.min(types.screens, 200));
      await p.click('[data-mode="sets"]');
      await p.waitForTimeout(250);
      assert.equal(await p.locator(".ui-card").count(), Math.min(types.sets, 200));

      await p.click('[data-mode="screens"]');
      await p.waitForTimeout(250);
      await p.selectOption('select[data-f="style"]', "pixel-art");
      await p.waitForTimeout(250);
      assert.equal(await p.locator(".ui-card").count(), pixelArtScreens);

      await p.click(".ui-save-btn >> nth=0");
      await p.click('[data-show="saved"]');
      await p.waitForTimeout(250);
      assert.equal(await p.locator(".ui-card").count(), 1);

      await p.goto(BASE + "/ui/cinderkeep-tactics/battle-hud", { waitUntil: "networkidle" });
      assert.match(await p.textContent("h1") ?? "", /Cinderkeep Tactics: Isometric Battle HUD/);
      const imgInfo = await p.evaluate(() => {
        const im = document.querySelector<HTMLImageElement>(".ui-stage img");
        return im ? { complete: im.complete, w: im.naturalWidth, h: im.naturalHeight, src: im.currentSrc } : null;
      });
      assert.ok(imgInfo && imgInfo.complete && imgInfo.w >= 380 && Math.abs(imgInfo.w / imgInfo.h - 16 / 9) < 0.02 && imgInfo.src.endsWith(".webp"), "responsive WebP loaded cleanly: " + JSON.stringify(imgInfo));

      await p.click("#ui-pin");
      await p.waitForTimeout(150);
      await p.goto(BASE + "/board", { waitUntil: "networkidle" });
      assert.match(await p.textContent(".board-list") ?? "", /UI ref: Cinderkeep Tactics/);

      await p.goto(BASE + "/cards/ui.combat-forecast-window", { waitUntil: "networkidle" });
      assert.ok(await p.locator('.ui-card-strip a[href="/ui/cinderkeep-tactics/battle-hud"]').count() === 1);

      const noOverflow = await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
      assert.equal(noOverflow, true, "no horizontal overflow at " + vp.width);
      assert.deepEqual(errs, []);
      await p.close();
    }
  } finally {
    await browser.close();
  }
});
