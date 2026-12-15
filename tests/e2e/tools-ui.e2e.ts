// Browser end-to-end for the level plan editor and the capture comparison, including the three.js adapter running on
// a real three.js scene (WebGL). Needs Chrome (CHROME_PATH or /usr/bin/google-chrome); skipped without it.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { registryUrl } from "../../scripts/subreg-url.ts";
import { Capture } from "../../packages/core/src/captures.ts";

const BASE = registryUrl();
const exe = process.env.CHROME_PATH ?? "/usr/bin/google-chrome";

test("level plan editor: painting a wall over the route changes the check, on desktop and phone", { skip: !existsSync(exe) && "no Chrome found" }, async () => {
  const { chromium } = await import("playwright-core"); const browser = await chromium.launch({ executablePath: exe, args: ["--no-sandbox"] });
  try {
    for (const vp of [{ width: 1280, height: 900 }, { width: 390, height: 844 }]) {
      const ctx = await browser.newContext({ viewport: vp, colorScheme: "dark", hasTouch: vp.width < 600 }); const p = await ctx.newPage(); const errs: string[] = []; p.on("pageerror", (e) => errs.push(String(e)));
      await p.goto(BASE + "/level-plan", { waitUntil: "networkidle" }); await p.click("[data-sample]");
      assert.match(await p.textContent(".verdict") ?? "", /works for this capsule/);
      // wall off the one-cell gap at [9,6] and the open strip below the wall: the checkpoint can no longer reach the goal side
      await p.click('[data-tool="wall"]'); await p.locator(".lvl-svg").scrollIntoViewIfNeeded(); const box = (await p.locator(".lvl-svg").boundingBox())!; const cw = box.width / 24, ch = box.height / 18;
      for (const [x, y] of [[9, 6], [9, 12], [9, 13], [9, 14], [9, 15], [9, 16]]) await p.mouse.click(box.x + (x + 0.5) * cw, box.y + (y + 0.5) * ch);
      assert.match(await p.textContent(".verdict") ?? "", /needs changes/); assert.match(await p.textContent(".results") ?? "", /no route/);
      assert.equal(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, "no sideways scroll at " + vp.width);
      assert.deepEqual(errs, []); await ctx.close();
    }
  } finally { await browser.close(); }
});

test("captures: the three.js adapter captures a real scene twice and the page compares them", { skip: !existsSync(exe) && "no Chrome found" }, async () => {
  const { chromium } = await import("playwright-core"); const browser = await chromium.launch({ executablePath: exe, args: ["--no-sandbox"] });
  try {
    const p = await browser.newPage({ viewport: { width: 1280, height: 900 } }); const errs: string[] = []; p.on("pageerror", (e) => errs.push(String(e)));
    await p.goto(BASE + "/captures", { waitUntil: "networkidle" });
    await p.evaluate(() => { (window as any).__caps = []; document.addEventListener("subreg:capture", (e: any) => (window as any).__caps.push(e.detail)); });
    await p.click("[data-cap=a]"); await p.waitForFunction(() => (window as any).__caps.length === 1, null, { timeout: 60000 });
    await p.selectOption('select[name="tm"]', "4"); await p.fill('input[name="n"]', "30"); await p.dispatchEvent(".demo-form", "change");
    await p.click("[data-cap=b]"); await p.waitForSelector("[data-heat]", { timeout: 60000 });
    const caps = await p.evaluate(() => (window as any).__caps); assert.equal(caps.length, 2);
    for (const c of caps) { const v = Capture.safeParse(c); assert.ok(v.success, JSON.stringify(!v.success && v.error.issues.slice(0, 2))); assert.equal(c.engine.version, "187"); assert.ok(c.timing.frame_ms.length === 60); assert.ok(c.image.data_url.startsWith("data:image/png")); }
    assert.ok(caps[1].scene.draw_calls > caps[0].scene.draw_calls);
    const text = await p.textContent(".out") ?? ""; assert.match(text, /Like for like/); assert.match(text, /renderer\.toneMapping/); assert.match(text, /pixels changed/);
    assert.deepEqual(errs, []);
  } finally { await browser.close(); }
});
