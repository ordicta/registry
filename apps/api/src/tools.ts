// Stateless tools for the HTTP API, MCP and CLI: choose the affordable technique, and (in later sections) asset checks,
// diagnosis packets, engine translations, level plans and editor capture comparisons. Nothing here writes to D1.
import { ApiError } from "./index.ts";
import MEASURED from "../../../content/costs/measured.json";
import { diagnose, diagnosisText, DiagnoseInput } from "../../../packages/core/src/diagnose.ts";
import type { Concept } from "../../../packages/core/src/vocabulary.ts";
import { CONCEPTS } from "./generated/ai.ts";
import { checkLevel, levelText, sampleLevel } from "../../../packages/core/src/levelplan.ts";
import { ZodError } from "zod";
import { compareCaptures, comparisonText, CAPTURE_FORMAT } from "../../../packages/core/src/captures.ts";
import { ENGINES, ENGINES_VERIFIED } from "./generated/engines.ts";
import { translate, type EnginesFile, type Verified } from "../../../packages/core/src/engines.ts";
import { checkAsset, AssetRequirements, ValidatorReport, ASSET_CHECK_FORMAT } from "../../../packages/core/src/assetcheck.ts";
import { GROUPS, groupById, groupView, evaluate, Measurement, BudgetQuery, BUDGET_FORMAT, HARNESS_VERSION } from "../../../packages/core/src/budget.ts";

const bad = (code: string, message: string, e?: any) => new ApiError(400, code, message, e ? { issues: e.issues.map((i: any) => ({ field: i.path.join("."), message: i.message })) } : {});

// ---------- choose the affordable technique ----------
const reference = MEASURED as unknown as { environment: Measurement["environment"]; measurements: Measurement[] }[];
export function listBudget() {
  return { format: BUDGET_FORMAT, harness_version: HARNESS_VERSION, groups: GROUPS.map(groupView), environments: reference.map((r) => ({ ...r.environment, measured_at: r.measurements[0]?.measured_at ?? null })),
    rule: "Costs are measured, never estimated. Numbers are only compared within one environment and one harness version. To measure your own device, use the Measure on this device button on /budget, or run subreg budget measure <group>, then send the result to POST /v1/budget/evaluate." };
}
function group(id: string) { const g = groupById(id); if (!g) throw new ApiError(404, "E_GROUP_NOT_FOUND", "no budget group with id " + String(id).slice(0, 40), { known: GROUPS.map((x) => x.id) }); return g; }
/** The registry's own measurements for one group, judged against a frame budget, one environment at a time. */
export function budgetFor(id: string, q: Record<string, string | undefined>) {
  const g = group(id);
  const p = BudgetQuery.safeParse({ group: id, fps: q.fps ? Number(q.fps) : undefined, share: q.share ? Number(q.share) : undefined }); if (!p.success) throw bad("E_BAD_BUDGET", "fps must be 10 to 500 and share 0.5 to 100 (percent of the frame)", p.error);
  const per = reference.map((r) => { const m = r.measurements.find((x) => x.group === g.id); return m ? evaluate(g, m, p.data.fps, p.data.share) : null; }).filter(Boolean);
  return { format: BUDGET_FORMAT, group: groupView(g), fps: p.data.fps, share_percent: p.data.share, by_environment: per, note: "These numbers come from the machines listed, not from your device. Measure on your own device for a real answer." };
}
/** Judges measurements made elsewhere (for example on the person's own device). Rejects mismatched harness versions. */
export function evaluateBudget(raw: any) {
  const p = BudgetQuery.safeParse({ group: raw?.group, fps: raw?.fps, share: raw?.share }); if (!p.success) throw bad("E_BAD_BUDGET", "send { group, fps, share, measurement }", p.error);
  const m = Measurement.safeParse(raw?.measurement); if (!m.success) throw bad("E_BAD_MEASUREMENT", "measurement must be the JSON that Measure on this device or subreg budget measure produced", m.error);
  const r = evaluate(group(p.data.group), m.data, p.data.fps, p.data.share);
  if (!r.ok) throw new ApiError(400, "E_NOT_COMPARABLE", "these numbers cannot be judged with this registry's harness", { problems: r.problems });
  return { format: BUDGET_FORMAT, ...r };
}

