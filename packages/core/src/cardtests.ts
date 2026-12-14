// Agent-runnable tests for cards: small specs with inputs, expected outputs and tolerances,
// checked by reference runners when the registry builds. Claims a runner cannot check are
// marked as needing a human eye, and cases with no runner are marked as written but not run.
import { z } from "zod";

export const TESTS_FORMAT = "subsystem-registry.tests.v1";
const slug = z.string().regex(/^[a-z0-9][a-z0-9-]*$/);
const io = z.record(z.string(), z.unknown());

export const TestCase = z.object({
  id: slug,
  about: z.string().min(5).max(300),
  runner: z.string().nullable().optional(),
  input: io,
  expect: io,
  tolerance: z.number().min(0).optional(),
}).strict();

export const TestClaim = z.object({
  id: slug,
  text: z.string().min(5).max(400),
  kind: z.enum(["automated", "human-eye"]),
  cases: z.array(slug).optional(),
  how_to_look: z.string().min(5).max(400).optional(),
}).strict();

export const TestSpec = z.object({
  version: z.literal(1),
  card: z.string().regex(/^[a-z0-9-]+\.[a-z0-9-]+$/),
  summary: z.string().min(10).max(400),
  source: z.string().min(10).max(400),
  runner: z.string().nullable(),
  claims: z.array(TestClaim).min(1),
  cases: z.array(TestCase).min(1),
  broken: TestCase.omit({ id: true }),
}).strict();
export type TestSpec = z.infer<typeof TestSpec>;
export type TestCase = z.infer<typeof TestCase>;

type Vec3 = [number, number, number];
const v3 = (x: unknown): Vec3 => { if (!Array.isArray(x) || x.length !== 3 || !x.every((n) => typeof n === "number")) throw new Error("expected a list of three numbers"); return x as Vec3; };
const num = (x: unknown, name: string): number => { if (typeof x !== "number" || !Number.isFinite(x)) throw new Error(name + " must be a number"); return x; };
const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

function pcg32(input: Record<string, unknown>) {
  const M = (1n << 64n) - 1n, MUL = 6364136223846793005n;
  let state = 0n; const inc = ((BigInt(num(input.initseq, "initseq")) << 1n) | 1n) & M;
  const next = () => { const old = state; state = (old * MUL + inc) & M; const xs = Number((((old >> 18n) ^ old) >> 27n) & 0xffffffffn); const rot = Number(old >> 59n); return ((xs >>> rot) | (xs << ((32 - rot) & 31))) >>> 0; };
  next(); state = (state + BigInt(num(input.initstate, "initstate"))) & M; next();
  const n = num(input.count, "count"); const outputs: string[] = [];
  for (let i = 0; i < n; i++) outputs.push("0x" + next().toString(16).padStart(8, "0"));
  return { outputs };
}

function oklab(input: Record<string, unknown>) {
  const lin = (c: number) => c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  const [r, g, b] = v3(input.srgb).map(lin);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return { L: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, a: 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, b: 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s };
}

// Two-sided Moller-Trumbore, like glm::intersectRayTriangle: t can be negative, and t is in units of the direction's length.
function rayTriangle(input: Record<string, unknown>) {
  const o = v3(input.origin), d = v3(input.direction), [a, b, c] = (input.triangle as unknown[] ?? []).map(v3);
  if (!a || !b || !c) throw new Error("triangle needs three corners");
  const e1 = sub(b, a), e2 = sub(c, a), p = cross(d, e2), det = dot(e1, p);
  if (Math.abs(det) < 1e-12) return { hit: false };
  const inv = 1 / det, s = sub(o, a), u = dot(s, p) * inv;
  if (u < 0 || u > 1) return { hit: false };
  const q = cross(s, e1), v = dot(d, q) * inv;
  if (v < 0 || u + v > 1) return { hit: false };
  return { hit: true, u, v, t: dot(e2, q) * inv };
}

