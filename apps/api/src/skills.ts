// Agent skills: reviewed, pinned third-party skills for game development. Data is bundled at build time.
import { SKILLS, REJECTED_SKILLS } from "./generated/skills.ts";
import { searchSkills, skillMarkdown, ENGINES, ENGINE_LABELS, SKILL_FORMATS, type SkillView } from "../../../packages/core/src/skills-view.ts";
import { ApiError } from "./index.ts";

const all = SKILLS as unknown as SkillView[];
export const skillCount = () => all.length;
// full=1 returns every field of each skill (the web page uses it to filter without one request per skill).
export function listSkills(a: { q?: string; engine?: string; card?: string; format?: string; limit?: number | string; full?: string } = {}) {
  if (a.engine && !(ENGINES as readonly string[]).includes(a.engine)) throw new ApiError(400, "E_BAD_ENGINE", "engine must be one of " + ENGINES.join(", "), { allowed: ENGINES });
  if (a.format && !(SKILL_FORMATS as readonly string[]).includes(a.format)) throw new ApiError(400, "E_BAD_FORMAT", "format must be one of " + SKILL_FORMATS.join(", "));
  const found = searchSkills(all, a);
  const items = a.full === "1" ? found : found.map((s) => ({ id: s.id, name: s.name, summary: s.summary, format: s.format, engines: s.engines, licence: s.licence, maintainer: s.maintainer, stars: s.stars, reviewed: s.reviewed, commit: s.source.commit, links: s.links }));
  return { items, engines: ENGINES.map((e) => ({ id: e, label: ENGINE_LABELS[e], skills: all.filter((s) => s.engines.includes(e)).length })).filter((e) => e.skills), rejected: REJECTED_SKILLS, how_we_review: "https://github.com/ordicta/registry/blob/main/docs/skills.md", untrusted_content: true };
}
export function getSkill(id: string) {
  const s = all.find((x) => x.id === id);
  if (!s) throw new ApiError(404, "E_SKILL_NOT_FOUND", "no skill with id " + id);
  return { ...s, untrusted_content: true };
}
export const getSkillMarkdown = (id: string, base: string) => skillMarkdown(getSkill(id), base);
export const allSkills = () => all;
