// Side-by-side compare: every implementation of a card's technique. The card's own references count as the registry's
// implementation unless they are exactly the lead imported implementation (cards written from an implementation cite its lines).
export interface ImplView { id: string; variant: string; repo: string; repos: string[]; commit: string; tech: string; licence: string; summary: string; approach: string | null; cost: string | null; risks: string | null; files: { path: string; lines: [number, number]; url: string; note: string }[]; discovered_via: { name: string; url: string } | null; archived: boolean; registry: boolean; }
const link = (r: any) => "https://github.com/" + r.repo + "/blob/" + r.commit + "/" + r.path + "#L" + r.lines[0] + "-L" + r.lines[1];
const ext = (p: string) => (p.split(".").pop() ?? "").toLowerCase();
const LANG: Record<string, string> = { rs: "Rust", cpp: "C++", cc: "C++", h: "C/C++", hpp: "C++", c: "C", cs: "C#", js: "JavaScript", mjs: "JavaScript", ts: "TypeScript", tsx: "TypeScript", py: "Python", go: "Go", glsl: "GLSL", hlsl: "HLSL", wgsl: "WGSL", metal: "Metal", comp: "GLSL", frag: "GLSL", vert: "GLSL", compute: "HLSL", gd: "GDScript", lua: "Lua", java: "Java", kt: "Kotlin", swift: "Swift", zig: "Zig", odin: "Odin", slang: "Slang" };
export function implementationsOf(card: any): ImplView[] {
  const imported: any[] = card.implementations ?? [];
  const own = (card.references ?? []).filter((r: any) => r.kind === "code");
  const leadKeys = new Set((imported[0]?.references ?? []).map((r: any) => r.repo + "@" + r.commit + ":" + r.path + "#" + r.lines.join("-")));
  const ownIsLead = own.length > 0 && own.every((r: any) => leadKeys.has(r.repo + "@" + r.commit + ":" + r.path + "#" + r.lines.join("-")));
  const out: ImplView[] = [];
  if (own.length && !ownIsLead) {
    const repos = [...new Set(own.map((r: any) => r.repo))] as string[];
    const langs = [...new Set(own.map((r: any) => LANG[ext(r.path)] ?? ext(r.path).toUpperCase()))].filter(Boolean);
    out.push({ id: "registry", variant: "Registry card", repo: repos[0], repos, commit: own[0].commit, tech: langs.join(", "), licence: [...new Set(own.map((r: any) => r.licence))].join(", "), summary: card.summary, approach: card.sections?.["Reference mechanism"] ?? null, cost: card.sections?.["Performance notes"] ?? null, risks: card.sections?.["Pitfalls and failure modes"] ?? null, files: own.map((r: any) => ({ path: r.repo + "/" + r.path, lines: r.lines, url: link(r), note: r.note })), discovered_via: null, archived: false, registry: true });
  }
  for (const i of imported) out.push({ id: i.id, variant: i.variant, repo: i.repo, repos: [i.repo], commit: i.commit, tech: i.tech, licence: i.licence, summary: i.summary, approach: i.approach ?? null, cost: i.cost ?? null, risks: i.risks ?? null, files: i.references.map((r: any) => ({ path: r.path, lines: r.lines, url: link(r), note: r.note })), discovered_via: i.discovered_via ?? null, archived: !!i.archived, registry: false });
  return out;
}
export const COMPARE_DIMENSIONS = ["variant", "repo", "tech", "licence", "summary", "approach", "cost", "risks", "files"] as const;
