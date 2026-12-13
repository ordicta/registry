// Renders every card's technique visual (content/cards/<domain>/<slug>.visual.ts) to committed stills.
// Usage: node scripts/visuals.ts [--card <id>]... [--sheet <png>]   Needs Chrome at CHROME (default /usr/bin/google-chrome).
// Writes <slug>.visual.webp (1440x810 hero), <slug>.visual.thumb.webp (640x360) and <slug>.visual.json (seed, params, alt, hashes).
import { chromium } from "playwright-core";
import { build } from "vite";
import { readdir, readFile, writeFile, mkdir } from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";
const args = process.argv.slice(2); const only = new Set<string>(); let sheet = "";
for (let i = 0; i < args.length; i++) { if (args[i] === "--card") only.add(args[++i]); else if (args[i] === "--sheet") sheet = args[++i]; }
const root = "content/cards"; const items: { id: string; dir: string; slug: string; file: string }[] = [];
for (const d of (await readdir(root)).sort()) for (const f of (await readdir(path.join(root, d))).sort()) if (f.endsWith(".visual.ts")) { const slug = f.slice(0, -10); const id = d + "." + slug; if (!only.size || only.has(id)) items.push({ id, dir: d, slug, file: path.join(root, d, f) }); }
await mkdir("build", { recursive: true });
const entry = path.resolve("build/visuals-entry.ts");
await writeFile(entry, items.map((it, i) => "import v" + i + " from " + JSON.stringify(path.resolve(it.file)) + ";").join("\n") + "\nimport { render } from " + JSON.stringify(path.resolve("packages/visuals/src/render.ts")) + ";\n(globalThis as any).VIS = {" + items.map((it, i) => JSON.stringify(it.id) + ": v" + i).join(",") + "};\n(globalThis as any).renderVisual = render;\n");
const out: any = await build({ configFile: false, logLevel: "warn", build: { write: false, minify: false, lib: { entry, formats: ["iife"], name: "V", fileName: () => "v.js" } } });
const code = (Array.isArray(out) ? out[0] : out).output[0].code as string;
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome" });
const page = await browser.newPage(); await page.setContent("<!doctype html><html><body style='margin:0;background:#000'></body></html>"); await page.addScriptTag({ content: code });
const errors: string[] = []; page.on("pageerror", (e) => errors.push(String(e)));
const sheetUrls: string[] = [];
for (const it of items) {
  const src = await readFile(it.file, "utf8"); const t0 = Date.now();
  const r: any = await page.evaluate(async ([id]) => { const v = (globalThis as any).VIS[id]; const R = (globalThis as any).renderVisual; const hero = await R(v, 1440, 810, null, "image/webp", 0.86); const thumb = await R(v, 640, 360, null, "image/webp", 0.84); const live = await R(v, 480, 270, 0.37, null); return { hero, thumb, live, meta: { seed: v.seed, params: v.params, illustrative: v.illustrative, animated: v.animated, seconds: v.seconds ?? null, stillAt: v.stillAt ?? 0.6, alt: v.alt, domain: v.domain } }; }, [it.id]);
  const save = async (suffix: string, dataUrl: string) => { const b = Buffer.from(dataUrl.split(",")[1], "base64"); await writeFile(path.join(root, it.dir, it.slug + suffix), b); return b.length; };
  const heroBytes = await save(".visual.webp", r.hero.url), thumbBytes = await save(".visual.thumb.webp", r.thumb.url);
  const meta = { id: it.id, generator: it.file, generator_sha256: createHash("sha256").update(src).digest("hex"), ...r.meta,
    hero: { file: it.slug + ".visual.webp", width: 1440, height: 810, bytes: heroBytes }, thumb: { file: it.slug + ".visual.thumb.webp", width: 640, height: 360, bytes: thumbBytes },
    timings_ms: { setup: Math.round(r.live.setupMs), live_frame_480x270: Math.round(r.live.drawMs * 10) / 10 } };
  if (meta.domain !== it.dir) errors.push(it.id + ": visual domain " + meta.domain + " does not match folder");
  await writeFile(path.join(root, it.dir, it.slug + ".visual.json"), JSON.stringify(meta, null, 2) + "\n");
  sheetUrls.push(r.thumb.url);
  console.log(it.id.padEnd(44), String(Math.round(heroBytes / 1024)).padStart(4) + "K", String(Math.round(thumbBytes / 1024)).padStart(3) + "K", "frame " + meta.timings_ms.live_frame_480x270 + "ms", (Date.now() - t0) + "ms");
}
if (sheet) { const png = await page.evaluate(async ([urls, ids]) => { const cols = 5, w = 320, h = 180, pad = 6; const rows = Math.ceil(urls.length / cols); const c = document.createElement("canvas"); c.width = cols * (w + pad); c.height = rows * (h + 18 + pad); const x = c.getContext("2d")!; x.fillStyle = "#000"; x.fillRect(0, 0, c.width, c.height); for (let i = 0; i < urls.length; i++) { const im = new Image(); im.src = urls[i]; await im.decode(); const cx = (i % cols) * (w + pad), cy = Math.floor(i / cols) * (h + 18 + pad); x.drawImage(im, cx, cy, w, h); x.fillStyle = "#ccc"; x.font = "11px sans-serif"; x.fillText(ids[i], cx + 2, cy + h + 13); } return c.toDataURL("image/png"); }, [sheetUrls, items.map((i) => i.id)] as const); await writeFile(sheet, Buffer.from(png.split(",")[1], "base64")); }
await browser.close();
if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