// Amanatides and Woo grid walk over unit cells. enter_t[i] is when the ray enters cells[i + 1].
function dda3(input: Record<string, unknown>) {
  const o = v3(input.origin), d = v3(input.direction), n = num(input.cells, "cells");
  const cell = o.map(Math.floor) as Vec3, step = d.map(Math.sign) as Vec3;
  const delta = d.map((x) => x === 0 ? Infinity : Math.abs(1 / x)) as Vec3;
  const tMax = d.map((x, i) => x === 0 ? Infinity : (x > 0 ? cell[i] + 1 - o[i] : o[i] - cell[i]) / Math.abs(x)) as Vec3;
  const cells: number[][] = [[...cell]], enter_t: number[] = [];
  while (cells.length < n) {
    const i = tMax[0] <= tMax[1] && tMax[0] <= tMax[2] ? 0 : tMax[1] <= tMax[2] ? 1 : 2;
    if (!Number.isFinite(tMax[i])) break;
    enter_t.push(tMax[i]); cell[i] += step[i]; tMax[i] += delta[i]; cells.push([...cell]);
  }
  return { cells, enter_t };
}

function fixedTimestep(input: Record<string, unknown>) {
  const dt = num(input.timestep, "timestep"); let acc = num(input.frame_time, "frame_time"), steps = 0;
  while (acc >= dt) { acc -= dt; steps++; }
  return { steps, overstep: acc, alpha: acc / dt };
}

// Celeste-style jump: speed held for hold_time, then full gravity, then lighter gravity (apex_gravity, default half) within the apex band while jump is held.
function jumpApex(input: Record<string, unknown>) {
  const v0 = num(input.jump_speed, "jump_speed"), g = num(input.gravity, "gravity"), hold = num(input.hold_time, "hold_time"), band = num(input.apex_band, "apex_band");
  if (!input.held) return { apex: v0 * v0 / (2 * g) };
  const m = input.apex_gravity === undefined ? 0.5 : num(input.apex_gravity, "apex_gravity"), b = Math.min(band, v0);
  return { apex: v0 * hold + (v0 * v0 - b * b) / (2 * g) + b * b / (2 * (g * m)) };
}

function coyote(input: Record<string, unknown>) { return { jumps: num(input.pressed_after, "pressed_after") <= num(input.grace, "grace") }; }

export const RUNNERS: Record<string, (input: Record<string, unknown>) => Record<string, unknown>> = {
  "pcg32": pcg32, "oklab-from-srgb": oklab, "ray-triangle": rayTriangle, "grid-walk-3d": dda3, "fixed-timestep": fixedTimestep, "jump-apex": jumpApex, "coyote-time": coyote,
};

export function validateTestSpec(data: unknown, cardIds?: Set<string>): { spec?: TestSpec; errors: string[] } {
  const r = TestSpec.safeParse(data);
  if (!r.success) return { errors: r.error.issues.map((i) => (i.path.join(".") || "spec") + ": " + i.message) };
  const s = r.data, errors: string[] = [], caseIds = new Set<string>();
  if (cardIds && !cardIds.has(s.card)) errors.push("card: no card " + s.card);
  for (const c of s.cases) { if (caseIds.has(c.id)) errors.push("cases: duplicate id " + c.id); caseIds.add(c.id); }
  for (const c of [...s.cases, s.broken]) { const rn = c.runner === undefined ? s.runner : c.runner; if (rn && !RUNNERS[rn]) errors.push("runner: unknown runner " + rn); }
  if ((s.broken.runner === undefined ? s.runner : s.broken.runner) == null) errors.push("broken: the deliberately broken case needs a runner, or it proves nothing");
  for (const cl of s.claims) {
    if (cl.kind === "automated" && !cl.cases?.length) errors.push("claims." + cl.id + ": an automated claim needs cases");
    if (cl.kind === "human-eye" && !cl.how_to_look) errors.push("claims." + cl.id + ": a human-eye claim needs how_to_look");
    for (const id of cl.cases ?? []) if (!caseIds.has(id)) errors.push("claims." + cl.id + ": unknown case " + id);
  }
  return errors.length ? { errors } : { spec: s, errors };
}

