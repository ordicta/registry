// Check an asset before import. Reads a Khronos glTF Validator report and, when given, the model's own glTF JSON, then
// checks the project's requirements one at a time: scale, pivot, material slots, geometry budget, collision and
// animation. Each check says where its answer came from. Anything the inputs cannot establish is marked unknown,
// never passed. Nothing here needs the binary buffers: bounds come from the POSITION accessors' min and max, which
// the glTF 2.0 specification requires.
import { z } from "zod";

export const ASSET_CHECK_FORMAT = "subsystem-registry.asset-check.v1";
const num = z.number().finite();
const range = z.object({ min: num.optional(), max: num.optional() }).strict();
export const AssetRequirements = z.object({
  /** expected size of the tallest axis (Y in glTF) in metres; glTF's unit is the metre */
  height_m: range.optional(),
  pivot: z.enum(["bottom-centre", "centre", "any"]).default("any"),
  /** how far the origin may sit from the wanted pivot, in metres */
  pivot_tolerance_m: num.min(0).max(10).default(0.02),
  materials: z.object({ max: z.number().int().min(0).max(1000).optional(), required_names: z.array(z.string().min(1).max(80)).max(40).default([]) }).strict().default({ required_names: [] }),
  budget: z.object({ max_triangles: z.number().int().min(0).optional(), max_vertices: z.number().int().min(0).optional(), max_draw_calls: z.number().int().min(0).optional(), max_texture_px: z.number().int().min(1).max(65536).optional() }).strict().default({}),
  /** how collision is supplied: not needed, as separate meshes named by a convention, or built by the engine on import */
  collision: z.enum(["none", "named-meshes", "engine-generated"]).default("none"),
  collision_convention: z.enum(["godot", "unreal", "any"]).default("any"),
  animations: z.object({ required: z.array(z.string().min(1).max(80)).max(40).default([]), skinned: z.boolean().optional() }).strict().default({ required: [] }),
}).strict();
export type AssetRequirements = z.infer<typeof AssetRequirements>;

/** The parts of a validator report this check reads (format of the Khronos glTF Validator 2.x JSON report). */
export const ValidatorReport = z.object({
  uri: z.string().max(500).optional(),
  validatorVersion: z.string().max(60).optional(),
  issues: z.object({ numErrors: z.number().int().min(0), numWarnings: z.number().int().min(0), numInfos: z.number().int().min(0).optional(), numHints: z.number().int().min(0).optional(), messages: z.array(z.object({ code: z.string().max(120), message: z.string().max(1000), severity: z.number().int(), pointer: z.string().max(400).optional() }).passthrough()).max(2000).default([]) }).passthrough(),
  info: z.object({ version: z.string().optional(), animationCount: z.number().int().optional(), materialCount: z.number().int().optional(), hasSkins: z.boolean().optional(), hasMorphTargets: z.boolean().optional(), hasTextures: z.boolean().optional(), drawCallCount: z.number().int().optional(), totalVertexCount: z.number().int().optional(), totalTriangleCount: z.number().int().optional(), resources: z.array(z.object({ pointer: z.string().optional(), image: z.object({ width: z.number().optional(), height: z.number().optional() }).passthrough().optional() }).passthrough()).max(5000).default([]) }).passthrough().optional(),
}).passthrough();
export type ValidatorReport = z.infer<typeof ValidatorReport>;

export type CheckStatus = "pass" | "fail" | "unknown" | "info";
export interface AssetCheck { id: string; label: string; status: CheckStatus; found: string; expected: string; from: "validator report" | "glTF JSON" | "both" | "nothing"; note?: string; }

