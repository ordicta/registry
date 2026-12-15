// Browser end-to-end: add cards to the basket from card pages, read the fit checks and brief, and check the card page's
// leave-alone and cold-test sections, on desktop and phone widths. Needs Chrome (CHROME_PATH or /usr/bin/google-chrome);
// skipped without it. SHOTS_DIR saves screenshots.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { registryUrl } from "../../scripts/subreg-url.ts";

const BASE = registryUrl();
const exe = process.env.CHROME_PATH ?? "/usr/bin/google-chrome";
const shots = process.env.SHOTS_DIR;

test("basket in the browser, desktop and phone", { skip: !existsSync(exe) && "no Chrome found" }, async () => {
  const { chromium } = await import("playwright-core");
  const browser = await chromium.launch({ executablePath: exe, args: ["--no-sandbox", "--disable-gpu"] });
  try {
    for (const vp of [{ width: 1280, height: 900, name: "desktop" }, { width: 390, height: 844, name: "phone" }]) {
      const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, colorScheme: "dark" });
      const p = await ctx.newPage(); const errs: string[] = []; p.on("pageerror", (e) => errs.push(String(e)));
      await p.goto(BASE + "/cards/camera.third-person-camera", { waitUntil: "networkidle" });
      assert.match(await p.locator("section.leave").innerText(), /must leave alone/i);
      assert.match(await p.locator("section.cold").innerText(), /None yet/);
      await p.locator("#addbasket").click(); assert.equal(await p.locator("#addbasket").getAttribute("aria-pressed"), "true");
      assert.equal(await p.locator("[data-basket-count]").first().innerText(), "1");
      if (shots) { await p.locator("section.leave").scrollIntoViewIfNeeded(); await p.screenshot({ path: shots + "/card-leave-alone-" + vp.name + ".png" }); }
      await p.goto(BASE + "/cards/animation.critically-damped-spring", { waitUntil: "networkidle" }); await p.locator("#addbasket").click();
      await p.goto(BASE + "/basket", { waitUntil: "networkidle" });
      await p.waitForSelector(".fit-sum", { timeout: 10000 });
      assert.equal(await p.locator(".bk-items li").count(), 2);
      assert.match(await p.locator(".bk-text").innerText(), /# Basket: 2 cards/);
      assert.match(await p.locator(".bk-fit").innerText(), /Licences/);
      const overflow = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth); assert.ok(overflow <= 1, vp.name + " overflows by " + overflow + "px");
      if (shots) await p.screenshot({ path: shots + "/basket-" + vp.name + ".png", fullPage: true });
      const dl = p.waitForEvent("download"); await p.locator("[data-act=snippets], input[name=snippets]").first().uncheck(); await p.locator("[data-act=zip]").click(); const d = await dl; assert.match(d.suggestedFilename(), /basket-2-cards\.zip/);
      await p.goto(BASE + "/packs", { waitUntil: "networkidle" }); assert.ok(await p.locator("button[data-setup]").count() > 0);
      if (shots && vp.name === "phone") await p.screenshot({ path: shots + "/packs-phone.png" });
      assert.deepEqual(errs, []); await ctx.close();
    }
  } finally { await browser.close(); }
});
