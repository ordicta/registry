// Headless screenshots and layout checks at phone and desktop sizes.
// usage: node scripts/screens.ts [baseUrl] [outDir]. The base URL, or SUBREG_URL if no base URL is given, is required
// (a local registry on port 8797 or 8799, or the live site; port 8787 is refused). Uses CHROME_PATH or a system Chrome.
import { chromium } from "playwright-core";
import { existsSync, mkdirSync } from "node:fs";
import { registryUrl } from "./subreg-url.ts";
const base = registryUrl(process.argv[2]); const out = process.argv[3] ?? "screens"; mkdirSync(out, { recursive: true });
const exe = process.env.CHROME_PATH ?? ["/usr/bin/google-chrome", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find(existsSync);
const browser = await chromium.launch({ executablePath: exe, args: ["--disable-gpu"] });
const views = [{ n: "iphone-390", w: 390, h: 844, m: true }, { n: "iphone-430", w: 430, h: 932, m: true }, { n: "desktop-1440", w: 1440, h: 900, m: false }];
const pages = [["gallery", "/"], ["search", "/?q=erosion"], ["card", "/cards/voxels.dda-grid-traversal"], ["card-long", "/cards/physics.contact-solver"], ["packs", "/packs"], ["agents", "/agents"], ["goals", "/goals"], ["goal", "/goals/camera-work"], ["compare-list", "/compare"], ["compare", "/compare/water.gerstner-waves"], ["card-new", "/cards/camera.third-person-camera"], ["changelog", "/changelog"]];
let problems = 0;
for (const v of views) {
  const ctx = await browser.newContext({ viewport: { width: v.w, height: v.h }, deviceScaleFactor: v.m ? 3 : 1, isMobile: v.m, hasTouch: v.m });
  const page = await ctx.newPage();
  for (const [name, path] of pages) {
    await page.goto(base + path, { waitUntil: "networkidle" });
    await page.waitForSelector("main h1");
    const r = await page.evaluate(() => {
      const issues: string[] = [];
      if (document.documentElement.scrollWidth > innerWidth + 1) issues.push("page scrolls sideways: " + document.documentElement.scrollWidth + " > " + innerWidth);
      for (const el of document.querySelectorAll<HTMLElement>(".card, .sec, .refs li, .btn, .chip, h1, h2, h3, p, .meta span")) {
        if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflowX === "visible") issues.push("overflow in " + el.className + ": " + (el.textContent ?? "").slice(0, 40));
        const b = el.getBoundingClientRect(); if (b.right > innerWidth + 1 && !el.closest(".chips, .ccols, .ctable-wrap, .top nav")) issues.push("off-screen " + el.tagName + "." + el.className + " right=" + Math.round(b.right));
      }
      const small = [...document.querySelectorAll<HTMLElement>("button, .btn, .chip, .top nav a, input")].filter((e) => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height < 44; }).map((e) => e.textContent?.trim().slice(0, 20));
      if (small.length) issues.push("touch targets under 44px: " + small.slice(0, 5).join(", "));
      const fs = parseFloat(getComputedStyle((document.querySelector(".lede") ?? document.querySelector("main p")) as Element).fontSize);
      if (fs < 15) issues.push("body text " + fs + "px");
      return issues;
    });
    if (v.m && r.length) { problems += r.length; console.log("ISSUES", v.n, name, r.slice(0, 6)); }
    await page.screenshot({ path: out + "/" + v.n + "-" + name + ".png", fullPage: name !== "gallery" && name !== "search" });
  }
  await ctx.close();
}
await browser.close();
console.log(problems ? "layout problems: " + problems : "no layout problems found");
process.exit(problems ? 1 : 0);
