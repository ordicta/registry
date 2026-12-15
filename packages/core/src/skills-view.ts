// Agent skills: engine list, the public view of a skill, and search. No Node imports, so the Worker and the web app can use it.
export const ENGINES = ["engine-neutral", "godot", "unity", "unreal", "bevy", "threejs", "phaser", "pixijs", "roblox", "defold", "love2d", "pygame", "ebitengine", "blender", "webgl", "p5js"] as const;
export type Engine = (typeof ENGINES)[number];
export const ENGINE_LABELS: Record<Engine, string> = { "engine-neutral": "Any engine", godot: "Godot", unity: "Unity", unreal: "Unreal", bevy: "Bevy", threejs: "three.js", phaser: "Phaser", pixijs: "PixiJS", roblox: "Roblox", defold: "Defold", love2d: "LÖVE", pygame: "pygame", ebitengine: "Ebitengine", blender: "Blender", webgl: "WebGL / Shadertoy", p5js: "p5.js" };
export const SKILL_FORMATS = ["skill", "pack", "mcp-server"] as const;
// The fewest GitHub stars a third-party skill needs before we list it.
export const MIN_STARS = 500;

export interface SkillView {
  id: string; name: string; summary: string; description?: string; kind: string; format: string; engines: string[];
  source: { repo: string; commit: string; path: string; url: string }; licence: string; maintainer: string; stars?: number; last_push?: string;
  reviewed: string; safety: string; audit: { files?: number; scripts: string; permissions: string }; install: { label: string; command: string }[];
  cards: { id: string; title: string }[]; shaders: string[]; links: { page: string; json: string };
}
export interface RejectedView { name: string; url: string; reason: string; reviewed: string }

// One skill as the API, the web app and llms.txt show it. Card ids are resolved to titles.
export function skillView(s: any, titleOf: (id: string) => string | undefined): SkillView {
  return { id: s.id, name: s.name, summary: s.summary, ...(s.description ? { description: s.description } : {}), kind: s.kind, format: s.format, engines: s.engines, source: s.source, licence: s.licence, maintainer: s.maintainer,
    ...(s.stars != null ? { stars: s.stars } : {}), ...(s.last_push ? { last_push: s.last_push } : {}), reviewed: s.reviewed, safety: s.safety, audit: s.audit, install: s.install,
    cards: (s.cards ?? []).map((id: string) => ({ id, title: titleOf(id) ?? id })), shaders: s.shaders ?? [], links: { page: "/skills/" + s.id, json: "/v1/skills/" + s.id } };
}

const words = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9.+ -]+/g, " ").split(/[\s-]+/).filter((w) => w.length > 1);
// Keyword search with a stable order: score, then stars, then id. With no query, packs come first. Filters: engine, card, format.
export function searchSkills(all: SkillView[], a: { q?: string; engine?: string; card?: string; format?: string; limit?: number | string } = {}) {
  const limit = Math.min(Math.max(Number(a.limit) || 50, 1), 200);
  const terms = words(String(a.q ?? "").slice(0, 200));
  const scored = all.filter((s) => (!a.engine || s.engines.includes(a.engine)) && (!a.card || s.cards.some((c) => c.id === a.card)) && (!a.format || s.format === a.format)).map((s) => {
    if (!terms.length) return { s, score: s.format === "pack" ? 2 : 1 };
    const fields: [string, number][] = [[s.name + " " + s.id, 6], [s.engines.map((e) => e + " " + (ENGINE_LABELS as any)[e]).join(" "), 5], [s.summary, 3], [s.cards.map((c) => c.title + " " + c.id).join(" "), 2], [(s.description ?? "") + " " + s.maintainer, 1]];
    let score = 0, hit = 0;
    for (const t of terms) { let best = 0; for (const [f, w] of fields) { const ws = words(f); if (ws.includes(t)) best = Math.max(best, w); else if (ws.some((x) => x.startsWith(t) && t.length >= 3)) best = Math.max(best, w / 2); } if (best) hit++; score += best; }
    return { s, score: hit ? score * hit / terms.length : 0 };
  }).filter((x) => x.score > 0);
  scored.sort((x, y) => y.score - x.score || (y.s.stars ?? 0) - (x.s.stars ?? 0) || (x.s.id < y.s.id ? -1 : 1));
  return scored.slice(0, limit).map((x) => x.s);
}

// A skill as Markdown, for llms.txt readers and agents that prefer text.
export function skillMarkdown(s: SkillView, base = "") {
  const L = [
    "# " + s.name, "", s.description ?? s.summary, "",
    "- Engines: " + s.engines.map((e) => (ENGINE_LABELS as any)[e] ?? e).join(", "),
    "- Source: " + s.source.url + " (" + s.source.repo + " at " + s.source.commit + ")",
    "- Licence: " + s.licence + "; maintainer: " + s.maintainer + (s.stars != null ? "; " + s.stars + " GitHub stars" : "") + (s.last_push ? "; last push " + s.last_push : ""),
    "- Reviewed: " + s.reviewed + (s.audit.files ? " (" + s.audit.files + (s.audit.files === 1 ? " file read)" : " files read)") : ""),
    "- Scripts: " + s.audit.scripts, "- Permissions: " + s.audit.permissions, "", "## Safety review", "", s.safety, "", "## Install (pinned)", "",
    ...s.install.flatMap((i) => [i.label + ":", "", "    " + i.command, ""]),
  ];
  if (s.cards.length) L.push("## Related cards", "", ...s.cards.map((c) => "- [" + c.title + "](" + base + "/cards/" + c.id + ".md)"), "");
  return L.join("\n");
}
