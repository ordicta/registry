// Choose the affordable technique: alternatives for one job, measured with the same harness, the same inputs and the
// same seed, on one machine at a time. Costs are only compared when they come from the same environment and harness
// version; numbers from different machines are never mixed, scaled or estimated. Each method is a small, plain
// TypeScript implementation written for timing, checked for identical answers by tests/budget.test.ts.
import { z } from "zod";

export const BUDGET_FORMAT = "subsystem-registry.budget.v1";
/** Bump when any implementation, input generator or timing rule changes: older measurements then stop matching. */
export const HARNESS_VERSION = 1;

// ---------- seeded inputs ----------
export function rng(seed: number) { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export interface Boxes { n: number; minx: Float64Array; miny: Float64Array; maxx: Float64Array; maxy: Float64Array; }
/** n boxes with sides 0.5 to 2 units, in a square world sized so the density (and so the expected overlaps per box) stays the same as n grows. */
export function makeBoxes(n: number, seed = 1): Boxes {
  const r = rng(seed); const world = Math.sqrt(n) * 4;
  const b: Boxes = { n, minx: new Float64Array(n), miny: new Float64Array(n), maxx: new Float64Array(n), maxy: new Float64Array(n) };
  for (let i = 0; i < n; i++) { const w = 0.5 + r() * 1.5, h = 0.5 + r() * 1.5, x = r() * (world - w), y = r() * (world - h); b.minx[i] = x; b.miny[i] = y; b.maxx[i] = x + w; b.maxy[i] = y + h; }
  return b;
}
const overlap = (b: Boxes, i: number, j: number) => b.minx[i] <= b.maxx[j] && b.minx[j] <= b.maxx[i] && b.miny[i] <= b.maxy[j] && b.miny[j] <= b.maxy[i];

// ---------- broadphase: every overlapping pair, as i * n + j with i < j ----------
export function pairsBrute(b: Boxes) { const out: number[] = []; for (let i = 0; i < b.n; i++) for (let j = i + 1; j < b.n; j++) if (overlap(b, i, j)) out.push(i * b.n + j); return out; }
/** Sort on min x, then sweep: only boxes whose x ranges overlap are tested on y. Sorts from scratch each call (the worst case; real engines keep the list nearly sorted between frames). */
export function pairsSweep(b: Boxes) {
  const order = Array.from({ length: b.n }, (_, i) => i).sort((p, q) => b.minx[p] - b.minx[q] || p - q);
  const out: number[] = []; const active: number[] = [];
  for (const i of order) {
    let w = 0; for (let k = 0; k < active.length; k++) { const j = active[k]; if (b.maxx[j] >= b.minx[i]) { active[w++] = j; if (overlap(b, i, j)) out.push(Math.min(i, j) * b.n + Math.max(i, j)); } }
    active.length = w; active.push(i);
  }
  return out;
}
/** Uniform grid with cells of 2 units (the largest box side): each box goes in every cell it touches, pairs are tested once. */
export function pairsGrid(b: Boxes, cell = 2) {
  const cells = new Map<number, number[]>(); const key = (x: number, y: number) => x * 73856093 ^ y * 19349663;
  const out: number[] = []; const seen = new Set<number>();
  for (let i = 0; i < b.n; i++) {
    const x0 = Math.floor(b.minx[i] / cell), x1 = Math.floor(b.maxx[i] / cell), y0 = Math.floor(b.miny[i] / cell), y1 = Math.floor(b.maxy[i] / cell);
    for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) {
      const k = key(x, y); let l = cells.get(k); if (!l) { l = []; cells.set(k, l); }
      for (const j of l) { const p = j * b.n + i; if (!seen.has(p) && overlap(b, i, j)) { seen.add(p); out.push(p); } }
      l.push(i);
    }
  }
  return out;
}