export function compareOutput(got: unknown, expect: unknown, tol: number, path = ""): string[] {
  if (typeof expect === "number") return typeof got === "number" && Math.abs(got - expect) <= tol ? [] : [(path || "value") + ": expected " + expect + (tol ? " within " + tol : "") + ", got " + JSON.stringify(got)];
  if (Array.isArray(expect)) {
    if (!Array.isArray(got) || got.length !== expect.length) return [(path || "value") + ": expected " + expect.length + " items, got " + (Array.isArray(got) ? got.length : JSON.stringify(got))];
    return expect.flatMap((e, i) => compareOutput(got[i], e, tol, path + "[" + i + "]"));
  }
  if (expect && typeof expect === "object") {
    if (!got || typeof got !== "object") return [(path || "value") + ": expected an object"];
    return Object.entries(expect).flatMap(([k, e]) => compareOutput((got as Record<string, unknown>)[k], e, tol, path ? path + "." + k : k));
  }
  return got === expect ? [] : [(path || "value") + ": expected " + JSON.stringify(expect) + ", got " + JSON.stringify(got)];
}

export type CaseResult = { id: string; status: "passed" | "failed" | "not-run"; runner: string | null; problems: string[] };
export type ClaimStatus = "tested-and-run" | "written-not-run" | "needs-human-eye" | "failed";
export type TestRun = { status: "passed" | "failed"; cases: CaseResult[]; broken: { failed_as_expected: boolean; problems: string[] }; claims: { id: string; text: string; kind: "automated" | "human-eye"; status: ClaimStatus; how_to_look?: string }[]; counts: Record<ClaimStatus, number> & { cases_run: number; cases_not_run: number } };

function runCase(spec: TestSpec, c: Omit<TestCase, "id">): { runner: string | null; problems: string[] | null } {
  const runner = c.runner === undefined ? spec.runner : c.runner;
  if (!runner) return { runner: null, problems: null };
  try { return { runner, problems: compareOutput(RUNNERS[runner](c.input), c.expect, c.tolerance ?? 1e-9) }; }
  catch (e) { return { runner, problems: ["runner error: " + (e as Error).message] }; }
}

export function runTestSpec(spec: TestSpec): TestRun {
  const cases: CaseResult[] = spec.cases.map((c) => { const r = runCase(spec, c); return { id: c.id, runner: r.runner, status: r.problems === null ? "not-run" : r.problems.length ? "failed" : "passed", problems: r.problems ?? [] }; });
  const b = runCase(spec, spec.broken); const brokenFailed = !!b.problems?.length;
  const byId = new Map(cases.map((c) => [c.id, c]));
  const claims = spec.claims.map((cl) => {
    let status: ClaimStatus = "needs-human-eye";
    if (cl.kind === "automated") { const st = (cl.cases ?? []).map((id) => byId.get(id)!.status); status = st.includes("failed") ? "failed" : st.includes("not-run") ? "written-not-run" : "tested-and-run"; }
    return { id: cl.id, text: cl.text, kind: cl.kind, status, ...(cl.how_to_look ? { how_to_look: cl.how_to_look } : {}) };
  });
  const counts = { "tested-and-run": 0, "written-not-run": 0, "needs-human-eye": 0, failed: 0, cases_run: cases.filter((c) => c.status !== "not-run").length, cases_not_run: cases.filter((c) => c.status === "not-run").length };
  for (const c of claims) counts[c.status]++;
  const status = cases.some((c) => c.status === "failed") || !brokenFailed ? "failed" : "passed";
  return { status, cases, broken: { failed_as_expected: brokenFailed, problems: b.problems ?? [] }, claims, counts };
}

export const CLAIM_LABEL: Record<ClaimStatus, string> = { "tested-and-run": "Tested and run", "written-not-run": "Written, not run", "needs-human-eye": "Needs a human eye", failed: "Failed" };
