// Shader gallery entries and vetted agent skills: schemas, loaders and checks.
import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import { parse as parseYaml } from "yaml";
import type { CardError } from "./cards.ts";

export const PERMISSIVE = ["MIT", "Apache-2.0", "BSD-2-Clause", "BSD-3-Clause", "ISC", "CC0-1.0", "Unlicense", "CC-BY-4.0", "Zlib"] as const;
export const LANGS = ["slang", "wgsl", "hlsl", "msl", "glsl"] as const;
const EXT: Record<(typeof LANGS)[number], string> = { slang: "slang", wgsl: "wgsl", hlsl: "hlsl", msl: "metal", glsl: "glsl" };
const sha40 = z.string().regex(/^[0-9a-f]{40}$/);
export const Credit = z.union([
  z.object({ author: z.string().min(2), source: z.literal("original") }).strict(),
  z.object({ author: z.string().min(2), source: z.literal("adapted"), repo: z.string().regex(/^[\w.-]+\/[\w.-]+$/), commit: sha40, path: z.string().min(1), licence: z.enum(PERMISSIVE), url: z.string().url(), changes: z.string().min(10) }).strict(),
]);
export const ShaderMeta = z.object({
  id: z.string().regex(/^shader\.[a-z0-9-]+$/), title: z.string().min(3).max(80), summary: z.string().min(20).max(200),
  techniques: z.array(z.string().regex(/^[a-z0-9-]+$/)).min(1).max(6), related: z.array(z.string()).max(8), animated: z.boolean(),
  licence: z.enum(PERMISSIVE), credit: Credit, note: z.string().min(120).max(1500),
}).strict();
export type ShaderMeta = z.infer<typeof ShaderMeta>;
export interface Shader extends ShaderMeta { slug: string; sources: Record<string, string>; glsl_es: string; compile: Record<string, string>; tools: Record<string, string | null>; }

export async function loadShaders(cardIds: Set<string>, root = "content/shaders") {
  const errors: CardError[] = []; const shaders: Shader[] = [];
  const files = (await readdir(root).catch(() => [] as string[])).filter((f) => f.endsWith(".slang")).sort();
  let report: any = {}; try { report = JSON.parse(await readFile(root + "/out/report.json", "utf8")); } catch { if (files.length) errors.push({ file: root + "/out/report.json", code: "E_SHADER_REPORT", message: "missing compile report; run node scripts/shaders.ts" }); }
  for (const f of files) {
    const file = path.join(root, f), slug = f.replace(/\.slang$/, ""); const add = (code: string, message: string, field?: string) => errors.push({ file, code, field, message });
    const raw = await readFile(file, "utf8"); const m = raw.match(/^\/\*---\n([\s\S]*?)\n---\*\/\n([\s\S]*)$/);
    if (!m) { add("E_SHADER_HEADER", "file must start with a /*--- YAML ---*/ header"); continue; }
    const p = ShaderMeta.safeParse(parseYaml(m[1]));
    if (!p.success) { for (const i of p.error.issues) add("E_SHADER_SCHEMA", i.message, i.path.join(".")); continue; }
    const meta = p.data;
    if (meta.id !== "shader." + slug) add("E_SHADER_ID", "id must be shader." + slug, "id");
    for (const r of meta.related) if (!cardIds.has(r)) add("E_SHADER_RELATED", "unknown card " + r, "related");
    if (meta.credit.source === "adapted" && meta.licence !== meta.credit.licence) add("E_SHADER_LICENCE", "an adapted shader keeps its source licence", "licence");
    const sources: Record<string, string> = {}; const rep = report.shaders?.[slug];
    for (const l of LANGS) { try { sources[l] = await readFile(path.join(root, "out", slug + "." + EXT[l]), "utf8"); } catch { add("E_SHADER_LANG_MISSING", "no " + l + " output; run node scripts/shaders.ts", l); } }
    let glsl_es = ""; try { glsl_es = await readFile(path.join(root, "out", slug + ".es.glsl"), "utf8"); } catch { add("E_SHADER_LANG_MISSING", "no GLSL ES output", "glsl_es"); }
    if (!rep) add("E_SHADER_UNCHECKED", "not in the compile report");
    else {
      if (sources.slang && rep.source_sha256 !== createHash("sha256").update(sources.slang).digest("hex")) add("E_SHADER_STALE", "outputs are older than the source; run node scripts/shaders.ts");
      if (sources.slang && !sources.slang.includes(m[2].trim().slice(0, 200))) add("E_SHADER_STALE", "assembled source does not match the shader file; run node scripts/shaders.ts");
      for (const k of ["slang", "wgsl", "hlsl", "glsl", "glsl_es"]) if (!String(rep[k] ?? "").startsWith("compiled") && !String(rep[k] ?? "").startsWith("validated")) add("E_SHADER_COMPILE", k + ": " + String(rep[k] ?? "not checked").slice(0, 300), k);
      if (!String(rep.metal ?? "").startsWith("compiled") && process.env.ALLOW_UNCHECKED_METAL !== "1") add("E_SHADER_COMPILE", "msl: " + (rep.metal ?? "not checked") + " (run scripts/shaders-metal.sh on macOS)", "msl");
    }
    const compile = rep ? { slang: rep.slang, wgsl: rep.wgsl, hlsl: rep.hlsl, msl: rep.metal, glsl: rep.glsl, glsl_es: rep.glsl_es } : {};
    shaders.push({ ...meta, slug, sources, glsl_es, compile, tools: report.tools ?? {} });
  }
  return { shaders, errors };
}

