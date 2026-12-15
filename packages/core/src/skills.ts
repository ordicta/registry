// Vetted agent skills: schema, loader and checks. Skills are linked and pinned, never copied into this repository.
import { readFile } from "node:fs/promises";
import { z } from "zod";
import { parse as parseYaml } from "yaml";
import type { CardError } from "./cards.ts";
import { ENGINES, SKILL_FORMATS, MIN_STARS } from "./skills-view.ts";

// OSI-approved licences we accept for a listed skill.
export const OSI = ["MIT", "Apache-2.0", "BSD-2-Clause", "BSD-3-Clause", "ISC", "Zlib", "MPL-2.0", "Unlicense"] as const;
const sha40 = z.string().regex(/^[0-9a-f]{40}$/);
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
export const Skill = z.object({
  id: z.string().regex(/^[a-z0-9-]+\/[a-z0-9-]+$/), name: z.string().min(2), summary: z.string().min(20).max(300),
  description: z.string().min(80).max(1200).optional(),
  kind: z.enum(["third-party", "first-party"]), format: z.enum(SKILL_FORMATS), engines: z.array(z.enum(ENGINES)).min(1),
  source: z.object({ repo: z.string().regex(/^[\w.-]+\/[\w.-]+$/), commit: sha40, path: z.string().min(1), url: z.string().url() }).strict(),
  licence: z.enum(OSI), maintainer: z.string().min(2), stars: z.number().int().nonnegative().optional(), last_push: date.optional(),
  reviewed: date, safety: z.string().min(40),
  audit: z.object({ files: z.number().int().positive().optional(), scripts: z.string().min(4), permissions: z.string().min(4) }).strict(),
  install: z.array(z.object({ label: z.string(), command: z.string() }).strict()).min(1),
  cards: z.array(z.string()).default([]), shaders: z.array(z.string()).default([]),
}).strict();
export type Skill = z.infer<typeof Skill>;
export const Rejected = z.object({ name: z.string(), url: z.string().url(), reason: z.string().min(20), reviewed: z.string() }).strict();

// Install snippets must never pipe a download into a shell or run an unpinned package fetched at run time.
export const UNSAFE_INSTALL = /curl[^|]*\|\s*(sudo\s+)?(ba|z)?sh|wget[^|]*\|\s*(sudo\s+)?(ba|z)?sh|\biex\b|Invoke-Expression|npx\s+(-y|--yes)\b|pip\s+install\s+(?![^\n]*==)[\w-]+\s*$/i;

export function checkSkill(s: Skill, file: string, cardIds: Set<string>, shaderIds: Set<string>) {
  const errors: CardError[] = []; const add = (code: string, message: string) => errors.push({ file, code, field: s.id, message });
  for (const c of s.cards) if (!cardIds.has(c)) add("E_SKILL_CARD", "unknown card " + c);
  for (const c of s.shaders) if (!shaderIds.has(c)) add("E_SKILL_SHADER", "unknown shader " + c);
  for (const ins of s.install) if (UNSAFE_INSTALL.test(ins.command)) add("E_SKILL_UNSAFE_INSTALL", "install snippets must not pipe remote scripts into a shell or run unpinned packages");
  const short = s.source.commit.slice(0, 12);
  if (!s.install.some((i) => i.command.includes(short))) add("E_SKILL_UNPINNED", "at least one install snippet must check out the reviewed commit " + short);
  if (!s.source.url.includes(s.source.commit)) add("E_SKILL_URL", "source.url must point at the pinned commit");
  if (s.kind === "third-party" && (s.stars ?? 0) < MIN_STARS) add("E_SKILL_POPULARITY", "third-party skills need at least " + MIN_STARS + " GitHub stars");
  if (s.kind === "third-party" && !s.last_push) add("E_SKILL_LAST_PUSH", "record the repository's last push date");
  return errors;
}

export async function loadSkills(cardIds: Set<string>, shaderIds: Set<string>, file = "content/skills/skills.yaml") {
  const errors: CardError[] = []; let data: any;
  let text: string; try { text = await readFile(file, "utf8"); } catch { return { skills: [] as Skill[], rejected: [] as any[], errors }; }
  try { data = parseYaml(text); } catch (e) { errors.push({ file, code: "E_SKILL_YAML", message: String(e).slice(0, 300) }); return { skills: [] as Skill[], rejected: [] as any[], errors }; }
  const skills: Skill[] = []; const seen = new Set<string>();
  for (const [i, s] of (data.skills ?? []).entries()) {
    const p = Skill.safeParse(s); if (!p.success) { for (const x of p.error.issues) errors.push({ file, code: "E_SKILL_SCHEMA", field: "skills[" + i + "]." + x.path.join("."), message: x.message }); continue; }
    if (seen.has(p.data.id)) errors.push({ file, code: "E_SKILL_DUPLICATE", field: p.data.id, message: "duplicate skill id" }); seen.add(p.data.id);
    errors.push(...checkSkill(p.data, file, cardIds, shaderIds));
    skills.push(p.data);
  }
  const rejected = [];
  for (const [i, r] of (data.rejected ?? []).entries()) { const p = Rejected.safeParse(r); if (p.success) rejected.push(p.data); else errors.push({ file, code: "E_SKILL_REJECTED_SCHEMA", field: "rejected[" + i + "]", message: p.error.issues[0]?.message ?? "invalid" }); }
  return { skills, rejected, errors };
}
