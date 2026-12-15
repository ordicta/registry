// Build outcome reports and the ranking built from them. A report says which card version was used, in which engine,
// for what task, which checks were attempted and how they went, what failed, and how good the evidence is.
// Rankings keep three things apart: a person's review of the card, votes, and build reports. Among build reports,
// "repeatable" means the same card version worked in the same engine for at least two different named reporters, each
// with an automated test run where every check they listed passed. Anonymous reports are shown but never count as repeatable.
import { z } from "zod";

export const OUTCOMES_FORMAT = "subsystem-registry.outcome.v2";
export const RESULTS = ["worked", "partly", "failed"] as const;
export const CHECK_STATUS = ["passed", "failed", "not-run", "needs-human-eye"] as const;
/** none: just a claim. description: says what was seen. log: attached or linked output. test-run: an automated test was run. */
export const EVIDENCE = ["none", "description", "log", "test-run"] as const;
export const EVIDENCE_LABEL: Record<(typeof EVIDENCE)[number], string> = { none: "No evidence given", description: "Described what they saw", log: "Linked a log or capture", "test-run": "Ran an automated test" };
export const MIN_TO_RANK = 3;
const t = (n: number) => z.string().trim().max(n);
const httpsUrl = z.string().max(300).refine((s) => { try { const u = new URL(s); return u.protocol === "https:" && !/^\d+\.\d+\.\d+\.\d+$/.test(u.hostname) && !u.hostname.startsWith("xn--") && !u.username && !u.password; } catch { return false; } }, "evidence_url must be a plain https link");

export const OutcomeReport = z.object({
  result: z.enum(RESULTS),
  card_hash: z.string().regex(/^[a-f0-9]{8,64}$/).optional(),
  engine: t(60).default(""),
  engine_version: t(30).default(""),
  task: t(200).default(""),
  checks: z.array(z.object({ name: t(120).pipe(z.string().min(2)), status: z.enum(CHECK_STATUS), test_case: t(60).optional() }).strict()).max(20).default([]),
  failures: z.array(t(300).pipe(z.string().min(2))).max(10).default([]),
  evidence: z.enum(EVIDENCE).default("none"),
  evidence_url: httpsUrl.optional(),
  notes: t(1000).optional(),
  /** legacy field from v1 reports, kept so old clients still work */
  environment: t(300).optional(),
}).strict();
export type OutcomeReport = z.infer<typeof OutcomeReport>;

export interface ReportRow { card_id: string; card_hash: string | null; result: string; engine: string; engine_version: string; task: string; checks: string; failures: string; evidence: string; reporter_kind: string; owner: string | null; created_at: string; }

/** Lower bound of the 95% Wilson interval for k successes in n trials: a cautious estimate that shrinks with few reports. */
export function wilsonLower(k: number, n: number, z95 = 1.959964) {
  if (n <= 0) return 0;
  const p = k / n, z2 = z95 * z95;
  return (p + z2 / (2 * n) - z95 * Math.sqrt((p * (1 - p) + z2 / (4 * n)) / n)) / (1 + z2 / n);
}
const norm = (s: string) => s.trim().toLowerCase();
const parse = <T>(s: string, d: T): T => { try { return JSON.parse(s) as T; } catch { return d; } };

export interface CardOutcomes {
  card: string; reports: number; current_version_reports: number; older_version_reports: number;
  results: Record<string, number>; engines: { engine: string; reports: number; worked: number }[];
  evidence: Record<string, number>; checks: { attempted: number; passed: number; failed: number; not_run: number; needs_human_eye: number };
  common_failures: { text: string; n: number }[];
  repeatable: { engine: string; card_hash: string; reporters: number }[];
  anonymous_reports: number;
  score: number | null; score_note: string;
}
/** Summarises one card's reports. current is the card's present content hash, used to separate older-version reports. */
export function summarise(card: string, rows: ReportRow[], current?: string): CardOutcomes {
  const results: Record<string, number> = { worked: 0, partly: 0, failed: 0 }; const evidence: Record<string, number> = Object.fromEntries(EVIDENCE.map((e) => [e, 0]));
  const engines = new Map<string, { engine: string; reports: number; worked: number }>(); const fails = new Map<string, number>();
  const checks = { attempted: 0, passed: 0, failed: 0, not_run: 0, needs_human_eye: 0 };
  const groups = new Map<string, Set<string>>(); let anon = 0, cur = 0, old = 0;
  for (const r of rows) {
    results[r.result] = (results[r.result] ?? 0) + 1; evidence[r.evidence] = (evidence[r.evidence] ?? 0) + 1;
    if (r.card_hash && current) { if (r.card_hash === current.slice(0, r.card_hash.length)) cur++; else old++; } else cur++;
    const eng = norm(r.engine) || "unknown"; const e = engines.get(eng) ?? { engine: eng, reports: 0, worked: 0 }; e.reports++; if (r.result === "worked") e.worked++; engines.set(eng, e);
    const cs = parse<{ status: string }[]>(r.checks, []);
    for (const c of cs) { checks.attempted++; if (c.status === "passed") checks.passed++; else if (c.status === "failed") checks.failed++; else if (c.status === "not-run") checks.not_run++; else checks.needs_human_eye++; }
    for (const f of parse<string[]>(r.failures, [])) { const k = norm(f).slice(0, 120); fails.set(k, (fails.get(k) ?? 0) + 1); }
    if (r.reporter_kind === "anonymous" || !r.owner) { anon++; continue; }
    if (r.result === "worked" && r.evidence === "test-run" && cs.length && cs.every((c) => c.status === "passed") && r.card_hash && eng !== "unknown") { const k = eng + "|" + r.card_hash; const s = groups.get(k) ?? new Set(); s.add(r.owner); groups.set(k, s); }
  }
  const repeatable = [...groups].filter(([, s]) => s.size >= 2).map(([k, s]) => ({ engine: k.split("|")[0], card_hash: k.split("|")[1], reporters: s.size }));
  const n = rows.length;
  return {
    card, reports: n, current_version_reports: cur, older_version_reports: old, results, engines: [...engines.values()].sort((a, b) => b.reports - a.reports || a.engine.localeCompare(b.engine)), evidence, checks,
    common_failures: [...fails].filter(([, k]) => k >= 1).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 5).map(([text, k]) => ({ text, n: k })),
    repeatable, anonymous_reports: anon,
    score: n >= MIN_TO_RANK ? Math.round(wilsonLower(results.worked, n) * 1000) / 1000 : null,
    score_note: n >= MIN_TO_RANK ? "Cautious share of reports that worked (lower end of a 95% Wilson interval over " + n + " reports). Partly counts as not worked." : "Too few reports to rank (" + n + " of the " + MIN_TO_RANK + " needed).",
  };
}
/** Orders cards by repeatable results first, then the cautious worked share, then sample size. Unranked cards go last. */
export function rank(items: CardOutcomes[]) {
  return [...items].sort((a, b) => b.repeatable.length - a.repeatable.length || (b.score ?? -1) - (a.score ?? -1) || b.reports - a.reports || a.card.localeCompare(b.card));
}
