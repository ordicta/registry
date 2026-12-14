import { define, backdrop, vignette, tag, pal, clamp, mix, ease, rrect, dot, glowLine, W, H } from "../../../packages/visuals/src/kit.ts";
// rectpack2D-style packing run for real: rectangles sorted by area go into the first empty space that fits; the space is split
// into two along the longer leftover side (bigger and lesser), and an exact fit removes it. Outlines show the empty spaces left.
type Rc = { x: number; y: number; w: number; h: number };
export default define({ domain: "tooling", seed: 9, params: { bin: "300x300", rects: 70, order: "area, descending" }, illustrative: true, animated: true, seconds: 8, stillAt: 1,
  alt: "A square bin filling up with 70 coloured rectangles, largest first, as the packer places each one in the first empty space that fits and splits what is left into two smaller spaces. Thin outlines mark the remaining empty spaces, and a counter shows how much of the bin is used.",
  setup(R) {
    const rects = Array.from({ length: 70 }, () => ({ w: 8 + Math.floor(R() ** 1.6 * 70), h: 8 + Math.floor(R() ** 1.6 * 60) })).sort((a, b) => b.w * b.h - a.w * a.h);
    let spaces: Rc[] = [{ x: 0, y: 0, w: 300, h: 300 }]; const placed: (Rc & { k: number })[] = []; const snaps: Rc[][] = [];
    rects.forEach((r, k) => {
      for (let i = spaces.length - 1; i >= 0; i--) { const sp = spaces[i]; if (r.w > sp.w || r.h > sp.h) continue; const fw = sp.w - r.w, fh = sp.h - r.h; spaces.splice(i, 1);
        if (fw > 0 || fh > 0) { const big: Rc = fw > fh ? { x: sp.x + r.w, y: sp.y, w: fw, h: sp.h } : { x: sp.x, y: sp.y + r.h, w: sp.w, h: fh }; const less: Rc = fw > fh ? { x: sp.x, y: sp.y + r.h, w: r.w, h: fh } : { x: sp.x + r.w, y: sp.y, w: fw, h: r.h }; if (big.w > 0 && big.h > 0) spaces.push(big); if (less.w > 0 && less.h > 0) spaces.push(less); }
        placed.push({ x: sp.x, y: sp.y, w: r.w, h: r.h, k }); break; }
      snaps.push(spaces.map((s) => ({ ...s })));
    });
    return { placed, snaps, n: rects.length };
  },
  draw(g, s) {
    backdrop(g, "tooling"); const { ctx } = g; const p = pal("tooling"); const k = g.still ? s.n : Math.max(1, Math.ceil(ease(clamp(g.t / 0.85)) * s.n));
    const S = 300, sc = 320 / S, ox = 300, oy = 20; ctx.fillStyle = "rgba(255,255,255,.04)"; ctx.fillRect(ox, oy, S * sc, S * sc); ctx.strokeStyle = "rgba(255,255,255,.3)"; ctx.strokeRect(ox + 0.5, oy + 0.5, S * sc, S * sc);
    let area = 0; for (const r of s.placed) { if (r.k >= k) continue; area += r.w * r.h; ctx.fillStyle = "hsl(" + ((r.k * 37) % 360) + ",55%," + (r.k === k - 1 ? 66 : 50) + "%)"; ctx.fillRect(ox + r.x * sc + 0.5, oy + r.y * sc + 0.5, r.w * sc - 1, r.h * sc - 1); }
    ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.setLineDash([3, 3]); for (const e of s.snaps[k - 1]) ctx.strokeRect(ox + e.x * sc + 0.5, oy + e.y * sc + 0.5, e.w * sc - 1, e.h * sc - 1); ctx.setLineDash([]);
    tag(g, "rectangle " + k + " of " + s.n + " placed", 24, 40, { color: p.glow, maxW: 240 });
    tag(g, Math.round((area / (S * S)) * 100) + "% of the bin used", 24, 70, { maxW: 240 });
    tag(g, s.snaps[k - 1].length + " empty spaces (dashed)", 24, 100, { maxW: 240 });
    tag(g, "largest first, first space that fits, split in two", 24, 320, { size: 10, maxW: 260 }); vignette(g, 0.3);
  } });
