import { z } from "zod";

export const DEMOS = ["dda","jump","greedy","ao","erosion","ocean","noise","fbm","wfc","gjk","rollback","navmesh","lookahead","sparse-set","brdf","tree","timestep","btree","xpbd","poisson","ccd","csm","skinning","boids","morton","octa","mcubes","frustum","tonemap","ssao","bloom","snapinterp","spring","fluid","goap","worley","fabrik","dualcontour","utility","flowfield","spatialhash","dqs","motionmatch","clipmap","prediction","visbuffer","htn","pom","kawase","restir","indirect","ssr","sap","impostor","gerstner","lsystem","jps","triplanar","cave","delaunay","spheretrace","orca","sdftext","shadowcast","fxaa","catmullrom","sat","slerp","twobone","msquares","floodlight","inertia","quickhull","mcts","palette","toi","earclip","islands","vcache","shirradiance","pcss","slotmap","raytri","pcg","oklab","spsc","bc1","motionblur","bokeh","ptframes","tangents","revz","oit","jfa","decal","blendspace","ltc","vsm","alphahash","morph","steering","lut","heightfog","fuzzy","additive","changeticks","fsm","hbwang","contactshadow","specaa","dither","hextile","aimik","doppler","dirtyxform","safetymap","surfnets","epa","bitpack","godrays","rootmotion","aabbsweep","autoexpo","splitsum","clocksync","easing","prsky","boxproj","deadzone","softpart","kdbush","flowmap","curlnoise","alias","widelines","bumparena","hpa","bilup","slab","halfedge","shapematch","swingtwist","speculative","graphcolour","oblique","tetprobe","normaloffset","symplectic","fnvhash","sss","cmdqueue","froxelfog","hfwater","polymass","trivox","catmark","oneeuro","dbmsg","cubeshadow","mpmc","biquad","freeverb","vvoice","bresenham","nineslice","spd","bsp","halton","matcap","polyoffset","lightfalloff","rdp","chaikin","decasteljau","kuwahara","barywire","timewheel","deferred","fallsand","crossfade","segdist","polyclip","agx","grayscott","alphabeta","halffloat","vdbtree","retarget","lensflare","overdraw","corridor","ballistic","swisstable","rnmblend","caveculling","cubicspline","smaa","vhacd","uvatlas","flip","winding","mpr","loopsub","alphacov","surfsample","shadowidx"] as const;
export const DOMAINS = ["voxels","rendering","lighting","atmosphere","water","terrain","vegetation","geometry","procedural","physics","audio","networking","ecs","ai","animation","tooling","gameplay","camera","ui","engine"] as const;
const id = z.string().regex(/^[a-z]+\.[a-z0-9]+(?:-[a-z0-9]+)*$/, "id must look like domain.slug-words");
const sha40 = z.string().regex(/^[0-9a-f]{40}$/, "commit must be a full 40-character SHA");

export const CodeRef = z.object({
  kind: z.literal("code"),
  repo: z.string().regex(/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/),
  commit: sha40,
  path: z.string().min(1),
  lines: z.tuple([z.number().int().positive(), z.number().int().positive()]).refine(([a, b]) => b >= a, "lines end must be >= start"),
  sha256: z.string().regex(/^[0-9a-f]{64}$/),
  licence: z.string().min(1),
  note: z.string().min(1).max(300),
}).strict();
export const DocRef = z.object({ kind: z.literal("doc"), title: z.string().min(3).max(200), url: z.string().url().startsWith("http") }).strict();
export const Reference = z.discriminatedUnion("kind", [CodeRef, DocRef]);

// One implementation of the card's technique in one repository. A card can list several from different codebases;
// the compare view lines them up. The card's own references count as the registry's implementation.
export const Implementation = z.object({
  id: z.string().regex(/^[a-z0-9][a-z0-9.-]*[a-z0-9]$/), variant: z.string().min(3).max(120), repo: z.string().regex(/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/), commit: sha40,
  tech: z.string().min(1).max(80), licence: z.string().min(1), summary: z.string().min(10).max(400),
  approach: z.string().min(10).optional(), cost: z.string().optional(), risks: z.string().optional(),
  /** where we learned this implementation exists; the upstream repo is the real source */
  discovered_via: z.object({ name: z.string(), url: z.string().url() }).strict().optional(),
  archived: z.boolean().optional(),
  references: z.array(CodeRef).min(1),
}).strict();

export const SECTIONS = ["Inputs and assumptions","Reference mechanism","Data contract","Implementation sequence","Pitfalls and failure modes","Performance notes","Test vectors","Alternatives"] as const;

export const CardFrontMatter = z.object({
  id,
  title: z.string().min(3).max(80),
  summary: z.string().min(20).max(240),
  domain: z.enum(DOMAINS),
  tags: z.array(z.string().regex(/^[a-z0-9-]+$/)).min(1).max(10),
  status: z.enum(["draft","reviewed","verified-by-use"]),
  references: z.array(Reference).min(1).refine((r) => r.some((x) => x.kind === "code"), "a card needs at least one pinned code reference"),
  related: z.array(id).default([]),
  provenance: z.object({ author: z.enum(["human","agent"]), agent: z.string().optional(), written: z.string(), review: z.enum(["unreviewed","human-reviewed","agent-reviewed"]), seed: z.string().optional() }).strict(),
  diagram: z.object({ file: z.string().regex(/^[a-z0-9.-]+\.svg$/), alt: z.string().min(40).max(600) }).strict().optional(),
  demo: z.object({ id: z.enum(DEMOS), animated: z.boolean() }).strict().optional(),
  updated: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  stale: z.boolean().optional(),
  /** true while the technique render is still to be made; the diagram stands in for it */
  render_pending: z.boolean().optional(),
  implementations: z.array(Implementation).optional(),
  discovered_via: z.object({ name: z.string(), url: z.string().url() }).strict().optional(),
  /** What an integration of this technique must leave alone: neighbouring systems, data and behaviour outside its scope. Shown on the card and carried into briefs, baskets and setup prompts. */
  leave_alone: z.array(z.string().min(12).max(240).refine((x) => !/\n/.test(x), "one line per rule")).max(6).optional(),
}).strict();
export type CardFrontMatter = z.infer<typeof CardFrontMatter>;

export const Pack = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/), title: z.string().min(3), summary: z.string().min(10),
  cards: z.array(id).min(2), order_of_work: z.array(z.string()).min(1),
}).strict();

// A goal names something a developer wants to build and points at the cards and packs that get them there.
export const Goal = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/), title: z.string().min(8).max(120), summary: z.string().min(10).max(600),
  cards: z.array(id).min(1), packs: z.array(z.string()).default([]),
}).strict();
export type Goal = z.infer<typeof Goal>;
export type Pack = z.infer<typeof Pack>;

export const cardJsonSchema = () => z.toJSONSchema(CardFrontMatter, { target: "draft-2020-12", io: "input" });
export const packJsonSchema = () => z.toJSONSchema(Pack, { target: "draft-2020-12" });