// ---------- check an asset before import ----------
/** Checks a validator report and/or the model's glTF JSON (slimmed is fine) against project requirements. Stores nothing. */
export function assetCheck(raw: any) {
  if (!raw || typeof raw !== "object") throw bad("E_BAD_ASSET_CHECK", "send { report?, gltf?, requirements }");
  const req = AssetRequirements.safeParse(raw.requirements ?? {}); if (!req.success) throw bad("E_BAD_REQUIREMENTS", "the requirements are not valid", req.error);
  let report = null; if (raw.report != null) { const r = ValidatorReport.safeParse(raw.report); if (!r.success) throw bad("E_BAD_REPORT", "report must be the JSON report from the Khronos glTF Validator", r.error); report = r.data; }
  if (raw.gltf != null && (typeof raw.gltf !== "object" || Array.isArray(raw.gltf))) throw bad("E_BAD_GLTF", "gltf must be the model's glTF JSON object (the JSON chunk of a .glb)");
  if (!report && raw.gltf == null) throw bad("E_NOTHING_TO_CHECK", "send a validator report, the model's glTF JSON, or both");
  return { ...checkAsset({ report, gltf: raw.gltf ?? null, requirements: req.data }), untrusted_content: true };
}
export const assetCheckInfo = () => ({ format: ASSET_CHECK_FORMAT, post: "/v1/asset-check", body: { report: "Khronos glTF Validator JSON report (optional)", gltf: "the model's glTF JSON, or the JSON chunk of a .glb; buffers are not needed (optional)", requirements: "height_m {min,max}, pivot bottom-centre|centre|any, pivot_tolerance_m, materials {max, required_names}, budget {max_triangles, max_vertices, max_draw_calls, max_texture_px}, collision none|named-meshes|engine-generated, collision_convention godot|unreal|any, animations {required, skinned}" }, limits: "Request bodies are capped at 100 KB; the CLI and website send only the fields the check reads.", unknown_rule: "Anything the inputs cannot establish is unknown, never passed." });

// ---------- show my agent what went wrong ----------
/** Turns a description plus measurements of a screenshot region and frame strip into a diagnosis packet. No images. */
export function diagnoseProblem(raw: unknown) {
  const r = DiagnoseInput.safeParse(raw); if (!r.success) throw bad("E_BAD_DIAGNOSIS", "send { description, concept?, expected?, image?, frames? } where image and frames are measurements, not pictures", r.error);
  try { const d = diagnose(r.data, CONCEPTS as unknown as Concept[]); return { ...d, text: diagnosisText(d), untrusted_content: true }; }
  catch (e) { throw bad("E_CONCEPT_NOT_FOUND", (e as Error).message); }
}

// ---------- translate a technique for my engine ----------
const engData = ENGINES as unknown as EnginesFile | null; const engVer = ENGINES_VERIFIED as unknown as Verified | null;
const needEngines = () => { if (!engData || !engVer) throw new ApiError(503, "E_NO_ENGINES", "engine translations are not built"); return { d: engData, v: engVer }; };
export function listEngines() {
  const { d, v } = needEngines();
  return { engines: Object.entries(d.engines).map(([id, e]) => ({ id, ...e, mapped_cards: d.mappings.filter((m: any) => m[id]).length })), cards: d.mappings.map((m: any) => ({ card: m.card, support: Object.fromEntries(Object.keys(d.engines).map((e) => [e, m[e]?.support ?? "not mapped"])) })), checked_at: v.checked_at, method: "Each claim names a file and line in the pinned engine release, checked by fetching it. Cards without an entry are not mapped, not unsupported.", use: "/v1/translate?cards=rendering.pbr-brdf&engine=three" };
}
export function translateFor(cards: string | undefined, engine: string | undefined) {
  const { d, v } = needEngines();
  const ids = String(cards ?? "").split(",").map((s) => s.trim()).filter(Boolean).slice(0, 50); if (!ids.length) throw new ApiError(400, "E_CARDS_REQUIRED", "cards is required: one or more card ids, comma separated");
  const engs = engine ? String(engine).split(",").map((s) => s.trim()).filter(Boolean) : Object.keys(d.engines);
  const r = translate(d, v, ids, engs); if (!r.engines.length) throw new ApiError(400, "E_UNKNOWN_ENGINE", "unknown engine " + engine, { engines: Object.keys(d.engines) });
  return { ...r, untrusted_content: true };
}

// ---------- plan a level in space ----------
/** Checks a 2.5D level plan against its player capsule: route, squeeze, jumps, drops and landmark sightlines. */
export function levelPlanCheck(raw: unknown) {
  try { const r = checkLevel(raw); return { ...r, text: levelText(r) }; }
  catch (e) { if (e instanceof ZodError) throw bad("E_BAD_LEVEL_PLAN", "the level plan is not valid", e); throw e; }
}
export const levelPlanSample = () => sampleLevel();

// ---------- compare results in the editor ----------
/** Compares two captures (pictures replaced by their measurements). Stores nothing. */
export function capturesCompare(raw: any) {
  if (!raw || typeof raw !== "object" || !raw.a || !raw.b) throw bad("E_BAD_CAPTURES", "send { a, b }: two captures in format " + CAPTURE_FORMAT);
  if (raw.a.image || raw.b.image) throw bad("E_PICTURE_NOT_ACCEPTED", "pictures stay with you: replace image with image_measure (the /captures page and subreg capture compare do this)");
  try { const r = compareCaptures(raw.a, raw.b); return { ...r, text: comparisonText(r) }; }
  catch (e) { if (e instanceof ZodError) throw bad("E_BAD_CAPTURES", "a capture is not valid", e); throw e; }
}
export const capturesInfo = () => ({ format: CAPTURE_FORMAT, adapters: [{ engine: "three.js", url: "/adapters/three-capture.js", checked_with: "r187", use: "import { captureThree, downloadCapture } from '<registry>/adapters/three-capture.js'" }], compare: "POST /v1/captures/compare with { a, b }", note: "No Godot or Unity adapter yet: a capture is plain JSON, so any engine can write one by hand." });