// ---------- grid paths: 4-connected, unit cost, 25% walls, start and goal corners kept clear ----------
export interface Grid { w: number; h: number; wall: Uint8Array; }
export function makeGrid(size: number, seed = 7): Grid {
  const r = rng(seed); const wall = new Uint8Array(size * size);
  for (let i = 0; i < wall.length; i++) wall[i] = r() < 0.25 ? 1 : 0;
  for (const i of [0, 1, size, size * size - 1, size * size - 2, size * size - 1 - size]) wall[i] = 0;
  return { w: size, h: size, wall };
}
class Heap { k: number[] = []; v: number[] = []; push(key: number, val: number) { const k = this.k, v = this.v; let i = k.length; k.push(key); v.push(val); while (i > 0) { const p = (i - 1) >> 1; if (k[p] <= key) break; k[i] = k[p]; v[i] = v[p]; i = p; } k[i] = key; v[i] = val; }
  pop() { const k = this.k, v = this.v; const top = v[0]; const lk = k.pop()!, lv = v.pop()!; if (k.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= k.length) break; if (c + 1 < k.length && k[c + 1] < k[c]) c++; if (k[c] >= lk) break; k[i] = k[c]; v[i] = v[c]; i = c; } k[i] = lk; v[i] = lv; } return top; }
  get size() { return this.k.length; } }
function search(g: Grid, start: number, goal: number, useH: boolean) {
  const dist = new Float64Array(g.w * g.h).fill(Infinity); const closed = new Uint8Array(g.w * g.h); const gx = goal % g.w, gy = (goal / g.w) | 0;
  const h = (i: number) => useH ? Math.abs((i % g.w) - gx) + Math.abs(((i / g.w) | 0) - gy) : 0;
  const open = new Heap(); dist[start] = 0; open.push(h(start), start); let expanded = 0;
  while (open.size) {
    const i = open.pop(); if (closed[i]) continue; closed[i] = 1; expanded++; if (i === goal) return { cost: dist[i], expanded };
    const x = i % g.w, y = (i / g.w) | 0;
    for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) { if (nx < 0 || ny < 0 || nx >= g.w || ny >= g.h) continue; const j = ny * g.w + nx; if (g.wall[j] || closed[j]) continue; const d = dist[i] + 1; if (d < dist[j]) { dist[j] = d; open.push(d + h(j), j); } }
  }
  return { cost: Infinity, expanded };
}
export const pathAStar = (g: Grid) => search(g, 0, g.w * g.h - 1, true);
export const pathDijkstra = (g: Grid) => search(g, 0, g.w * g.h - 1, false);
/** Flow field: one breadth-first pass from the goal gives every cell its distance, so any number of agents can then follow the downhill neighbour. */
export function flowField(g: Grid) {
  const n = g.w * g.h, goal = n - 1; const dist = new Int32Array(n).fill(-1); const q = new Int32Array(n); let head = 0, tail = 0; dist[goal] = 0; q[tail++] = goal;
  while (head < tail) { const i = q[head++]; const x = i % g.w, y = (i / g.w) | 0; const d = dist[i] + 1;
    if (x + 1 < g.w && !g.wall[i + 1] && dist[i + 1] < 0) { dist[i + 1] = d; q[tail++] = i + 1; }
    if (x > 0 && !g.wall[i - 1] && dist[i - 1] < 0) { dist[i - 1] = d; q[tail++] = i - 1; }
    if (y + 1 < g.h && !g.wall[i + g.w] && dist[i + g.w] < 0) { dist[i + g.w] = d; q[tail++] = i + g.w; }
    if (y > 0 && !g.wall[i - g.w] && dist[i - g.w] < 0) { dist[i - g.w] = d; q[tail++] = i - g.w; } }
  return { cost: dist[0] < 0 ? Infinity : dist[0], reached: tail };
}