// ---------- agent skills ----------
export const Skill = z.object({
  id: z.string().regex(/^[a-z0-9-]+\/[a-z0-9-]+$/), name: z.string().min(2), summary: z.string().min(20).max(300),
  kind: z.enum(["third-party", "first-party"]),
  source: z.object({ repo: z.string().regex(/^[\w.-]+\/[\w.-]+$/), commit: sha40, path: z.string().min(1), url: z.string().url() }).strict(),
  licence: z.enum(PERMISSIVE), maintainer: z.string().min(2), stars: z.number().int().nonnegative().optional(), last_push: z.string().optional(),
  reviewed: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), safety: z.string().min(40), install: z.array(z.object({ label: z.string(), command: z.string() }).strict()).min(1),
  cards: z.array(z.string()).default([]), shaders: z.array(z.string()).default([]),
}).strict();
export type Skill = z.infer<typeof Skill>;
export const Rejected = z.object({ name: z.string(), url: z.string().url(), reason: z.string().min(20), reviewed: z.string() }).strict();
export async function loadSkills(cardIds: Set<string>, shaderIds: Set<string>, file = "content/skills/skills.yaml") {
  const errors: CardError[] = []; let data: any;
  let text: string; try { text = await readFile(file, "utf8"); } catch { return { skills: [] as Skill[], rejected: [] as any[], errors }; }
  try { data = parseYaml(text); } catch (e) { errors.push({ file, code: "E_SKILL_YAML", message: String(e).slice(0, 300) }); return { skills: [] as Skill[], rejected: [] as any[], errors }; }
  const skills: Skill[] = [];
  for (const [i, s] of (data.skills ?? []).entries()) {
    const p = Skill.safeParse(s); if (!p.success) { for (const x of p.error.issues) errors.push({ file, code: "E_SKILL_SCHEMA", field: "skills[" + i + "]." + x.path.join("."), message: x.message }); continue; }
    for (const c of p.data.cards) if (!cardIds.has(c)) errors.push({ file, code: "E_SKILL_CARD", field: p.data.id, message: "unknown card " + c });
    for (const c of p.data.shaders) if (!shaderIds.has(c)) errors.push({ file, code: "E_SKILL_SHADER", field: p.data.id, message: "unknown shader " + c });
    for (const ins of p.data.install) if (/curl[^|]*\|\s*(ba|z)?sh|wget[^|]*\|\s*(ba|z)?sh|iex|Invoke-Expression/i.test(ins.command)) errors.push({ file, code: "E_SKILL_UNSAFE_INSTALL", field: p.data.id, message: "install snippets must not pipe remote scripts into a shell" });
    skills.push(p.data);
  }
  const rejected = (data.rejected ?? []).filter((r: any) => Rejected.safeParse(r).success);
  return { skills, rejected, errors };
}
