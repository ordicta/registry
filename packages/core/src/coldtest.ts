// Cold-test records: an agent with no hints adds a card's technique to a game it has not seen before, using only the
// card. Every attempt stays on record, failed ones included, next to what fixed them. Records live in content/coldtests
// (one YAML file each) after a maintainer has reviewed them; submissions over the API wait in a queue until then.
import { z } from "zod";
import { safeText, safeLines } from "./brief.ts";

export const COLDTEST_FORMAT = "subsystem-registry.cold-test.v1";
const cardId = z.string().regex(/^[a-z]+\.[a-z0-9]+(?:-[a-z0-9]+)*$/);
const https = z.string().url().max(400).refine((u) => /^https:\/\//.test(u), "links must be https");
const need = (min: number, max: number) => safeText(max).pipe(z.string().min(min));

export const ColdTestAttempt = z.object({
  n: z.number().int().min(1).max(20),
  result: z.enum(["passed", "failed"]),
  what_happened: need(10, 800),
  /** What changed before the next attempt. Required for a failed attempt that was followed by another one. */
  fix: need(5, 800).optional(),
  evidence: https.optional(),
}).strict();

export const ColdTest = z.object({
  format: z.literal(COLDTEST_FORMAT).default(COLDTEST_FORMAT),
  id: z.string().regex(/^[a-z0-9][a-z0-9-]{2,60}$/),
  card: cardId,
  /** The card's content sha256 at the time of the test, so a later edit to the card is visible. */
  card_hash: z.string().regex(/^[0-9a-f]{12,64}$/),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  agent: z.object({ kind: z.enum(["coding-agent", "person"]), name: need(2, 80), harness: safeText(80).optional() }).strict(),
  /** Exactly what the agent was given. A cold test gives the card and the game, nothing else. */
  given: safeLines(6, 200).pipe(z.array(z.string()).min(1)),
  hints: z.literal("none"),
  game: z.object({
    name: need(2, 80), engine: need(2, 80), description: need(10, 400),
    repo: z.string().regex(/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/).optional(),
    commit: z.string().regex(/^[0-9a-f]{40}$/).optional(),
    /** The agent had not worked on this game before the test. */
    unfamiliar: z.literal(true),
  }).strict(),
  attempts: z.array(ColdTestAttempt).min(1).max(20),
  outcome: z.enum(["worked", "partly", "failed"]),
  checks_run: safeLines(10, 300),
  evidence: z.array(https).min(1).max(10),
  minutes: z.number().positive().max(10000).optional(),
  review: z.enum(["unreviewed", "maintainer-reviewed"]).default("unreviewed"),
}).strict().superRefine((x, ctx) => {
  x.attempts.forEach((a, i) => {
    if (a.n !== i + 1) ctx.addIssue({ code: "custom", path: ["attempts", i, "n"], message: "attempts are numbered 1, 2, 3 in order" });
    if (a.result === "failed" && i < x.attempts.length - 1 && !a.fix) ctx.addIssue({ code: "custom", path: ["attempts", i, "fix"], message: "a failed attempt followed by another needs the fix that was tried" });
  });
  const last = x.attempts[x.attempts.length - 1];
  if (x.outcome === "worked" && last.result !== "passed") ctx.addIssue({ code: "custom", path: ["outcome"], message: "outcome worked needs the last attempt to have passed" });
  if (x.outcome === "failed" && last.result === "passed") ctx.addIssue({ code: "custom", path: ["outcome"], message: "outcome failed cannot end on a passed attempt" });
});
export type ColdTest = z.infer<typeof ColdTest>;

export interface ColdTestSummary { count: number; worked: number; partly: number; failed: number; attempts: number; failed_attempts: number; records: ColdTest[]; url: string; how_to_submit: string; }
export const COLDTEST_HOW = "Give a coding agent only the card's URL and a game it has never worked on, with no other hints. Record every attempt, failed ones included, and what fixed each failure. Submit with POST /v1/cards/{id}/cold-tests (report scope), the submit_cold_test MCP tool, or a pull request adding content/coldtests/<id>.yaml. A maintainer reviews each record before it is shown.";

/** Validates one record against the known cards. Returns errors as plain strings. */
export function validateColdTest(data: unknown, cardIds: Set<string>): { record?: ColdTest; errors: string[] } {
  const r = ColdTest.safeParse(data);
  if (!r.success) return { errors: r.error.issues.map((i) => (i.path.join(".") || "record") + ": " + i.message) };
  if (!cardIds.has(r.data.card)) return { errors: ["card: unknown card " + r.data.card] };
  return { record: r.data, errors: [] };
}

/** Per-card summary, newest first. Empty cards still get a summary so pages and agents can say "none yet". */
export function summariseColdTests(card: string, all: ColdTest[]): ColdTestSummary {
  const records = all.filter((x) => x.card === card).sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id));
  const n = (o: string) => records.filter((x) => x.outcome === o).length;
  return { count: records.length, worked: n("worked"), partly: n("partly"), failed: n("failed"), attempts: records.reduce((s, x) => s + x.attempts.length, 0), failed_attempts: records.reduce((s, x) => s + x.attempts.filter((a) => a.result === "failed").length, 0), records, url: "/v1/cards/" + card + "/cold-tests", how_to_submit: COLDTEST_HOW };
}
