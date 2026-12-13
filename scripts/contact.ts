import { chromium } from "playwright-core"; import { readdirSync, readFileSync } from "node:fs";
const files: string[] = []; for (const d of readdirSync("content/cards")) for (const f of readdirSync("content/cards/" + d)) if (f.endsWith(".svg")) files.push("content/cards/" + d + "/" + f);
const part = Number(process.argv[2] ?? 0); const sl = files.slice(part * 12, part * 12 + 12);
const html = "<body style='margin:0;background:#000;display:grid;grid-template-columns:repeat(3,640px);gap:4px'>" + sl.map((f) => "<div>" + readFileSync(f, "utf8") + "</div>").join("") + "</body>";
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome" }); const p = await b.newPage({ viewport: { width: 1928, height: 1460 } });
await p.setContent(html); await p.screenshot({ path: "/tmp/contact" + part + ".png", fullPage: true }); await b.close(); console.log(sl.map(s=>s.split("/").pop()).join(" "));