// ---------- fractal noise: 2D simplex noise summed over octaves on a square field ----------
const GRAD = [[1, 1], [-1, 1], [1, -1], [-1, -1], [1, 0], [-1, 0], [0, 1], [0, -1]];
export function simplexTable(seed = 3) { const r = rng(seed); const p = Array.from({ length: 256 }, (_, i) => i); for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } const perm = new Uint8Array(512); for (let i = 0; i < 512; i++) perm[i] = p[i & 255]; return perm; }
const F2 = 0.5 * (Math.sqrt(3) - 1), G2 = (3 - Math.sqrt(3)) / 6;
/** 2D simplex noise in roughly [-1, 1] (the classic skewed-triangle construction). */
export function simplex2(perm: Uint8Array, x: number, y: number) {
  const s = (x + y) * F2; const i = Math.floor(x + s), j = Math.floor(y + s); const t = (i + j) * G2; const x0 = x - (i - t), y0 = y - (j - t);
  const i1 = x0 > y0 ? 1 : 0, j1 = 1 - i1; const x1 = x0 - i1 + G2, y1 = y0 - j1 + G2, x2 = x0 - 1 + 2 * G2, y2 = y0 - 1 + 2 * G2; const ii = i & 255, jj = j & 255;
  let n = 0; const c = (gx: number, gy: number, g: number) => { let tt = 0.5 - gx * gx - gy * gy; if (tt < 0) return 0; tt *= tt; const gr = GRAD[g & 7]; return tt * tt * (gr[0] * gx + gr[1] * gy); };
  n += c(x0, y0, perm[ii + perm[jj]]); n += c(x1, y1, perm[ii + i1 + perm[jj + j1]]); n += c(x2, y2, perm[ii + 1 + perm[jj + 1]]);
  return 70 * n;
}
const fieldBuf = new Map<number, Float32Array>();
export function fractalField(size: number, octaves: number, perm = simplexTable()) {
  // the output buffer is reused between calls so garbage collection does not land inside the timings
  let out = fieldBuf.get(size); if (!out) { out = new Float32Array(size * size); fieldBuf.set(size, out); } let sum = 0;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { let f = 1 / 64, a = 1, v = 0, norm = 0; for (let o = 0; o < octaves; o++) { v += a * simplex2(perm, x * f, y * f); norm += a; a *= 0.5; f *= 2; } const r = v / norm; out[y * size + x] = r; sum += r; }
  return { checksum: Math.round(sum * 1000) / 1000, n: out.length };
}

// ---------- the catalogue ----------
export interface Method { id: string; label: string; card: string | null; tradeoff: string; run: (tier: number) => unknown; }
/** tier.values run from the heaviest setting to the lightest; the later ones are the downgrade options. */
export interface Group { id: string; label: string; job: string; tier: { name: string; unit: string; values: number[]; note: string }; methods: Method[]; notes: string[]; }
const memo = <T>(f: (n: number) => T) => { const m = new Map<number, T>(); return (n: number) => { if (!m.has(n)) m.set(n, f(n)); return m.get(n)!; }; };
const boxes = memo((n) => makeBoxes(n)); const grids = memo((n) => makeGrid(n)); const perm = simplexTable();
export const GROUPS: Group[] = [
  { id: "broadphase", label: "Finding overlapping pairs", job: "Every pair of axis-aligned boxes that overlap, rebuilt from scratch, as a physics broadphase does each step.",
    tier: { name: "boxes", unit: "boxes", values: [4000, 1000, 250], note: "Fewer active bodies is the downgrade: sleep resting bodies or split the world." },
    methods: [
      { id: "brute", label: "Test every pair (baseline)", card: null, tradeoff: "No setup and no memory, but the work grows with the square of the box count. Fine for a few hundred boxes.", run: (n) => pairsBrute(boxes(n)).length },
      { id: "sweep-and-prune", label: "Sort and sweep on one axis", card: "physics.sweep-and-prune", tradeoff: "Sorting dominates. This harness sorts from scratch every call, the worst case; engines that keep the list sorted between frames pay much less when bodies move a little. Slows down when many boxes share the same x range.", run: (n) => pairsSweep(boxes(n)).length },
      { id: "spatial-hash", label: "Uniform grid (spatial hash)", card: "physics.spatial-hash-grid", tradeoff: "Near-linear when boxes are similar in size to the cell; a few very large boxes land in many cells and slow it down. Uses memory for the cell lists.", run: (n) => pairsGrid(boxes(n)).length },
    ], notes: ["All three return exactly the same pairs; tests/budget.test.ts checks this.", "Boxes are 2D; a 3D version does more work per test but keeps the same ordering."] },
  { id: "grid-paths", label: "Paths on a grid", job: "The shortest 4-connected path from one corner of a grid with 25% walls to the opposite corner.",
    tier: { name: "grid", unit: "cells per side", values: [256, 128, 64], note: "A coarser grid, or a hierarchy that plans on a coarse grid first, is the downgrade." },
    methods: [
      { id: "a-star", label: "A* with a distance estimate (baseline)", card: null, tradeoff: "One path for one agent. The estimate steers the search toward the goal, so it usually visits far fewer cells than Dijkstra.", run: (n) => pathAStar(grids(n)).cost },
      { id: "dijkstra", label: "Dijkstra (no estimate)", card: "ai.dijkstra-safety-maps", tradeoff: "Spreads evenly in all directions. Slower for one path, but the same pass gives distances to many places, which Dijkstra maps reuse for fleeing and safety.", run: (n) => pathDijkstra(grids(n)).cost },
      { id: "flow-field", label: "Flow field from the goal", card: "ai.flow-field-pathfinding", tradeoff: "One pass covers the whole grid, so its cost is shared by every agent heading to the same goal. For one agent it does more work than A*; for hundreds it is usually cheaper than one A* each.", run: (n) => flowField(grids(n)).cost },
    ], notes: ["All three give the same path length; tests/budget.test.ts checks this.", "The flow field's time is for one update serving any number of agents; A* and Dijkstra are per agent."] },
  { id: "fractal-noise", label: "Fractal noise detail", job: "A 256 x 256 field of 2D simplex noise summed over octaves, as used for terrain heights or textures.",
    tier: { name: "octaves", unit: "octaves", values: [8, 4, 2, 1], note: "Fewer octaves is the downgrade: each one adds finer detail and costs about the same as the first." },
    methods: [
      { id: "simplex-fbm", label: "Simplex noise, summed octaves", card: "procedural.fractal-noise", tradeoff: "Cost grows in step with the octave count. Dropping the finest octaves loses small detail first, which is often invisible at a distance.", run: (o) => fractalField(256, o, perm).checksum },
    ], notes: ["Single-threaded CPU code. A GPU shader does the same work per pixel in parallel and is not measured here."] },
];
export const groupById = (id: string) => GROUPS.find((g) => g.id === id);

