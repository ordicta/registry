// Plan a level in space: a 2.5D grid of floor heights checked against a player capsule. Finds the route from start
// through checkpoints to goal, the narrowest squeeze on it, steps, jumps and drops, and where the landmarks can be seen
// from. Pure arithmetic on the grid; the same code runs in the browser, the API and the CLI.
import { z } from "zod";

export const LEVEL_PLAN_FORMAT = "subsystem-registry.level-plan.v1";
export const LEVEL_CHECK_FORMAT = "subsystem-registry.level-check.v1";
const MAX = 64;
const Cell = z.tuple([z.number().int().min(0), z.number().int().min(0)]);
export const LevelPlan = z.object({
  format: z.literal(LEVEL_PLAN_FORMAT).optional(),
  name: z.string().max(80).optional(),
  cell_m: z.number().min(0.1).max(20),
  /** rows of floor heights in metres, row 0 at the top; null is a pit with no floor */
  heights: z.array(z.array(z.number().min(-1000).max(1000).nullable()).min(2).max(MAX)).min(2).max(MAX),
  /** optional rows of ceiling heights in metres (null or missing: open sky) */
  ceilings: z.array(z.array(z.number().min(-1000).max(1000).nullable()).max(MAX)).max(MAX).optional(),
  capsule: z.object({ radius: z.number().min(0.05).max(10), height: z.number().min(0.1).max(20), max_step: z.number().min(0).max(10), jump_height: z.number().min(0).max(20).default(0), max_drop: z.number().min(0).max(100), eye_height: z.number().min(0.05).max(20) }).strict(),
  start: Cell, goal: Cell, checkpoints: z.array(Cell).max(16).default([]),
  landmarks: z.array(z.object({ name: z.string().min(1).max(40), at: Cell, height: z.number().min(0).max(1000) }).strict()).max(16).default([]),
  requirements: z.object({ max_blind_m: z.number().min(0).max(10000).optional(), min_margin_m: z.number().min(0).max(10).optional(), allow_jumps: z.boolean().optional() }).strict().default({}),
}).strict().superRefine((p, ctx) => {
  const w = p.heights[0].length; if (p.heights.some((r) => r.length !== w)) ctx.addIssue({ code: "custom", path: ["heights"], message: "every row must have the same length" });
  if (p.ceilings && (p.ceilings.length !== p.heights.length || p.ceilings.some((r) => r.length !== w))) ctx.addIssue({ code: "custom", path: ["ceilings"], message: "ceilings must match the size of heights" });
  const inside = (c: [number, number]) => c[0] < w && c[1] < p.heights.length;
  for (const [k, c] of [["start", p.start], ["goal", p.goal], ...p.checkpoints.map((c, i) => ["checkpoints." + i, c]), ...p.landmarks.map((l, i) => ["landmarks." + i + ".at", l.at])] as [string, [number, number]][]) if (!inside(c)) ctx.addIssue({ code: "custom", path: k.split("."), message: "cell [" + c + "] is outside the " + w + " x " + p.heights.length + " grid" });
});
export type LevelPlan = z.infer<typeof LevelPlan>;
type XY = [number, number];
export interface LevelCheck { id: string; label: string; status: "pass" | "fail" | "info"; found: string; expected: string; note?: string; at?: XY[] }

const r2 = (n: number) => Math.round(n * 100) / 100;

/** Distance from each cell's centre to the nearest thing the capsule would bump into from that floor: a rise taller
 * than max_step, or the edge of the map. Capped at the search window, which is what "at least" means in reports. */
export function clearanceMap(p: LevelPlan) {
  const H = p.heights.length, W = p.heights[0].length, cs = p.cell_m; const win = Math.ceil(p.capsule.radius / cs + 1.5); const cap = (win - 0.5) * cs;
  const out: (number | null)[][] = [];
  for (let y = 0; y < H; y++) { const row: (number | null)[] = []; for (let x = 0; x < W; x++) { const h = p.heights[y][x]; if (h === null) { row.push(null); continue; }
    let best = cap;
    for (let dy = -win; dy <= win; dy++) for (let dx = -win; dx <= win; dx++) { if (!dx && !dy) continue; const nx = x + dx, ny = y + dy;
      const blocked = nx < 0 || ny < 0 || nx >= W || ny >= H ? true : p.heights[ny][nx] !== null && (p.heights[ny][nx] as number) - h > p.capsule.max_step;
      if (!blocked) continue; const ex = Math.max(0, Math.abs(dx) - 0.5) * cs, ey = Math.max(0, Math.abs(dy) - 0.5) * cs; const d = Math.hypot(ex, ey); if (d < best) best = d; }
    row.push(r2(best)); } out.push(row); }
  return { clearance: out, cap: r2(cap) };
}

