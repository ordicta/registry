// Copy the exact demo state: a versioned, validated snapshot of a browser demo (parameters and frame) that can be
// copied as JSON, described in words for text-only models, and restored from a replay link.
// Only public demo values go into a state or link: no notes, files or anything typed elsewhere on the page.
export const DEMO_STATE_FORMAT = "subsystem-registry.demo-state.v1";

export interface ParamSpec { min: number; max: number; step?: number; integer?: boolean; unit: string; label: string; }
export interface DemoSpec { version: number; card: string; frames: number; params: Record<string, ParamSpec>; defaults: Record<string, number>; describe(p: Record<string, number>, frame: number): string; }
export interface DemoState { format: typeof DEMO_STATE_FORMAT; demo: string; version: number; card: string; frame: number; params: Record<string, number>; description: string; replay?: string; }

// ---- DDA grid traversal (Amanatides and Woo), shared by the demo and its description so both show the same walk ----
export const DDA_GRID = { cols: 12, rows: 7, origin: [0.5, 0.5] as [number, number], solid: ["9,4", "9,5", "10,4", "6,6", "4,0", "7,1"] };
export function ddaTrace(ox: number, oy: number, dx: number, dy: number, grid = DDA_GRID) {
  const solid = new Set(grid.solid); const path: { c: [number, number]; t: number; axis: string }[] = [];
  let cx = Math.floor(ox), cy = Math.floor(oy); const sx = Math.sign(dx), sy = Math.sign(dy);
  const tdx = dx ? Math.abs(1 / dx) : Infinity, tdy = dy ? Math.abs(1 / dy) : Infinity;
  let tmx = dx ? (sx > 0 ? cx + 1 - ox : ox - cx) * tdx : Infinity, tmy = dy ? (sy > 0 ? cy + 1 - oy : oy - cy) * tdy : Infinity;
  path.push({ c: [cx, cy], t: 0, axis: "-" });
  for (let i = 0; i < 40; i++) {
    let t: number, axis: string;
    if (tmx < tmy) { cx += sx; t = tmx; tmx += tdx; axis = "x"; } else { cy += sy; t = tmy; tmy += tdy; axis = "y"; }
    if (cx < 0 || cy < 0 || cx >= grid.cols || cy >= grid.rows) break;
    path.push({ c: [cx, cy], t, axis }); if (solid.has(cx + "," + cy)) break;
  }
  return path;
}
export const ddaDir = (deg: number) => { const r = (deg * Math.PI) / 180; return [Math.cos(r), Math.sin(r)] as [number, number]; };

import { JUMP_PARAM_SPECS, JUMP_DEFAULTS, describeJump, toJumpParams } from "./feel.ts";
const r2 = (x: number) => Math.round(x * 100) / 100;
export const DEMO_SPECS: Record<string, DemoSpec> = {
  dda: {
    version: 1, card: "voxels.dda-grid-traversal", frames: 24,
    params: { angle: { min: -180, max: 180, step: 0.1, unit: "degrees", label: "ray angle" } },
    defaults: { angle: r2((Math.atan2(0.42, 1) * 180) / Math.PI) },
    describe(p, frame) {
      const [dx, dy] = ddaDir(p.angle); const path = ddaTrace(DDA_GRID.origin[0], DDA_GRID.origin[1], dx, dy);
      const n = Math.min(path.length, frame + 1); const last = path[n - 1]; const hit = DDA_GRID.solid.includes(last.c.join(","));
      return "Grid of " + DDA_GRID.cols + " by " + DDA_GRID.rows + " unit cells with solid cells at " + DDA_GRID.solid.map((s) => "(" + s + ")").join(", ") + ". A ray starts at (0.5, 0.5) at " + p.angle + " degrees (direction " + r2(dx) + ", " + r2(dy) + "). Frame " + frame + " shows step " + (n - 1) + " of the walk: cells " + path.slice(0, n).map((s) => "(" + s.c.join(",") + ")").join(" ") + (last.axis !== "-" ? "; the last step crossed a " + last.axis + " boundary at t = " + r2(last.t) : "") + (hit ? "; the ray has hit a solid cell." : ".");
    },
  },
  fbm: {
    version: 1, card: "procedural.fractal-noise", frames: 400,
    params: { octaves: { min: 1, max: 8, integer: true, unit: "count", label: "octaves" }, gain: { min: 0.2, max: 0.8, step: 0.05, unit: "ratio", label: "gain" }, lacunarity: { min: 1.5, max: 3, step: 0.1, unit: "ratio", label: "lacunarity" } },
    defaults: { octaves: 5, gain: 0.5, lacunarity: 2 },
    describe(p, frame) { return "Fractal noise (2D simplex, fixed permutation seed 1) summed over " + p.octaves + " octaves; each octave's amplitude is multiplied by gain " + p.gain + " and its frequency by lacunarity " + p.lacunarity + ". Base frequency 3 cycles across the 120 by 120 image, drifting by " + r2(frame * 0.02) + " units at frame " + frame + ". Values are normalised to 0 to 1 and shown as a dark-blue to light-blue ramp. This is a simplified browser demonstration, not engine output."; },
  },
  jump: {
    version: 1, card: "gameplay.platformer-game-feel", frames: 1,
    params: JUMP_PARAM_SPECS, defaults: { ...JUMP_DEFAULTS },
    describe(p) { return describeJump(toJumpParams(p)); },
  },
  noise: {
    version: 1, card: "procedural.noise-simplex", frames: 400, params: {}, defaults: {},
    describe(_p, frame) { return "One octave of 2D simplex noise (fixed permutation seed 1), base frequency 3 cycles across a 120 by 120 image, drifting by " + r2(frame * 0.02) + " units at frame " + frame + ". This is a simplified browser demonstration, not engine output."; },
  },
};

