// Phone screenshots of the goals, compare and prompts views. usage: node scripts/feature-shots.ts <baseUrl> <outDir>
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
const [base = "http://127.0.0.1:8799", out = "screens"] = process.argv.slice(2); mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? "/usr/bin/google-chrome", args: ["--disable-gpu"] });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, extraHTTPHeaders: process.env.CF_ACCESS_CLIENT_ID ? { "CF-Access-Client-Id": process.env.CF_ACCESS_CLIENT_ID, "CF-Access-Client-Secret": process.env.CF_ACCESS_CLIENT_SECRET ?? "" } : {} });
const page = await ctx.newPage();
await page.goto(base + "/goals", { waitUntil: "networkidle" }); await page.waitForSelector(".goal img"); await page.waitForTimeout(400);
await page.screenshot({ path: out + "/goals-iphone.png" });
await page.goto(base + "/compare/" + (process.env.COMPARE_ID ?? "atmosphere.volumetric-clouds"), { waitUntil: "networkidle" }); await page.waitForSelector(".ccol");
await page.screenshot({ path: out + "/compare-iphone.png" });
await page.evaluate(() => document.querySelector(".ccols")!.scrollBy({ left: 330 })); await page.evaluate(() => window.scrollTo(0, (document.querySelector(".ccols") as HTMLElement).offsetTop - 104)); await page.waitForTimeout(300);
await page.screenshot({ path: out + "/compare-columns-iphone.png" });
await page.goto(base + "/cards/" + (process.env.PROMPT_ID ?? "camera.third-person-camera"), { waitUntil: "networkidle" }); await page.waitForSelector(".prompts");
await page.fill("#ptarget", "Rust + wgpu"); await page.click("button[data-pv=implement]"); await page.waitForSelector(".pview:not([hidden])"); await page.waitForTimeout(200);
await page.evaluate(() => window.scrollTo(0, (document.querySelector(".prompts") as HTMLElement).getBoundingClientRect().top + scrollY - 108));
await page.screenshot({ path: out + "/prompts-iphone.png" });
await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(300); await page.screenshot({ path: out + "/card-top-iphone.png" });
await browser.close(); console.log("ok");
