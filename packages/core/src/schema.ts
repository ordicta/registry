import { z } from "zod";

export const DEMOS = ["dda","greedy","ao","erosion","ocean","noise","fbm","wfc","gjk","rollback","navmesh","lookahead","sparse-set","brdf","tree","timestep","btree","xpbd","poisson","ccd","csm","skinning","boids","morton","octa","mcubes","frustum","tonemap","ssao","bloom","snapinterp","spring","fluid","goap","worley","fabrik","dualcontour","utility","flowfield","spatialhash","dqs","motionmatch","clipmap","prediction","visbuffer","htn","pom","kawase","restir","indirect","ssr","sap","impostor","gerstner","lsystem","jps","triplanar","cave","delaunay","spheretrace","orca","sdftext","shadowcast","fxaa","catmullrom","sat","slerp","twobone","msquares","floodlight","inertia","quickhull","mcts","palette","toi","earclip","islands","vcache","shirradiance","pcss"] as const;
export const DOMAINS = ["voxels","rendering","lighting","atmosphere","water","terrain","vegetation","geometry","procedural","physics","audio","networking","ecs","ai","animation","tooling"] as const;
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
}).strict();
export type CardFrontMatter = z.infer<typeof CardFrontMatter>;

export const Pack = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/), title: z.string().min(3), summary: z.string().min(10),
  cards: z.array(id).min(2), order_of_work: z.array(z.string()).min(1),
}).strict();
export type Pack = z.infer<typeof Pack>;

export const cardJsonSchema = () => z.toJSONSchema(CardFrontMatter, { target: "draft-2020-12", io: "input" });
export const packJsonSchema = () => z.toJSONSchema(Pack, { target: "draft-2020-12" });