interface Leg { from: XY; to: XY; path: XY[] | null; length_m: number; }
/** Cheapest walkable route between two cells (8 directions, no corner cutting), honouring steps, jumps, drops, the
 * capsule's radius and headroom. */
export function findPath(p: LevelPlan, clear: (number | null)[][], from: XY, to: XY, allowJumps: boolean): XY[] | null {
  const H = p.heights.length, W = p.heights[0].length, c = p.capsule; const idx = (x: number, y: number) => y * W + x;
  const fits = (x: number, y: number) => { const h = p.heights[y]?.[x]; if (h === null || h === undefined) return false; const cl = clear[y][x]; if (cl === null || cl + 1e-9 < c.radius) return false; const ceil = p.ceilings?.[y]?.[x]; return ceil === null || ceil === undefined || ceil - h >= c.height; };
  const step = (ax: number, ay: number, bx: number, by: number) => { const a = p.heights[ay][ax] as number, b = p.heights[by][bx] as number; const rise = b - a; if (rise > c.max_step && !(allowJumps && rise <= c.jump_height)) return false; return a - b <= c.max_drop; };
  if (!fits(from[0], from[1]) || !fits(to[0], to[1])) return null;
  const dist = new Float64Array(W * H).fill(Infinity), prev = new Int32Array(W * H).fill(-1), done = new Uint8Array(W * H);
  const heur = (x: number, y: number) => { const dx = Math.abs(x - to[0]), dy = Math.abs(y - to[1]); return (Math.max(dx, dy) + (Math.SQRT2 - 1) * Math.min(dx, dy)) * p.cell_m; };
  const open: [number, number][] = []; const push = (f: number, i: number) => { open.push([f, i]); let k = open.length - 1; while (k > 0) { const pk = (k - 1) >> 1; if (open[pk][0] <= open[k][0]) break; [open[pk], open[k]] = [open[k], open[pk]]; k = pk; } };
  const pop = () => { const top = open[0], last = open.pop()!; if (open.length) { open[0] = last; let k = 0; for (;;) { const l = 2 * k + 1, r = l + 1; let m = k; if (l < open.length && open[l][0] < open[m][0]) m = l; if (r < open.length && open[r][0] < open[m][0]) m = r; if (m === k) break; [open[m], open[k]] = [open[k], open[m]]; k = m; } } return top; };
  const s = idx(from[0], from[1]); dist[s] = 0; push(heur(from[0], from[1]), s);
  while (open.length) { const [, i] = pop(); if (done[i]) continue; done[i] = 1; const x = i % W, y = (i / W) | 0; if (x === to[0] && y === to[1]) break;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H || !fits(nx, ny) || !step(x, y, nx, ny)) continue;
      if (dx && dy && (!fits(x + dx, y) || !fits(x, y + dy) || !step(x, y, x + dx, y) || !step(x, y, x, y + dy))) continue;
      const j = idx(nx, ny); const nd = dist[i] + (dx && dy ? Math.SQRT2 : 1) * p.cell_m; if (nd < dist[j]) { dist[j] = nd; prev[j] = i; push(nd + heur(nx, ny), j); } } }
  const t = idx(to[0], to[1]); if (dist[t] === Infinity) return null;
  const path: XY[] = []; for (let k = t; k !== -1; k = prev[k]) path.push([k % W, (k / W) | 0]); return path.reverse();
}

/** Whether the top of a landmark can be seen from an eye at a cell, sampling the floor between them every quarter cell. */
export function canSee(p: LevelPlan, from: XY, eye: number, to: XY, top: number) {
  const h0 = (p.heights[from[1]][from[0]] ?? 0) + eye, h1 = (p.heights[to[1]][to[0]] ?? 0) + top; const n = Math.max(1, Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) * 4));
  for (let k = 1; k < n; k++) { const t = k / n; const x = Math.round(from[0] + (to[0] - from[0]) * t), y = Math.round(from[1] + (to[1] - from[1]) * t);
    if ((x === from[0] && y === from[1]) || (x === to[0] && y === to[1])) continue; const g = p.heights[y][x]; if (g !== null && g > h0 + (h1 - h0) * t) return false; }
  return true;
}

