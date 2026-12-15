// Browser end-to-end for the expanded vocabulary, the industry pipeline guide and the GDD generator, on desktop and phone.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { registryUrl } from "../../scripts/subreg-url.ts";

const BASE = registryUrl();
const exe = process.env.CHROME_PATH ?? "/usr/bin/google-chrome";
const noScroll = (p: any) => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);

test("vocabulary: glossary search, category filter, related terms and the original concepts", { skip: !existsSync(exe) && "no Chrome found" }, async () => {
  const { chromium } = await import("playwright-core"); const browser = await chromium.launch({ executablePath: exe, args: ["--no-sandbox"] });
  try {
    for (const vp of [{ width: 1280, height: 900 }, { width: 390, height: 844 }]) {
      const p = await browser.newPage({ viewport: vp }); const errs: string[] = []; p.on("pageerror", (e) => errs.push(String(e)));
      await p.goto(BASE + "/vocabulary", { waitUntil: "networkidle" });
      const total = await p.locator(".gl-term").count(); assert.ok(total > 0 && total <= 60);
      assert.match(await p.textContent(".gl-count") ?? "", /^8\d\d terms/);
      await p.fill("#gl-q", "rollback"); await p.waitForTimeout(250);
      assert.ok((await p.locator(".gl-term h3").allTextContents()).some((t) => /rollback/i.test(t)));
      await p.fill("#gl-q", ""); await p.click('.gl-cats .chip[data-cat="voxels"]'); await p.waitForTimeout(150);
      assert.match(await p.textContent(".gl-count") ?? "", /in Voxels/);
      assert.ok((await p.locator(".gl-term .gl-cat").allTextContents()).every((t) => t === "Voxels"));
      await p.click('.gl-cats .chip[data-cat=""]'); await p.click("[data-more]"); await p.waitForTimeout(150);
      assert.ok(await p.locator(".gl-term").count() > 60);
      await p.goto(BASE + "/vocabulary?term=vertical-slice#term-vertical-slice", { waitUntil: "networkidle" });
      assert.match(await p.textContent("#term-vertical-slice") ?? "", /Vertical slice/);
      assert.ok(await p.locator('.concept[id="motion.jump-timing"]').count() === 1);
      assert.equal(await noScroll(p), true, "no sideways scroll at " + vp.width);
      assert.deepEqual(errs, []); await p.close();
    }
  } finally { await browser.close(); }
});

test("pipeline: phases, tracks and links to GDD sections and vocabulary", { skip: !existsSync(exe) && "no Chrome found" }, async () => {
  const { chromium } = await import("playwright-core"); const browser = await chromium.launch({ executablePath: exe, args: ["--no-sandbox"] });
  try {
    for (const vp of [{ width: 1280, height: 900 }, { width: 390, height: 844 }]) {
      const p = await browser.newPage({ viewport: vp }); const errs: string[] = []; p.on("pageerror", (e) => errs.push(String(e)));
      await p.goto(BASE + "/pipeline", { waitUntil: "networkidle" });
      assert.equal(await p.locator(".phase").count(), 10);
      assert.equal(await p.locator(".track").count(), 6);
      assert.ok(await p.locator('#phase-vertical-slice a[href^="/gdd?section="]').count() >= 1);
      assert.ok(await p.locator('#phase-concept a[href^="/vocabulary?term="]').count() >= 1);
      await p.click('#phase-alpha a[href^="/gdd?section="]'); await p.waitForTimeout(600);
      assert.match(p.url(), /\/gdd\?section=/);
      assert.equal(await noScroll(p), true);
      assert.deepEqual(errs, []); await p.close();
    }
  } finally { await browser.close(); }
});

test("GDD generator: answers build Markdown with pipeline milestones, drafts persist locally, nothing is posted", { skip: !existsSync(exe) && "no Chrome found" }, async () => {
  const { chromium } = await import("playwright-core"); const browser = await chromium.launch({ executablePath: exe, args: ["--no-sandbox"] });
  try {
    for (const vp of [{ width: 1280, height: 900 }, { width: 390, height: 844 }]) {
      const p = await browser.newPage({ viewport: vp }); const errs: string[] = []; p.on("pageerror", (e) => errs.push(String(e)));
      const posts: string[] = []; p.on("request", (r) => { if (r.method() !== "GET") posts.push(r.method() + " " + r.url()); });
      await p.goto(BASE + "/gdd", { waitUntil: "networkidle" }); await p.evaluate(() => localStorage.clear()); await p.reload({ waitUntil: "networkidle" });
      assert.equal(await p.locator(".gdd-phase-ms").count(), 10);
      assert.match(await p.inputValue('.gdd-phase-ms[data-k="3"] [data-ms="exit"]'), /greenlight/i);
      await p.fill('input[name="title"]', "Test Game"); await p.fill('textarea[name="pitch"]', "A small test.");
      await p.selectOption('select[name="genre"]', "Roguelike"); await p.waitForTimeout(400);
      let md = await p.textContent(".gdd-md") ?? "";
      assert.match(md, /^# Test Game: game design document/); assert.match(md, /### Milestones by pipeline phase/); assert.match(md, /\| Vertical slice \|/); assert.match(md, /Roguelike/);
      await p.fill('.gdd-phase-ms[data-k="0"] [data-ms="timing"]', "Week 1"); await p.waitForTimeout(400);
      md = await p.textContent(".gdd-md") ?? ""; assert.match(md, /\| Concept \| Week 1 \|/);
      assert.match(await p.textContent(".gdd-sugg-body") ?? "", /Roguelike|Meta-progression|roguelike/i);
      await p.reload({ waitUntil: "networkidle" }); await p.waitForTimeout(300);
      assert.equal(await p.inputValue('input[name="title"]'), "Test Game");
      assert.equal(await p.inputValue('.gdd-phase-ms[data-k="0"] [data-ms="timing"]'), "Week 1");
      const dl = p.waitForEvent("download"); await p.click("[data-dl]"); const d = await dl; assert.match(d.suggestedFilename(), /test-game-gdd\.md$/);
      assert.deepEqual(posts, []);
      assert.equal(await noScroll(p), true, "no sideways scroll at " + vp.width);
      assert.deepEqual(errs, []); await p.close();
    }
  } finally { await browser.close(); }
});

test("navigation and home page link the new sections and the level plan and editor compare tools", { skip: !existsSync(exe) && "no Chrome found" }, async () => {
  const { chromium } = await import("playwright-core"); const browser = await chromium.launch({ executablePath: exe, args: ["--no-sandbox"] });
  try {
    const p = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    await p.goto(BASE + "/", { waitUntil: "networkidle" });
    for (const h of ["/pipeline", "/gdd", "/vocabulary", "/level-plan", "/captures"]) {
      assert.ok(await p.locator('.top nav a[href="' + h + '"]').count() === 1, "nav " + h);
      assert.ok(await p.locator('.home-guide a[href="' + h + '"]').count() === 1, "home " + h);
    }
    await p.close();
  } finally { await browser.close(); }
});
