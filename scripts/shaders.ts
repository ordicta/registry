// Compiles every content/shaders/*.slang with slangc to WGSL, HLSL, Metal and GLSL, then validates each output with real tools.
// Tools (env overrides): SLANGC, NAGA, DXC. Metal is checked separately on macOS by scripts/shaders-metal.sh.
// Writes content/shaders/out/<slug>.{slang,wgsl,hlsl,metal,glsl} and content/shaders/out/report.json.
import { readFile, writeFile, readdir, mkdir } from "node:fs/promises";
import { execFileSync, spawnSync } from "node:child_process";
const require_spawn = (c: string, a: string[]) => { const r = spawnSync(c, a, { encoding: "utf8" }); return ("slangc " + (r.stdout + r.stderr).trim()).split(String.fromCharCode(10))[0]; };
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import path from "node:path";
const SLANGC = process.env.SLANGC ?? "slangc", NAGA = process.env.NAGA ?? "naga", DXC = process.env.DXC ?? "dxc", GLSLANG = process.env.GLSLANG ?? "glslang";
// WebGL2 needs GLSL ES 3.00: same code, different version line and no binding qualifier.
export const toEs = (g: string) => g.replace(/^#version 450\n(layout\(row_major\) uniform;\n)?(layout\(row_major\) buffer;\n)?/, "#version 300 es\nprecision highp float;\nprecision highp int;\n").replace(/layout\(binding = \d+\)\n/g, "");
const DIR = "content/shaders", OUT = DIR + "/out";
await mkdir(OUT, { recursive: true });
const sha = (s: string) => createHash("sha256").update(s).digest("hex");
const run = (cmd: string, args: string[]) => { try { return { ok: true, out: execFileSync(cmd, args, { encoding: "utf8", stdio: "pipe" }) }; } catch (e: any) { return { ok: false, out: String(e.stderr || e.stdout || e.message).slice(0, 2000) }; } };
const ver = (cmd: string, args: string[]) => run(cmd, args).out.trim().split("\n")[0];

// Split the shared library into named blocks so each shader carries only what it uses.
const lib = await readFile(DIR + "/lib/common.slang", "utf8");
const blocks = lib.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean).flatMap((b) => b.split("\n").filter((l) => !l.startsWith("//")).map((l) => l.trim()).filter(Boolean));
const named = blocks.map((b) => ({ name: (b.match(/^static const float (\w+)/) ?? b.match(/^\w+\s+(\w+)\s*\(/))![1], code: b }));
function pick(src: string) {
  const need = new Set<string>(); let grew = true; let text = src;
  while (grew) { grew = false; for (const n of named) if (!need.has(n.name) && new RegExp("\\b" + n.name + "\\b").test(text)) { need.add(n.name); text += "\n" + n.code; grew = true; } }
  return named.filter((n) => need.has(n.name)).map((n) => n.code).join("\n\n");
}
const ENTRY = "// Entry point shared by every shader. flipY is 1 when the target's pixel origin is top-left.\nstruct Uniforms { float2 resolution; float time; float flipY; };\n[[vk::binding(0, 0)]] ConstantBuffer<Uniforms> u;\n\n[shader(\"fragment\")]\nfloat4 fragMain(float4 pos : SV_Position) : SV_Target {\n    float2 p = float2(pos.x, u.flipY > 0.5 ? u.resolution.y - pos.y : pos.y);\n    return shade(p, u.resolution, u.time);\n}\n";
export function assemble(raw: string) {
  const m = raw.match(/^\/\*---\n([\s\S]*?)\n---\*\/\n([\s\S]*)$/); if (!m) throw new Error("missing header");
  const body = m[2].trim(); const helpers = pick(body);
  return { header: m[1], body, slang: (helpers ? helpers + "\n\n" : "") + body + "\n\n" + ENTRY };
}
const files = (await readdir(DIR)).filter((f) => f.endsWith(".slang")).sort();
const tmp = path.join(tmpdir(), "subreg-shaders"); await mkdir(tmp, { recursive: true });
let prev: any = {}; try { prev = JSON.parse(await readFile(OUT + "/report.json", "utf8")); } catch {}
const report: any = { tools: { slangc: (() => { const r = require_spawn(SLANGC, ["-v"]); return r; })(), naga: ver(NAGA, ["--version"]), dxc: ver(DXC, ["--version"]), glslang: ver(GLSLANG, ["--version"]), metal: prev.tools?.metal ?? null }, shaders: {} };
let failed = 0;
for (const f of files) {
  const slug = f.replace(/\.slang$/, ""); const { slang } = assemble(await readFile(path.join(DIR, f), "utf8"));
  const src = path.join(OUT, slug + ".slang"); await writeFile(src, slang);
  const r: any = { source_sha256: sha(slang) };
  const s = run(SLANGC, [src, "-entry", "fragMain", "-stage", "fragment", "-target", "spirv", "-o", path.join(tmp, slug + ".spv")]);
  r.slang = s.ok ? "compiled:slangc" : "failed: " + s.out;
  for (const [t, ext] of [["wgsl", "wgsl"], ["hlsl", "hlsl"], ["metal", "metal"], ["glsl", "glsl"]]) {
    const o = path.join(OUT, slug + "." + ext);
    const c = run(SLANGC, [src, "-entry", "fragMain", "-stage", "fragment", "-target", t, "-line-directive-mode", "none", "-o", o]);
    if (!c.ok) { r[ext] = "failed: slangc " + c.out; continue; }
    if (ext === "wgsl") { const v = run(NAGA, [o]); r.wgsl = v.ok ? "validated:naga" : "failed: " + v.out; }
    if (ext === "glsl") {
      const g = await readFile(o, "utf8"); const v = run(GLSLANG, ["-S", "frag", o]); r.glsl = v.ok ? "compiled:glslang" : "failed: " + v.out;
      const es = path.join(OUT, slug + ".es.glsl"); await writeFile(es, toEs(g)); const ve = run(GLSLANG, ["-S", "frag", es]); r.glsl_es = ve.ok ? "compiled:glslang" : "failed: " + ve.out; }
    if (ext === "hlsl") { const v = run(DXC, ["-T", "ps_6_0", "-E", "fragMain", o, "-Fo", path.join(tmp, slug + ".dxil")]); r.hlsl = v.ok ? "compiled:dxc" : "failed: " + v.out; }
    if (ext === "metal") { const p = prev.shaders?.[slug]; r.metal = p && p.source_sha256 === r.source_sha256 && String(p.metal).startsWith("compiled") ? p.metal : "unchecked"; }
  }
  for (const k of ["slang", "wgsl", "hlsl", "glsl", "glsl_es"]) if (String(r[k]).startsWith("failed")) { failed++; console.error(slug, k, r[k].slice(0, 600)); }
  report.shaders[slug] = r;
}
await writeFile(OUT + "/report.json", JSON.stringify(report, null, 1) + "\n");
console.log("shaders", files.length, "failed", failed, JSON.stringify(report.tools));
process.exit(failed ? 1 : 0);