// ---------- timing ----------
export interface Stat { method: string; tier: number; median_ms: number; p95_ms: number; min_ms: number; samples: number; answer: string; }
export interface Environment { id: string; label: string; runner: string; cpu?: string; cores?: number; os?: string; user_agent?: string; }
export const Measurement = z.object({
  format: z.literal(BUDGET_FORMAT), harness_version: z.number().int(), group: z.string().max(40),
  environment: z.object({ id: z.string().max(80), label: z.string().max(200), runner: z.string().max(40), cpu: z.string().max(120).optional(), cores: z.number().int().min(1).max(1024).optional(), os: z.string().max(80).optional(), user_agent: z.string().max(300).optional() }).strict(),
  measured_at: z.string().max(40), conditions: z.object({ warmup: z.number().int().min(0).max(100), samples: z.number().int().min(3).max(500), seed: z.literal("fixed") }).strict(),
  stats: z.array(z.object({ method: z.string().max(40), tier: z.number(), median_ms: z.number().min(0), p95_ms: z.number().min(0), min_ms: z.number().min(0), samples: z.number().int(), answer: z.string().max(40) }).strict()).max(60),
}).strict();
export type Measurement = z.infer<typeof Measurement>;
const now = () => (globalThis as any).performance.now() as number;
const q = (a: number[], p: number) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * (s.length - 1) + 0.5))]; };
/** Times every method at every tier with the same inputs. Each sample is one full run; at least 'samples' runs and 150 ms per cell. */
export async function measureGroup(group: Group, env: Environment, opts: { warmup?: number; samples?: number; minMs?: number; tick?: (done: number, total: number) => Promise<void> | void } = {}): Promise<Measurement> {
  const warmup = opts.warmup ?? 2, samples = opts.samples ?? 7, minMs = opts.minMs ?? 150; const stats: Stat[] = []; const total = group.methods.length * group.tier.values.length; let done = 0;
  for (const tier of group.tier.values) for (const m of group.methods) {
    let answer = ""; for (let i = 0; i < warmup; i++) answer = String(m.run(tier));
    const times: number[] = []; const t0 = now();
    while (times.length < samples || (now() - t0 < minMs && times.length < 200)) { const a = now(); answer = String(m.run(tier)); times.push(now() - a); }
    const r = (x: number) => Math.round(x * 1000) / 1000;
    stats.push({ method: m.id, tier, median_ms: r(q(times, 0.5)), p95_ms: r(q(times, 0.95)), min_ms: r(Math.min(...times)), samples: times.length, answer });
    done++; await opts.tick?.(done, total);
  }
  return { format: BUDGET_FORMAT, harness_version: HARNESS_VERSION, group: group.id, environment: env, measured_at: new Date().toISOString(), conditions: { warmup, samples, seed: "fixed" }, stats };
}