type M = number[]; // column-major 4x4, as glTF stores it
const I: M = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
const mul = (a: M, b: M): M => { const o = new Array(16).fill(0); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };
function trs(n: any): M {
  if (Array.isArray(n.matrix) && n.matrix.length === 16) return n.matrix.map(Number);
  const [tx, ty, tz] = n.translation ?? [0, 0, 0], [x, y, z, w] = n.rotation ?? [0, 0, 0, 1], [sx, sy, sz] = n.scale ?? [1, 1, 1];
  return [(1 - 2 * (y * y + z * z)) * sx, 2 * (x * y + z * w) * sx, 2 * (x * z - y * w) * sx, 0, 2 * (x * y - z * w) * sy, (1 - 2 * (x * x + z * z)) * sy, 2 * (y * z + x * w) * sy, 0, 2 * (x * z + y * w) * sz, 2 * (y * z - x * w) * sz, (1 - 2 * (x * x + y * y)) * sz, 0, tx, ty, tz, 1];
}
const apply = (m: M, p: number[]) => [0, 1, 2].map((r) => m[r] * p[0] + m[4 + r] * p[1] + m[8 + r] * p[2] + m[12 + r]);

export interface GltfFacts { bounds: { min: number[]; max: number[] } | null; skinnedBounds: boolean; meshNodes: { name: string; mesh: string }[]; materials: string[]; animations: string[]; triangles: number | null; problems: string[]; }
/** Reads what can be read from the glTF JSON alone: world-space bounds of the default scene, names, and triangle counts. */
export function gltfFacts(g: any): GltfFacts {
  const problems: string[] = []; const meshNodes: GltfFacts["meshNodes"] = [];
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity]; let skinned = false; let tris = 0, trisKnown = true;
  const nodes: any[] = Array.isArray(g?.nodes) ? g.nodes : []; const meshes: any[] = Array.isArray(g?.meshes) ? g.meshes : []; const acc: any[] = Array.isArray(g?.accessors) ? g.accessors : [];
  const scenes: any[] = Array.isArray(g?.scenes) ? g.scenes : []; const scene = scenes[typeof g?.scene === "number" ? g.scene : 0];
  if (!scene) problems.push("no scene to read");
  const seen = new Set<number>();
  const visit = (i: number, parent: M, depth: number) => {
    const n = nodes[i]; if (!n || seen.has(i) || depth > 256) { if (seen.has(i)) problems.push("node " + i + " is reached twice"); return; } seen.add(i);
    const m = mul(parent, trs(n));
    if (typeof n.mesh === "number" && meshes[n.mesh]) {
      const mesh = meshes[n.mesh]; meshNodes.push({ name: String(n.name ?? ""), mesh: String(mesh.name ?? "") }); const isSkinned = typeof n.skin === "number"; if (isSkinned) skinned = true;
      // the spec says a skinned mesh ignores its own node's transform; its bind-pose positions are used as they are
      const pm = isSkinned ? I : m;
      for (const p of mesh.primitives ?? []) {
        const a = acc[p.attributes?.POSITION];
        if (a && Array.isArray(a.min) && Array.isArray(a.max)) { for (let c = 0; c < 8; c++) { const w = apply(pm, [c & 1 ? a.max[0] : a.min[0], c & 2 ? a.max[1] : a.min[1], c & 4 ? a.max[2] : a.min[2]]); for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], w[k]); hi[k] = Math.max(hi[k], w[k]); } } }
        else problems.push("a primitive in mesh " + n.mesh + " has no POSITION min and max");
        const mode = p.mode ?? 4; const count = typeof p.indices === "number" ? acc[p.indices]?.count : a?.count;
        if (typeof count !== "number") trisKnown = false; else if (mode === 4) tris += Math.floor(count / 3); else if (mode === 5 || mode === 6) tris += Math.max(0, count - 2);
      }
    }
    for (const c of n.children ?? []) visit(c, m, depth + 1);
  };
  for (const r of scene?.nodes ?? []) visit(r, I, 0);
  return { bounds: Number.isFinite(lo[0]) ? { min: lo.map((x) => Math.round(x * 1e5) / 1e5), max: hi.map((x) => Math.round(x * 1e5) / 1e5) } : null, skinnedBounds: skinned, meshNodes,
    materials: (Array.isArray(g?.materials) ? g.materials : []).map((m: any, i: number) => String(m?.name ?? "material " + i)), animations: (Array.isArray(g?.animations) ? g.animations : []).map((a: any, i: number) => String(a?.name ?? "animation " + i)), triangles: trisKnown ? tris : null, problems };
}
/** Collision mesh naming conventions: Godot's import suffixes and Unreal's UCX_, UBX_, USP_ and UCP_ prefixes. */
export const COLLISION_NAMES = { godot: /(-col|-colonly|-convcol|-convcolonly)$/i, unreal: /^(UCX|UBX|USP|UCP)_/ };
const fmt = (x: number) => (Math.round(x * 1000) / 1000).toString();

