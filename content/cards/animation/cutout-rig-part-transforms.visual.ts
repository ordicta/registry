import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
export default define<null>({ domain: "animation", seed: 61, params: {}, illustrative: true, animated: true, seconds: 8, stillAt: 0.4,
  alt: "A painted cut-out character made of separate parts: head, torso, upper and lower arms, thighs, shins and feet. On the left the parts are shown apart with pivot dots at their joints. On the right the assembled character walks, each limb rotating around its joint pivot, with far limbs drawn behind the torso and near limbs in front.",
  setup: () => null,
  draw(g) { backdrop(g, "animation", false); const { ctx } = g; const T = g.t * 8; const ph = T * 2.2;
    function limb(x: number, y: number, a: number, len: number, w: number, c: string) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = c; rrect(ctx, -w / 2, 0, w, len, w / 2); ctx.fill(); ctx.restore(); return [x + Math.sin(a) * len, y + Math.cos(a) * len]; }
    function person(cx: number, cy: number, p: number, spread: number) {
      const sw = Math.sin(p) * 0.5;
      const skin = "#e8b48c", cloth = "#3f6fb5", pants = "#3a3a55";
      const hipY = cy + 20;
      // far limbs
      let k = limb(cx - 8 - spread, hipY + spread, -sw, 40, 13, "#2c2c44"); limb(k[0], k[1], -sw + 0.3, 36, 11, "#2c2c44");
      limb(cx - 16 - spread, cy - 30 - spread, sw, 34, 11, "#b88a6a");
      ctx.fillStyle = cloth; rrect(ctx, cx - 20, cy - 40, 40, 62, 8); ctx.fill();
      ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(cx, cy - 60 - spread * 1.5, 18, 0, 7); ctx.fill();
      k = limb(cx + 8 + spread, hipY + spread, sw, 40, 13, pants); const f = limb(k[0], k[1], sw - 0.3, 36, 11, pants);
      ctx.fillStyle = "#222"; ctx.fillRect(f[0] - 4, f[1] - 3, 18, 7);
      const a2 = limb(cx + 16 + spread, cy - 30 - spread, -sw, 34, 11, skin); limb(a2[0], a2[1], -sw - 0.4, 30, 9, skin);
      for (const [jx, jy] of [[cx + 8, hipY], [cx - 8, hipY], [cx + 16, cy - 30], [cx - 16, cy - 30], [cx, cy - 42]]) { ctx.fillStyle = "#f2c14e"; ctx.beginPath(); ctx.arc(jx + (jx > cx ? spread : jx < cx ? -spread : 0), jy, 3.5, 0, 7); ctx.fill(); } }
    person(170, 170, 0, 26); person(450, 170, ph, 0);
    tag(g, "parts with pivots", 110, 330, { size: 12, color: INK }); tag(g, "assembled and animated", 380, 330, { size: 12, color: INK });
    vignette(g, 0.2); tag(g, "Cut-out rig: parts rotate around their joint pivots", 16, 24, { maxW: 610, color: INK }); } });