export type StateResult = { ok: true; state: DemoState } | { ok: false; error: string };
/** Checks a state against its demo's spec: known demo and version, every parameter present and in range, frame in range. */
export function validateDemoState(raw: unknown): StateResult {
  const s = raw as any;
  if (!s || typeof s !== "object") return { ok: false, error: "not a demo state" };
  if (s.format !== DEMO_STATE_FORMAT) return { ok: false, error: "unknown format" };
  const spec = DEMO_SPECS[s.demo]; if (!spec) return { ok: false, error: "unknown demo " + String(s.demo).slice(0, 40) };
  if (s.version !== spec.version) return { ok: false, error: "unsupported version " + s.version + " for demo " + s.demo + " (this site reads version " + spec.version + ")" };
  if (!Number.isInteger(s.frame) || s.frame < 0 || s.frame >= spec.frames) return { ok: false, error: "frame must be a whole number from 0 to " + (spec.frames - 1) };
  const params: Record<string, number> = {}; const given = s.params ?? {};
  if (typeof given !== "object") return { ok: false, error: "params must be an object" };
  for (const k of Object.keys(given)) if (!spec.params[k]) return { ok: false, error: "unknown parameter " + k.slice(0, 40) };
  for (const [k, ps] of Object.entries(spec.params)) {
    const v = given[k]; if (typeof v !== "number" || !Number.isFinite(v)) return { ok: false, error: "parameter " + k + " is missing or not a number" };
    if (v < ps.min || v > ps.max) return { ok: false, error: "parameter " + k + " must be between " + ps.min + " and " + ps.max };
    if (ps.integer && !Number.isInteger(v)) return { ok: false, error: "parameter " + k + " must be a whole number" };
    params[k] = v;
  }
  return { ok: true, state: makeDemoState(s.demo, params, s.frame) };
}
export function makeDemoState(demo: string, params: Record<string, number>, frame: number, base = ""): DemoState {
  const spec = DEMO_SPECS[demo];
  const st: DemoState = { format: DEMO_STATE_FORMAT, demo, version: spec.version, card: spec.card, frame, params, description: spec.describe(params, frame) };
  st.replay = base + "/cards/" + spec.card + "?demo=" + encodeReplay(st);
  return st;
}
// Replay links carry only demo, version, frame and params, as base64url JSON.
const b64u = (s: string) => btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
export function encodeReplay(s: Pick<DemoState, "demo" | "version" | "frame" | "params">) { return b64u(JSON.stringify({ d: s.demo, v: s.version, f: s.frame, p: s.params })); }
export function decodeReplay(token: string): StateResult {
  if (!token || token.length > 600 || !/^[A-Za-z0-9_-]+$/.test(token)) return { ok: false, error: "the replay link is damaged" };
  let o: any; try { o = JSON.parse(atob(token.replace(/-/g, "+").replace(/_/g, "/"))); } catch { return { ok: false, error: "the replay link is damaged" }; }
  return validateDemoState({ format: DEMO_STATE_FORMAT, demo: o?.d, version: o?.v, frame: o?.f, params: o?.p });
}
