import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
// Paper doll: separated layers on the left compose into a walking hero.
function part(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, c: string) { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); }
export default define<null>({ domain: "animation", seed: 6, params: { layers: 6 }, illustrative: true, animated: true, seconds: 10, stillAt: 0.7,
  alt: "On the left, six separate pixel layers of a hero are stacked apart: body, legs, clothes, hair, hat and weapon. They slide together onto one shared rig to form a complete hero, shown in three tint variants side by side. The composed hero then walks, its legs and arms swapping between frames while every layer stays aligned.",
  setup: () => null,
  draw(g) { backdrop(g, "animation", false); const { ctx } = g; const T = g.t * 10; const u = T % 10;
    const f = clamp(u / 3);
    const layers: [string, number, string][] = [["body", 0, "#f1c9a5"], ["legs", 1, "#3b4a7a"], ["clothes", 2, "#b3403a"], ["hair", 3, "#6b4226"], ["hat", 4, "#d9a441"], ["sword", 5, "#c8ccd4"]];
    const e = (1 - f) * 60;
    function hero(cx: number, cy: number, tint: string, frame: number, sep: number) {
      const p = 6;
      part(ctx, cx - 2 * p, cy - 6 * p - sep * 3, 4 * p, 4 * p, "#f1c9a5");
      part(ctx, cx - 2 * p, cy - 6 * p - sep * 3, 4 * p, p, "#6b4226");
      part(ctx, cx - 3 * p, cy - 7 * p - sep * 4, 6 * p, p, "#d9a441"); part(ctx, cx - 2 * p, cy - 8 * p - sep * 4, 4 * p, p, "#d9a441");
      part(ctx, cx - 2 * p, cy - 2 * p - sep * 2, 4 * p, 3 * p, tint);
      const sw = frame % 2 ? p : 0;
      part(ctx, cx - 2 * p, cy + p - sep, p + sw / 2, 3 * p, "#3b4a7a"); part(ctx, cx + p - sw / 2, cy + p - sep, p + sw / 2, 3 * p, "#3b4a7a");
      part(ctx, cx + 2 * p + sep * 0.5, cy - 4 * p - sep * 5, p / 2 + 1, 6 * p, "#c8ccd4"); }
    hero(170, 200, "#b3403a", 0, e);
    layers.forEach(([n, i]) => { if (e > 8) tag(g, n, 40, 110 + i * 36, { size: 11, color: MUTED }); });
    if (f >= 1) { const fr = Math.floor(T * 4); hero(340, 200 + Math.abs(Math.sin(T * 6)) * -3, "#3f7a8a", fr, 0); hero(480, 200 + Math.abs(Math.sin(T * 6 + 1)) * -3, "#6a4a9a", fr + 1, 0);
      tag(g, "tint variants share the rig", 330, 290, { size: 12, color: INK }); }
    tag(g, f < 1 ? "layers align on one rig" : "walk frames move limbs", 120, 330, { size: 12, color: INK });
    vignette(g, 0.2); tag(g, "Paper-doll hero built from layered parts", 16, 24, { maxW: 610, color: INK }); } });
