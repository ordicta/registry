// Screenshots, layout checks and demo clips against a running local worker (pnpm dev).
// Usage: node scripts/visual.ts <outdir>. Needs Chrome at CHROME (default /usr/bin/google-chrome).
import { chromium, type Page } from "playwright-core";
import { mkdir, readdir, rename } from "node:fs/promises";
import { registryUrl } from "./subreg-url.ts";
const OUT = process.argv[2] ?? "visual"; const BASE = registryUrl();
await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome", args: ["--enable-unsafe-swiftshader"] });
const phone = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true };
const big = { viewport: { width: 430, height: 932 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true };
const desk = { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 };
async function audit(p: Page) {
  return p.evaluate(() => {
    const vw = document.documentElement.clientWidth; const over: string[] = []; const small: string[] = [];
    if (document.documentElement.scrollWidth > vw + 1) over.push("page " + document.documentElement.scrollWidth + ">" + vw);
    for (const el of Array.from(document.querySelectorAll<HTMLElement>("main *"))) {
      const r = el.getBoundingClientRect(); if (!r.width) continue;
      const cs = getComputedStyle(el);
      if (r.right > vw + 1 && !el.closest(".chips")) over.push(el.tagName + "." + el.className + " right " + Math.round(r.right));
      if (["P", "H1", "H2", "H3", "SPAN", "A", "BUTTON"].includes(el.tagName) && cs.overflow === "visible" && el.scrollWidth > el.clientWidth + 2 && el.clientWidth > 0 && cs.display !== "inline") over.push("text spill " + el.tagName + "." + el.className);
    }
    for (const el of Array.from(document.querySelectorAll<HTMLElement>("button, .btn, .chip, .top nav a, input[type=range], input[type=search]"))) { const r = el.getBoundingClientRect(); if (r.width && (r.height < 43.5 || r.width < 43.5)) small.push(el.tagName + "." + el.className + " " + Math.round(r.width) + "x" + Math.round(r.height)); }
    return { over: [...new Set(over)].slice(0, 8), small: [...new Set(small)].slice(0, 8) };
  });
}
const pages = [["/", "gallery"], ["/cards/terrain.particle-hydraulic-erosion", "card-erosion"], ["/cards/voxels.dda-grid-traversal", "card-dda"], ["/cards/ai.navmesh-pathfinding", "card-navmesh"], ["/packs", "packs"], ["/agents", "agents"]];
const report: any[] = [];
for (const [name, ctxo] of [["390", phone], ["430", big], ["1440", desk]] as const) {
  const ctx = await browser.newContext(ctxo as any); const p = await ctx.newPage();
  for (const [path, slug] of pages) {
    await p.goto(BASE + path, { waitUntil: "networkidle" }); await p.waitForTimeout(600);
    if (slug.startsWith("card")) { await p.locator(".demo-host, .diagram").last().scrollIntoViewIfNeeded().catch(() => {}); await p.waitForTimeout(1500); await p.evaluate(() => scrollTo(0, 0)); }
    report.push({ vw: name, page: slug, ...(await audit(p)) });
  }
  await ctx.close();
}
console.log(JSON.stringify(report.filter((r) => r.over.length || r.small.length), null, 1));
// Screenshots
async function shot(o: any, path: string, file: string, fn?: (p: Page) => Promise<void>, full = false) { const ctx = await browser.newContext(o); const p = await ctx.newPage(); await p.goto(BASE + path, { waitUntil: "networkidle" }); await p.waitForTimeout(1200); if (fn) await fn(p); await p.screenshot({ path: OUT + "/" + file, fullPage: full }); await ctx.close(); }
const toDemo = async (p: Page) => { await p.locator("section.demo").scrollIntoViewIfNeeded(); await p.waitForTimeout(2500); await p.evaluate(() => { const d = document.querySelector("section.demo")!; scrollBy(0, d.getBoundingClientRect().top - 120); }); await p.waitForTimeout(1500); };
await shot(phone, "/", "01-gallery-iphone.png");
await shot(phone, "/?domain=terrain", "02-gallery-tiles-iphone.png", async (p) => { await p.evaluate(() => scrollTo(0, 560)); await p.waitForTimeout(800); });
await shot(phone, "/cards/terrain.particle-hydraulic-erosion", "03-card-hero-diagram-iphone.png");
await shot(phone, "/cards/terrain.particle-hydraulic-erosion", "04-card-erosion-demo-iphone.png", toDemo);
await shot(big, "/cards/ai.navmesh-pathfinding", "05-card-navmesh-demo-iphone-pro-max.png", toDemo);
await shot(phone, "/packs", "06-packs-iphone.png");
await shot(desk, "/", "07-gallery-desktop.png");
await shot(desk, "/cards/voxels.dda-grid-traversal", "08-card-dda-desktop.png", async (p) => { await p.evaluate(() => scrollTo(0, 330)); await p.waitForTimeout(2500); });
// Clips of animated demos
for (const id of ["terrain.particle-hydraulic-erosion", "vegetation.procedural-tree", "ai.navmesh-pathfinding"]) {
  const dir = OUT + "/rec-" + id; const ctx = await browser.newContext({ ...phone, deviceScaleFactor: 2, recordVideo: { dir, size: { width: 390, height: 844 } } }); const p = await ctx.newPage();
  await p.goto(BASE + "/cards/" + id, { waitUntil: "networkidle" }); await toDemo(p); await p.waitForTimeout(6000); await ctx.close();
  const f = (await readdir(dir))[0]; await rename(dir + "/" + f, OUT + "/clip-" + id + ".webm");
}
// Performance read on the gallery (mobile, 4x CPU slowdown)
{ const ctx = await browser.newContext(phone); const p = await ctx.newPage(); const cdp = await ctx.newCDPSession(p); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await p.addInitScript(() => { (window as any).__lcp = 0; (window as any).__cls = 0; new PerformanceObserver((l) => { for (const e of l.getEntries()) (window as any).__lcp = e.startTime; }).observe({ type: "largest-contentful-paint", buffered: true }); new PerformanceObserver((l) => { for (const e of l.getEntries() as any) if (!e.hadRecentInput) (window as any).__cls += e.value; }).observe({ type: "layout-shift", buffered: true }); });
  for (const path of ["/", "/cards/terrain.particle-hydraulic-erosion"]) { await p.goto(BASE + path, { waitUntil: "networkidle" }); await p.waitForTimeout(2500);
    const m = await p.evaluate(() => { const n = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming; const fcp = performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? 0; const res = performance.getEntriesByType("resource") as PerformanceResourceTiming[]; return { fcp: Math.round(fcp), lcp: Math.round((window as any).__lcp), cls: +(window as any).__cls.toFixed(3), domContentLoaded: Math.round(n.domContentLoadedEventEnd), jsKB: Math.round(res.filter((r) => r.name.endsWith(".js")).reduce((a, r) => a + r.transferSize, 0) / 1024), requests: res.length }; });
    let frames = 0; if (path !== "/") { frames = await p.evaluate(() => new Promise<number>((r) => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 2000) requestAnimationFrame(f); else r(Math.round(n / 2)); }; requestAnimationFrame(f); })); }
    console.log("PERF", path, JSON.stringify({ ...m, fpsUnder4xThrottle: frames || undefined })); }
  await ctx.close(); }
await browser.close();
