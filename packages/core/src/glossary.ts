// Expanded vocabulary: a glossary of game development terms, separate from the 22 diagnostic concepts used for
// plain-language search matching. Curated in content/vocabulary/glossary.json and content/pipeline/pipeline.json.
import { z } from "zod";

export const GLOSSARY_CATEGORIES = [
  ["design", "Game design"], ["level", "Level design"], ["systems", "Systems and economy"], ["narrative", "Narrative"],
  ["rendering", "Rendering and graphics"], ["shaders", "Shaders"], ["animation", "Animation"], ["physics", "Physics"],
  ["audio", "Audio"], ["networking", "Networking and multiplayer"], ["engine", "Engine architecture"], ["tools", "Tools and pipelines"],
  ["production", "Production"], ["qa", "QA and testing"], ["liveops", "Live ops and monetisation"], ["platforms", "Platforms and certification"],
  ["accessibility", "Accessibility"], ["ai", "AI and procedural generation"], ["voxels", "Voxels"],
] as const;
const catIds = GLOSSARY_CATEGORIES.map((c) => c[0]) as unknown as [string, ...string[]];
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const cardId = z.string().regex(/^[a-z0-9]+\.[a-z0-9]+(?:-[a-z0-9]+)*$/);

export const GlossaryTerm = z.object({
  id: slug, term: z.string().min(1).max(60), category: z.enum(catIds),
  definition: z.string().min(30).max(600), related: z.array(slug).default([]), cards: z.array(cardId).default([]),
  concept: z.string().optional(), aliases: z.array(z.string()).optional(),
}).strict();
export type GlossaryTerm = z.infer<typeof GlossaryTerm>;
export const GlossaryFile = z.object({ version: z.literal(1), terms: z.array(GlossaryTerm).min(1) }).strict();

type Err = { file: string; code: string; field?: string; message: string };
const norm = (s: string) => s.toLowerCase().replace(/\(.*?\)/g, "").replace(/[^a-z0-9]+/g, " ").trim();

export function validateGlossary(data: unknown, cardIds: Set<string>, conceptIds: Set<string>, file = "content/vocabulary/glossary.json") {
  const errors: Err[] = [];
  const r = GlossaryFile.safeParse(data);
  if (!r.success) { for (const i of r.error.issues) errors.push({ file, code: "E_SCHEMA", field: i.path.join("."), message: i.message }); return { terms: [] as GlossaryTerm[], errors }; }
  const ids = new Set<string>(), names = new Map<string, string>();
  for (const t of r.data.terms) {
    if (ids.has(t.id)) errors.push({ file, code: "E_DUPLICATE_ID", field: t.id, message: "duplicate term id " + t.id }); ids.add(t.id);
    const n = norm(t.term); if (names.has(n)) errors.push({ file, code: "E_DUPLICATE_TERM", field: t.id, message: `duplicate term "${t.term}" (also ${names.get(n)})` }); names.set(n, t.id);
  }
  for (const t of r.data.terms) {
    for (const x of t.related) { if (!ids.has(x)) errors.push({ file, code: "E_RELATED", field: t.id, message: "unknown related term " + x }); if (x === t.id) errors.push({ file, code: "E_RELATED", field: t.id, message: "term relates to itself" }); }
    for (const c of t.cards) if (!cardIds.has(c)) errors.push({ file, code: "E_CARD", field: t.id, message: "unknown card " + c });
    if (t.concept && !conceptIds.has(t.concept)) errors.push({ file, code: "E_CONCEPT", field: t.id, message: "unknown concept " + t.concept });
  }
  // every diagnostic concept is represented once in the glossary (merged, not duplicated)
  const linked = r.data.terms.map((t) => t.concept).filter(Boolean) as string[];
  for (const c of conceptIds) if (linked.filter((x) => x === c).length !== 1) errors.push({ file, code: "E_CONCEPT_MERGE", field: c, message: "concept must appear exactly once in the glossary" });
  if (conceptIds.size && new Set(linked).size !== linked.length) errors.push({ file, code: "E_CONCEPT_MERGE", message: "a concept is linked twice" });
  const used = new Set(r.data.terms.map((t) => t.category));
  for (const c of catIds) if (!used.has(c)) errors.push({ file, code: "E_CATEGORY", field: c, message: "category has no terms" });
  return { terms: r.data.terms, errors };
}

const strs = z.array(z.string().min(2)).min(1);
const Phase = z.object({ id: slug, name: z.string().min(2), short: z.string().min(5), purpose: z.string().min(40), outputs: strs, exit: strs, roles: strs, gdd: z.array(slug), terms: z.array(slug), cards: z.array(cardId) }).strict();
const Track = z.object({ id: slug, name: z.string(), summary: z.string(), steps: z.array(z.object({ name: z.string(), does: z.string(), output: z.string() }).strict()).min(3), terms: z.array(slug), cards: z.array(cardId), gdd: z.array(slug) }).strict();
export const PipelineFile = z.object({
  version: z.literal(1), phases: z.array(Phase).min(8), tracks: z.array(Track).min(4),
  variants: z.array(z.object({ id: slug, name: z.string(), points: strs }).strict()),
  roles: z.array(z.object({ name: z.string(), does: z.string() }).strict()),
}).strict();

export function validatePipeline(data: unknown, termIds: Set<string>, cardIds: Set<string>, gddIds: Set<string>, file = "content/pipeline/pipeline.json") {
  const errors: Err[] = [];
  const r = PipelineFile.safeParse(data);
  if (!r.success) { for (const i of r.error.issues) errors.push({ file, code: "E_SCHEMA", field: i.path.join("."), message: i.message }); return { errors }; }
  const seen = new Set<string>();
  for (const p of [...r.data.phases, ...r.data.tracks]) {
    if (seen.has(p.id)) errors.push({ file, code: "E_DUPLICATE_ID", field: p.id, message: "duplicate id " + p.id }); seen.add(p.id);
    for (const t of p.terms) if (termIds.size && !termIds.has(t)) errors.push({ file, code: "E_TERM", field: p.id, message: "unknown term " + t });
    for (const c of p.cards) if (!cardIds.has(c)) errors.push({ file, code: "E_CARD", field: p.id, message: "unknown card " + c });
    for (const g of p.gdd) if (gddIds.size && !gddIds.has(g)) errors.push({ file, code: "E_GDD_SECTION", field: p.id, message: "unknown GDD section " + g });
  }
  return { errors };
}