// ---------- evaluation against a frame budget ----------
export const BudgetQuery = z.object({ group: z.string().max(40), fps: z.number().min(10).max(500).default(60), share: z.number().min(0.5).max(100).default(10) }).strict();
export interface Verdict { method: string; label: string; card: string | null; tradeoff: string; rows: { tier: number; median_ms: number; p95_ms: number; share_of_budget: number; fits: boolean }[]; fits_at_largest: boolean; largest_tier_that_fits: number | null; downgrade: string | null; }
/** Checks one measurement set against a budget. Returns problems instead of numbers when the set does not match the harness or the group. */
export function evaluate(group: Group, m: Measurement, fps: number, share: number) {
  const problems: string[] = [];
  if (m.group !== group.id) problems.push("measurement is for " + m.group + ", not " + group.id);
  if (m.harness_version !== HARNESS_VERSION) problems.push("measured with harness version " + m.harness_version + "; this registry uses version " + HARNESS_VERSION + ", so the numbers are not comparable");
  const known = new Set(group.methods.map((x) => x.id));
  for (const s of m.stats) if (!known.has(s.method) || !group.tier.values.includes(s.tier)) problems.push("unknown method or tier: " + s.method + " at " + s.tier);
  const frame_ms = 1000 / fps, budget_ms = frame_ms * share / 100;
  if (problems.length) return { ok: false as const, problems, frame_ms, budget_ms };
  const verdicts: Verdict[] = group.methods.map((x) => {
    const rows = group.tier.values.map((tier) => { const s = m.stats.find((y) => y.method === x.id && y.tier === tier); return s ? { tier, median_ms: s.median_ms, p95_ms: s.p95_ms, share_of_budget: Math.round((s.p95_ms / budget_ms) * 1000) / 10, fits: s.p95_ms <= budget_ms } : null; }).filter(Boolean) as Verdict["rows"];
    const fitting = rows.filter((r) => r.fits).map((r) => r.tier); const largest = group.tier.values[0];
    const best = fitting.length ? fitting.reduce((a, b) => (group.tier.values.indexOf(a) < group.tier.values.indexOf(b) ? a : b)) : null;
    const fitsLargest = rows.some((r) => r.tier === largest && r.fits);
    return { method: x.id, label: x.label, card: x.card, tradeoff: x.tradeoff, rows, fits_at_largest: fitsLargest, largest_tier_that_fits: best, downgrade: fitsLargest ? null : best != null ? "Fits at " + best + " " + group.tier.unit + ". " + group.tier.note : "Does not fit at any measured size on this machine. " + group.tier.note };
  });
  // the cheapest method at the largest tier, by p95, among those measured
  const atLargest = verdicts.map((v) => ({ v, r: v.rows.find((r) => r.tier === group.tier.values[0]) })).filter((x) => x.r).sort((a, b) => a.r!.p95_ms - b.r!.p95_ms);
  return { ok: true as const, frame_ms: Math.round(frame_ms * 1000) / 1000, budget_ms: Math.round(budget_ms * 1000) / 1000, rule: "A method fits when its 95th-percentile time is within the budget. Only numbers from this one environment are compared.", environment: m.environment, measured_at: m.measured_at, harness_version: m.harness_version, cheapest_at_largest: atLargest[0]?.v.method ?? null, verdicts };
}
export function groupView(g: Group) { return { id: g.id, label: g.label, job: g.job, tier: g.tier, notes: g.notes, methods: g.methods.map(({ run, ...m }) => m) }; }
