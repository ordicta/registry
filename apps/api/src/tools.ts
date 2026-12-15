// Stateless tools for the HTTP API, MCP and CLI: choose the affordable technique, and (in later sections) asset checks,
// diagnosis packets, engine translations, level plans and editor capture comparisons. Nothing here writes to D1.
import { ApiError } from "./index.ts";
import MEASURED from "../../../content/costs/measured.json";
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
