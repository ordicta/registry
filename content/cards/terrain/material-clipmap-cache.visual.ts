import { define, backdrop, vignette, tag, pal, css, INK, MUTED, noise2, fbm } from "../../../packages/visuals/src/kit.ts";
// Nested material rings around a moving look-at point; only the strips that slide into view are regenerated (highlighted).
const noise = fbm(noise2(7), 4);
type Ring = { half: number; tpm: number; cx: number; cy: number; dirty: [number, number, number, number][] };
const RINGS = 5;
function look(t: number): [number, number] { return [Math.sin(t * Math.PI * 2) * 110, Math.cos(t * Math.PI * 2 * 0.5) * 40]; }
function compute(t: number): Ring[] {
  const out: Ring[] = [];
  for (let k = 0; k < RINGS; k++) { const [lx, ly] = look(t); const tpm = 8 / Math.pow(2, k); const half = 64 / tpm;
    const cx = Math.round(lx * tpm) / tpm, cy = Math.round(ly * tpm) / tpm;
    const [px, py] = look(Math.max(0, t - 0.012)); const ox = Math.round(px * tpm) / tpm, oy = Math.round(py * tpm) / tpm;
    const dirty: Ring["dirty"] = [];
    if (cx !== ox) { const w = Math.abs(cx - ox); dirty.push(cx > ox ? [cx + half - w, cy - half, w, 2 * half] : [cx - half, cy - half, w, 2 * half]); }
    if (cy !== oy) { const h = Math.abs(cy - oy); dirty.push(cy > oy ? [cx - half, cy + half - h, 2 * half, h] : [cx - half, cy - half, 2 * half, h]); }
    out.push({ half, tpm, cx, cy, dirty }); }
  return out;
}
export default define<null>({ domain: "terrain", seed: 7, params: { rings: RINGS, size: 128 }, illustrative: true, animated: true, seconds: 14,
  alt: "Top-down view of five nested square rings of cached terrain material centred on a moving look-at point, finest and smallest in the middle, each coarser ring twice as wide per texel. Each ring is filled with a blended grass, dirt and rock pattern standing in for the cached material. As the centre moves, the thin strips of each ring that slide onto new ground are highlighted as the texels regenerated this frame.",
  setup: () => null,
  draw(g) { backdrop(g, "terrain", false); const { ctx } = g; const p = pal("terrain");
    const rings = compute(g.t); const S = 1.2; const ox = 320, oy = 192; ctx.save(); ctx.beginPath(); ctx.rect(8, 36, 624, 290); ctx.clip();
    for (let k = RINGS - 1; k >= 0; k--) { const r = rings[k];
      const x = ox + (r.cx - r.half) * S, y = oy + (r.cy - r.half) * S, w = 2 * r.half * S;
      const cell = Math.max(2, Math.min(10, 1.5 * Math.pow(1.8, k)));
      for (let yy = y; yy < y + w; yy += cell) for (let xx = x; xx < x + w; xx += cell) {
        const wx = (xx - ox) / S, wy = (yy - oy) / S; const n = noise(wx * 0.012 + 3, wy * 0.012 + 1);
        const c = n < 0.45 ? [0.25, 0.42, 0.24] : n < 0.58 ? [0.45, 0.38, 0.25] : [0.55, 0.54, 0.5];
        ctx.fillStyle = css([c[0], c[1], c[2]], 0.55 + 0.08 * (RINGS - k)); ctx.fillRect(xx, yy, cell + 0.3, cell + 0.3); }
      ctx.strokeStyle = css(p.A, 0.8); ctx.lineWidth = 1; ctx.strokeRect(x, y, w, w);
      for (const [dx, dy, dw, dh] of r.dirty) { ctx.fillStyle = "rgba(255,214,102,0.75)"; ctx.fillRect(ox + dx * S, oy + dy * S, Math.max(1.5, dw * S), Math.max(1.5, dh * S)); }
    }
    const [lx, ly] = look(g.t); ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(ox + lx * S, oy + ly * S, 4, 0, Math.PI * 2); ctx.fill();
    ctx.restore(); tag(g, "look-at", ox + lx * S + 7, oy + ly * S + 3, { size: 9 });
    ctx.fillStyle = "rgba(255,214,102,0.75)"; ctx.fillRect(470, 318, 12, 8); tag(g, "strips regenerated", 487, 326, { size: 9, color: MUTED });
    tag(g, "finest ring", 20, 330, { size: 9, color: p.a });
    vignette(g, 0.25); tag(g, "Material clipmaps: nested caches, only slid-in strips regenerated", 16, 24, { maxW: 610, color: INK }); } });
