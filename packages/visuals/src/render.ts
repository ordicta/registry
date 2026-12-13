// Renders one visual into a canvas. Used by scripts/visuals.ts (stills) and by the web app (live previews).
import { W, H, rng, type Visual, type G } from "./kit.ts";
const states = new WeakMap<Visual, any>();
export function stateOf(v: Visual) { let s = states.get(v); if (s === undefined) { s = v.setup(rng(v.seed)); states.set(v, s); } return s; }
export function drawInto(ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D, pw: number, ph: number, v: Visual, t: number, still: boolean) {
  const s = stateOf(v); ctx.save(); ctx.setTransform(pw / W, 0, 0, ph / H, 0, 0); ctx.clearRect(0, 0, W, H); v.draw({ ctx, pw, ph, t, still } as G, s); ctx.restore();
}
/** Stills: returns a data URL. With t given and no mime, returns timings for the live-preview budget instead. */
export async function render(v: Visual, pw: number, ph: number, t: number | null, mime: string | null, q = 0.85) {
  const c = document.createElement("canvas"); c.width = pw; c.height = ph; const ctx = c.getContext("2d")!;
  const a = performance.now(); stateOf(v); const setupMs = performance.now() - a;
  const b = performance.now(); drawInto(ctx, pw, ph, v, t ?? v.stillAt ?? 0.6, t === null); const drawMs = performance.now() - b;
  if (!mime) { const n = 4, c0 = performance.now(); for (let i = 0; i < n; i++) drawInto(ctx, pw, ph, v, ((t ?? 0) + i * 0.05) % 1, false); return { setupMs, drawMs: (performance.now() - c0) / n }; }
  return { url: c.toDataURL(mime, q), setupMs, drawMs };
}