export function checkAsset(input: { report?: ValidatorReport | null; gltf?: unknown; requirements: AssetRequirements }) {
  const req = input.requirements, rep = input.report ?? null, info = rep?.info; const f = input.gltf ? gltfFacts(input.gltf) : null;
  const out: AssetCheck[] = [];
  const push = (c: AssetCheck) => out.push(c);
  // validity
  if (rep) push({ id: "valid", label: "Valid glTF", status: rep.issues.numErrors ? "fail" : "pass", found: rep.issues.numErrors + " errors, " + rep.issues.numWarnings + " warnings", expected: "0 errors", from: "validator report", note: rep.issues.messages.filter((m) => m.severity === 0).slice(0, 3).map((m) => m.code + (m.pointer ? " at " + m.pointer : "")).join("; ") || undefined });
  else push({ id: "valid", label: "Valid glTF", status: "unknown", found: "no validator report", expected: "0 errors", from: "nothing", note: "Run the Khronos glTF Validator and add its JSON report." });
  // scale
  const size = f?.bounds ? [0, 1, 2].map((k) => f.bounds!.max[k] - f.bounds!.min[k]) : null;
  if (req.height_m && (req.height_m.min != null || req.height_m.max != null)) {
    if (!size) push({ id: "scale", label: "Scale (height in metres)", status: "unknown", found: "no bounds", expected: [req.height_m.min, req.height_m.max].map((x) => x ?? "any").join(" to ") + " m", from: "nothing", note: "The validator report has no bounds. Add the model file so its accessor bounds can be read." });
    else { const h = size[1]; const ok = (req.height_m.min == null || h >= req.height_m.min) && (req.height_m.max == null || h <= req.height_m.max);
      const hint = !ok && h > (req.height_m.max ?? Infinity) * 50 ? " About 100 times too big: possibly authored in centimetres." : !ok && h < (req.height_m.min ?? 0) / 50 ? " Far too small: possibly a unit or scale problem on export." : "";
      push({ id: "scale", label: "Scale (height in metres)", status: ok ? "pass" : "fail", found: fmt(h) + " m tall (" + size.map(fmt).join(" x ") + " m)", expected: [req.height_m.min, req.height_m.max].map((x) => x ?? "any").join(" to ") + " m", from: "glTF JSON", note: (f!.skinnedBounds ? "Skinned mesh: bounds are for the bind pose, which can differ from the animated pose." : "") + hint || undefined }); }
  } else push({ id: "scale", label: "Scale (height in metres)", status: "info", found: size ? fmt(size[1]) + " m tall (" + size.map(fmt).join(" x ") + " m)" : "no bounds", expected: "no requirement set", from: size ? "glTF JSON" : "nothing" });
  // pivot
  if (req.pivot === "any") push({ id: "pivot", label: "Pivot", status: "info", found: f?.bounds ? "origin at " + [0, 1, 2].map((k) => fmt(-f.bounds!.min[k])).join(", ") + " m from the lower corner" : "no bounds", expected: "no requirement set", from: f?.bounds ? "glTF JSON" : "nothing" });
  else if (!f?.bounds) push({ id: "pivot", label: "Pivot", status: "unknown", found: "no bounds", expected: req.pivot, from: "nothing", note: "A validator report cannot show where the origin sits. Add the model file." });
  else { const b = f.bounds; const want = req.pivot === "bottom-centre" ? [(b.min[0] + b.max[0]) / 2, b.min[1], (b.min[2] + b.max[2]) / 2] : [0, 1, 2].map((k) => (b.min[k] + b.max[k]) / 2);
    const off = Math.hypot(want[0], want[1], want[2]);
    push({ id: "pivot", label: "Pivot", status: off <= req.pivot_tolerance_m ? "pass" : "fail", found: "the " + req.pivot + " point is " + fmt(off) + " m from the origin (at " + want.map(fmt).join(", ") + ")", expected: "within " + fmt(req.pivot_tolerance_m) + " m of the origin", from: "glTF JSON", note: off > req.pivot_tolerance_m ? "Move the model so the " + req.pivot + " point sits on the origin, or add a parent node offset in the engine." : undefined }); }
  // materials
  const matCount = info?.materialCount ?? (f ? f.materials.length : null);
  if (req.materials.max != null) push({ id: "material-count", label: "Material slots", status: matCount == null ? "unknown" : matCount <= req.materials.max ? "pass" : "fail", found: matCount == null ? "not reported" : String(matCount), expected: "at most " + req.materials.max, from: info?.materialCount != null ? "validator report" : f ? "glTF JSON" : "nothing" });
  if (req.materials.required_names.length) { if (!f) push({ id: "material-names", label: "Material slot names", status: "unknown", found: "not available", expected: req.materials.required_names.join(", "), from: "nothing", note: "The validator report counts materials but does not name them. Add the model file." });
    else { const missing = req.materials.required_names.filter((n) => !f.materials.includes(n)); push({ id: "material-names", label: "Material slot names", status: missing.length ? "fail" : "pass", found: f.materials.join(", ") || "none", expected: req.materials.required_names.join(", "), from: "glTF JSON", note: missing.length ? "Missing: " + missing.join(", ") : undefined }); } }
  // budget
  const tri = info?.totalTriangleCount ?? f?.triangles ?? null; const bud = req.budget;
  const lim = (id: string, label: string, v: number | null | undefined, max: number | undefined, from: AssetCheck["from"]) => { if (max == null) return; push({ id, label, status: v == null ? "unknown" : v <= max ? "pass" : "fail", found: v == null ? "not reported" : String(v), expected: "at most " + max, from: v == null ? "nothing" : from }); };
  lim("triangles", "Triangles", tri, bud.max_triangles, info?.totalTriangleCount != null ? "validator report" : "glTF JSON");
  lim("vertices", "Vertices", info?.totalVertexCount, bud.max_vertices, "validator report");
  lim("draw-calls", "Draw calls", info?.drawCallCount, bud.max_draw_calls, "validator report");
  if (bud.max_texture_px != null) { const imgs = (info?.resources ?? []).filter((r) => r.image); const big = imgs.map((r) => Math.max(Number(r.image!.width ?? 0), Number(r.image!.height ?? 0))); push({ id: "textures", label: "Largest texture side", status: !info ? "unknown" : !imgs.length ? "pass" : Math.max(...big) <= bud.max_texture_px ? "pass" : "fail", found: !info ? "not reported" : imgs.length ? Math.max(...big) + " px (" + imgs.length + " images)" : "no images", expected: "at most " + bud.max_texture_px + " px", from: info ? "validator report" : "nothing", note: info && imgs.length && imgs.some((r) => !r.image!.width) ? "Some images were external or unreadable, so their size is not in the report." : undefined }); }
  // collision
  if (req.collision === "named-meshes") { if (!f) push({ id: "collision", label: "Collision meshes", status: "unknown", found: "not available", expected: "meshes named by the " + req.collision_convention + " convention", from: "nothing", note: "The validator report does not list node names. Add the model file." });
    else { const conv = req.collision_convention; const hits = f.meshNodes.filter((n) => [n.name, n.mesh].some((s) => (conv !== "unreal" && COLLISION_NAMES.godot.test(s)) || (conv !== "godot" && COLLISION_NAMES.unreal.test(s)))); push({ id: "collision", label: "Collision meshes", status: hits.length ? "pass" : "fail", found: hits.length ? hits.map((h) => h.name || h.mesh).join(", ") : "no mesh named as collision", expected: conv === "godot" ? "names ending -col, -colonly, -convcol or -convcolonly" : conv === "unreal" ? "names starting UCX_, UBX_, USP_ or UCP_" : "a Godot or Unreal collision name", from: "glTF JSON", note: hits.length ? "Names only: whether the shapes are convex or closed is not checked." : undefined }); } }
  else if (req.collision === "engine-generated") push({ id: "collision", label: "Collision meshes", status: "unknown", found: "built by the engine on import", expected: "engine-generated collision", from: "nothing", note: "Nothing in the file shows whether the engine's generated shape fits. Check it in the engine." });
  // animation
  const animCount = info?.animationCount ?? (f ? f.animations.length : null);
  if (req.animations.required.length) { if (!f) push({ id: "animations", label: "Animation clips", status: "unknown", found: animCount == null ? "not reported" : animCount + " clips, names unknown", expected: req.animations.required.join(", "), from: animCount == null ? "nothing" : "validator report", note: "The validator report counts animations but does not name them. Add the model file." });
    else { const missing = req.animations.required.filter((n) => !f.animations.includes(n)); push({ id: "animations", label: "Animation clips", status: missing.length ? "fail" : "pass", found: f.animations.join(", ") || "none", expected: req.animations.required.join(", "), from: "glTF JSON", note: missing.length ? "Missing: " + missing.join(", ") + ". Clips that exist but look wrong still need a person to watch them." : "Names only: whether each clip looks right needs a person to watch it." }); } }
  if (req.animations.skinned != null) { const s = info?.hasSkins ?? (f ? f.skinnedBounds : null); push({ id: "skinned", label: "Skinned mesh", status: s == null ? "unknown" : s === req.animations.skinned ? "pass" : "fail", found: s == null ? "not reported" : s ? "has a skin" : "no skin", expected: req.animations.skinned ? "has a skin" : "no skin", from: info?.hasSkins != null ? "validator report" : s == null ? "nothing" : "glTF JSON" }); }
  const counts = { pass: 0, fail: 0, unknown: 0, info: 0 } as Record<CheckStatus, number>; for (const c of out) counts[c.status]++;
  return { format: ASSET_CHECK_FORMAT, verdict: counts.fail ? "fix before import" : counts.unknown ? "nothing failed, but some checks could not be made" : "ready to import", counts, checks: out, facts: f ? { bounds: f.bounds, materials: f.materials, animations: f.animations, mesh_nodes: f.meshNodes.length, triangles: f.triangles, problems: f.problems } : null,
    not_checked: ["Whether textures and materials look right", "Whether animations look right in motion", "Normals, UV seams and texture colour space", "Whether collision shapes are convex or closed"] };
}
/** Pulls the JSON chunk out of a .glb (binary glTF). Returns null for anything that is not a glb version 2. */
export function glbJson(bytes: Uint8Array): unknown | null {
  if (bytes.length < 20) return null; const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (dv.getUint32(0, true) !== 0x46546c67 || dv.getUint32(4, true) !== 2) return null;
  const len = dv.getUint32(12, true), type = dv.getUint32(16, true); if (type !== 0x4e4f534a || 20 + len > bytes.length) return null;
  try { return JSON.parse(new TextDecoder().decode(bytes.subarray(20, 20 + len))); } catch { return null; }
}
/** Keeps only the glTF fields the check reads, so a large file fits in a small request. */
export function slimGltf(g: any) {
  return { scene: g?.scene, scenes: g?.scenes, nodes: (g?.nodes ?? []).map((n: any) => ({ name: n.name, mesh: n.mesh, skin: n.skin, children: n.children, matrix: n.matrix, translation: n.translation, rotation: n.rotation, scale: n.scale })),
    meshes: (g?.meshes ?? []).map((m: any) => ({ name: m.name, primitives: (m.primitives ?? []).map((p: any) => ({ attributes: { POSITION: p.attributes?.POSITION }, indices: p.indices, mode: p.mode })) })),
    accessors: (g?.accessors ?? []).map((a: any) => ({ count: a.count, min: a.min?.length === 3 ? a.min : undefined, max: a.max?.length === 3 ? a.max : undefined })), materials: (g?.materials ?? []).map((m: any) => ({ name: m.name })), animations: (g?.animations ?? []).map((a: any) => ({ name: a.name })) };
}