/** Runs every check. Accepts raw input; throws the zod error when the plan is not valid. */
export function checkLevel(raw: unknown) {
  const p = LevelPlan.parse(raw); const c = p.capsule; const req = p.requirements; const allowJumps = req.allow_jumps ?? c.jump_height > 0;
  const { clearance, cap } = clearanceMap(p); const checks: LevelCheck[] = [];
  const stops: XY[] = [p.start as XY, ...(p.checkpoints as XY[]), p.goal as XY]; const legs: Leg[] = [];
  for (let i = 0; i + 1 < stops.length; i++) { const path = findPath(p, clearance, stops[i], stops[i + 1], allowJumps); let len = 0; if (path) for (let k = 1; k < path.length; k++) len += Math.hypot(path[k][0] - path[k - 1][0], path[k][1] - path[k - 1][1]) * p.cell_m; legs.push({ from: stops[i], to: stops[i + 1], path, length_m: r2(len) }); }
  const broken = legs.filter((l) => !l.path); const label = (xy: XY) => "[" + xy[0] + "," + xy[1] + "]";
  checks.push({ id: "reachable", label: "Goal reachable", status: broken.length ? "fail" : "pass", found: broken.length ? "no route " + broken.map((l) => label(l.from) + " to " + label(l.to)).join(", ") : "route through " + (stops.length - 2) + " checkpoint" + (stops.length === 3 ? "" : "s") + ", " + r2(legs.reduce((a, l) => a + l.length_m, 0)) + " m", expected: "a walkable route from start" + (p.checkpoints.length ? " through every checkpoint in order" : "") + " to goal",
    note: broken.length ? "Something on the way is too tall to step" + (allowJumps ? " or jump" : "") + ", too far to drop, too narrow for a " + c.radius + " m radius, or too low for a " + c.height + " m capsule." : undefined, at: broken.map((l) => l.to) });
  const path: XY[] = legs.flatMap((l, i) => (l.path ? (i ? l.path.slice(1) : l.path) : []));
  if (!broken.length) {
    let narrow = Infinity, at: XY = path[0]; for (const [x, y] of path) { const v = clearance[y][x] as number; if (v < narrow) { narrow = v; at = [x, y]; } }
    const margin = r2(narrow - c.radius), need = req.min_margin_m ?? 0;
    checks.push({ id: "squeeze", label: "Narrowest squeeze", status: margin + 1e-9 >= need ? "pass" : "fail", found: (narrow >= cap ? "at least " : "") + narrow + " m from the centre line to the nearest wall at " + label(at) + " (" + margin + " m to spare)", expected: "at least " + r2(c.radius + need) + " m (capsule radius " + c.radius + (need ? " + margin " + need : "") + ")", at: [at],
      note: margin < 0.1 ? "Under 10 cm to spare: collision rounding or animation can snag here." : undefined });
    let jumps: XY[] = [], maxRise = 0, maxDrop = 0, dropAt: XY | null = null;
    for (let k = 1; k < path.length; k++) { const a = p.heights[path[k - 1][1]][path[k - 1][0]] as number, b = p.heights[path[k][1]][path[k][0]] as number; if (b - a > c.max_step) jumps.push(path[k]); maxRise = Math.max(maxRise, b - a); if (a - b > maxDrop) { maxDrop = a - b; dropAt = path[k]; } }
    checks.push({ id: "jumps", label: "Jumps needed", status: jumps.length && req.allow_jumps === false ? "fail" : "info", found: jumps.length ? jumps.length + " (" + jumps.map(label).join(", ") + ")" : "none; every rise is a step of " + c.max_step + " m or less", expected: allowJumps ? "jumps up to " + c.jump_height + " m allowed" : "no jumps", at: jumps });
    checks.push({ id: "drops", label: "Largest drop", status: "info", found: r2(maxDrop) + " m" + (dropAt ? " at " + label(dropAt) : ""), expected: "at most " + c.max_drop + " m", at: dropAt ? [dropAt] : [] });
    if (p.landmarks.length) {
      const seen = path.map((xy) => p.landmarks.map((l) => canSee(p, xy, c.eye_height, l.at as XY, l.height)));
      let blind = 0, worst = 0, ws = -1, we = -1, run = 0, rs = 0;
      for (let k = 0; k < path.length; k++) { const any = seen[k].some(Boolean); const seg = k ? Math.hypot(path[k][0] - path[k - 1][0], path[k][1] - path[k - 1][1]) * p.cell_m : 0;
        if (!any) { if (!run && !blind) rs = k; blind += k && !seen[k - 1].some(Boolean) ? seg : 0; run = 1; if (blind > worst) { worst = blind; ws = rs; we = k; } } else { blind = 0; run = 0; } }
      for (const [i, l] of p.landmarks.entries()) { const n = seen.filter((s) => s[i]).length; checks.push({ id: "landmark-" + i, label: "Landmark " + l.name, status: "info", found: "visible from " + Math.round((n / path.length) * 100) + "% of the route", expected: "seen with eyes " + c.eye_height + " m above the floor" }); }
      const limit = req.max_blind_m; const stretch = ws >= 0 ? path.slice(ws, we + 1) : [];
      checks.push({ id: "blind", label: "Longest stretch with no landmark in view", status: limit === undefined ? "info" : r2(worst) <= limit ? "pass" : "fail", found: ws < 0 ? "a landmark is in view from every step" : r2(worst) + " m from " + label(path[ws]) + " to " + label(path[we]), expected: limit === undefined ? "no limit set" : "at most " + limit + " m", at: stretch,
        note: limit !== undefined && worst > limit ? "Players lose their bearings here: raise a landmark, open a sightline or add a new one." : undefined });
    }
  }
  let walk = 0; for (const row of p.heights) for (const h of row) if (h !== null) walk++;
  const counts = { pass: checks.filter((x) => x.status === "pass").length, fail: checks.filter((x) => x.status === "fail").length, info: checks.filter((x) => x.status === "info").length };
  return { format: LEVEL_CHECK_FORMAT, name: p.name ?? null, size: { width: p.heights[0].length, height: p.heights.length, cell_m: p.cell_m, metres: [r2(p.heights[0].length * p.cell_m), r2(p.heights.length * p.cell_m)] }, verdict: counts.fail ? "needs changes" : "works for this capsule", counts, checks, route: broken.length ? null : path, floor_cells: walk,
    method: "Grid search over 8 directions with no corner cutting; clearance is the distance from a cell's centre to the nearest rise taller than a step, or the map edge; sightlines sample the floor every quarter cell. A 2.5D plan: overhangs and bridges are not modelled except through ceilings." };
}
export type LevelResult = ReturnType<typeof checkLevel>;

