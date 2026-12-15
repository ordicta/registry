// Shader gallery screenshots, a WebGL compile check of every shader, and a short gallery clip (pnpm dev must be running).
// Usage: node scripts/visual-shaders.ts <outdir>
import { chromium, type Page } from "playwright-core";
import { mkdir, readdir, rename, rm } from "node:fs/promises";
import { registryUrl } from "./subreg-url.ts";
const OUT = process.argv[2] ?? "shaders-visual"; const BASE = registryUrl();
await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome", args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--ignore-gpu-blocklist"] });
const phone = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true };
const desk = { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 };
// 1. Compile every GLSL ES shader in a real WebGL2 context.
{ const ctx = await browser.newContext(desk); const p = await ctx.newPage(); await p.goto(BASE + "/agents");
  const res = await p.evaluate(async () => {
    const list = (await (await fetch("/v1/shaders?limit=200")).json()).items; const gl = document.createElement("canvas").getContext("webgl2")!; const bad: string[] = [];
    for (const s of list) { const fs = await (await fetch("/v1/shaders/" + s.id + "/source/glsl-es")).text(); const sh = gl.createShader(gl.FRAGMENT_SHADER)!; gl.shaderSource(sh, fs); gl.compileShader(sh); if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) bad.push(s.id + ": " + gl.getShaderInfoLog(sh)); }
    return { total: list.length, bad, renderer: gl.getParameter(gl.RENDERER), gpu: "gpu" in navigator };
  });
  console.log("WEBGL", JSON.stringify(res)); await ctx.close(); }
async function audit(p: Page) { return p.evaluate(() => { const vw = document.documentElement.clientWidth; const over: string[] = []; if (document.documentElement.scrollWidth > vw + 1) over.push("page " + document.documentElement.scrollWidth); for (const el of Array.from(document.querySelectorAll<HTMLElement>("main *"))) { const r = el.getBoundingClientRect(); if (r.width && r.right > vw + 1 && !el.closest(".chips,.tabs,pre")) over.push(el.tagName + "." + el.className); } const small: string[] = []; for (const el of Array.from(document.querySelectorAll<HTMLElement>("button, .btn, .chip, .tab, .top nav a"))) { const r = el.getBoundingClientRect(); if (r.width && (r.height < 43.5 || r.width < 43.5)) small.push(el.tagName + "." + el.className + " " + Math.round(r.width) + "x" + Math.round(r.height)); } return { over: [...new Set(over)].slice(0, 6), small: [...new Set(small)].slice(0, 6) }; }); }
async function shot(o: any, path: string, file: string, fn?: (p: Page) => Promise<void>) { const ctx = await browser.newContext(o); const p = await ctx.newPage(); const errs: string[] = []; p.on("pageerror", (e) => errs.push(String(e))); await p.goto(BASE + path, { waitUntil: "networkidle" }); await p.waitForTimeout(3500); if (fn) await fn(p); await p.screenshot({ path: OUT + "/" + file }); const a = await audit(p); console.log(file, JSON.stringify(a), errs.length ? "ERRORS " + errs.join(" | ").slice(0, 300) : ""); await ctx.close(); }
const toSkills = async (p: Page) => { await p.evaluate(() => { const el = document.getElementById("agent-skills")!; scrollBy(0, el.getBoundingClientRect().top - 70); }); await p.waitForTimeout(800); };
const toTabs = async (p: Page) => { await p.click("#tab-wgsl"); await p.waitForTimeout(800); await p.evaluate(() => { const el = document.querySelector(".tabs")!; scrollBy(0, el.getBoundingClientRect().top - 80); }); await p.waitForTimeout(600); };
await shot(phone, "/shaders", "01-shader-gallery-iphone.png");
await shot(phone, "/shaders/domain-warp-marble", "02-shader-entry-iphone.png");
await shot(phone, "/shaders/domain-warp-marble", "03-shader-tabs-iphone.png", toTabs);
await shot(phone, "/cards/rendering.pbr-brdf", "04-card-agent-skills-iphone.png", toSkills);
await shot(desk, "/shaders", "05-shader-gallery-desktop.png");
await shot(desk, "/shaders/metaball-raymarch", "06-shader-entry-desktop.png", async (p) => { await p.click("#tab-msl"); await p.waitForTimeout(800); await p.evaluate(() => scrollTo(0, 260)); await p.waitForTimeout(500); });
await shot(desk, "/cards/procedural.fractal-noise", "07-card-agent-skills-desktop.png", toSkills);
// Clip of the gallery animating
{ const dir = OUT + "/rec"; const ctx = await browser.newContext({ ...phone, deviceScaleFactor: 2, recordVideo: { dir, size: { width: 390, height: 844 } } }); const p = await ctx.newPage();
  await p.goto(BASE + "/shaders", { waitUntil: "networkidle" }); await p.waitForTimeout(4000); await p.evaluate(() => scrollTo({ top: 900, behavior: "instant" as any })); await p.waitForTimeout(4000); await ctx.close();
  const f = (await readdir(dir))[0]; await rename(dir + "/" + f, OUT + "/shader-gallery.webm"); await rm(dir, { recursive: true }); }
await browser.close();