export function levelText(r: LevelResult) {
  return ["Level plan check" + (r.name ? " for " + r.name : "") + ": " + r.verdict + " (" + r.size.width + " x " + r.size.height + " cells of " + r.size.cell_m + " m).", ...r.checks.map((c) => "- " + c.label + ": " + c.status.toUpperCase() + ". Found " + c.found + "; expected " + c.expected + "." + (c.note ? " " + c.note : "")), r.method].join("\n");
}

/** A small sample level: a courtyard, a raised walkway reached by steps, a narrow gap, a pit and a tower landmark. */
export function sampleLevel(): LevelPlan {
  const W = 24, H = 18; const h: (number | null)[][] = Array.from({ length: H }, () => Array(W).fill(0));
  for (let x = 0; x < W; x++) { h[0][x] = 4; h[H - 1][x] = 4; } for (let y = 0; y < H; y++) { h[y][0] = 4; h[y][W - 1] = 4; }
  for (let y = 1; y < 12; y++) h[y][9] = 4; h[6][9] = 0; // a wall with a one-cell gap
  for (let x = 14; x < 22; x++) { h[4][x] = 1.2; h[5][x] = 1.2; } h[6][14] = 0.8; h[7][14] = 0.4; // walkway and steps
  for (let y = 11; y < 14; y++) for (let x = 12; x < 16; x++) h[y][x] = null; // a pit
  for (let y = 8; y < 11; y++) for (let x = 3; x < 6; x++) h[y][x] = 2.5; // a block that hides the tower
  h[3][19] = 1.2;
  return LevelPlan.parse({ format: LEVEL_PLAN_FORMAT, name: "Courtyard sample", cell_m: 1, heights: h, capsule: { radius: 0.4, height: 1.8, max_step: 0.45, jump_height: 0, max_drop: 2, eye_height: 1.6 }, start: [2, 15], goal: [20, 4], checkpoints: [[6, 6]], landmarks: [{ name: "Tower", at: [19, 2], height: 12 }], requirements: { max_blind_m: 12, min_margin_m: 0.05 } });
}
