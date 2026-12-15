import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
// Top-down dungeon: dark ambient, warm torch on hero casting soft shadows from walls, cool lamp, HUD unaffected.
const WALLS: [number, number, number, number][] = [[150, 90, 24, 120], [300, 180, 120, 24], [470, 70, 24, 110], [80, 270, 140, 24]];
function shadowPoly(ctx: any, lx: number, ly: number, w: [number, number, number, number], ox: number, oy: number) { const [x, y, ww, hh] = w; const cs: [number, number][] = [[x, y], [x + ww, y], [x + ww, y + hh], [x, y + hh]];
  const edges = [[0, 1], [1, 2], [2, 3], [3, 0]]; const cx = x + ww / 2, cy = y + hh / 2;
  for (const [i, j] of edges) { const a = cs[i], b = cs[j]; const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; const nx = mx - cx, ny = my - cy; if ((lx + ox - mx) * nx + (ly + oy - my) * ny <= 0) continue;
    const far = 900; const da = Math.hypot(a[0] - lx - ox, a[1] - ly - oy) || 1, db = Math.hypot(b[0] - lx - ox, b[1] - ly - oy) || 1;
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(b[0] + (b[0] - lx - ox) / db * far, b[1] + (b[1] - ly - oy) / db * far); ctx.lineTo(a[0] + (a[0] - lx - ox) / da * far, a[1] + (a[1] - ly - oy) / da * far); ctx.closePath(); ctx.fill(); } }
export default define<null>({ domain: "lighting", seed: 5, params: { walls: 4 }, illustrative: true, animated: true, seconds: 12, stillAt: 0.5,
  alt: "A dark top-down dungeon with grey stone walls. A hero carrying a warm flickering torch walks around, lighting a pool of orange light that is blocked by walls, leaving soft-edged shadows stretching behind them. A cool blue lamp glows in the upper right. A health bar in the top-left corner stays fully bright.",
  setup: () => null,
  draw(g) { backdrop(g, "lighting", false); const { ctx } = g; const T = g.t * 12;
    // world
    ctx.save(); ctx.beginPath(); ctx.rect(0, 40, 640, 320); ctx.clip();
    ctx.fillStyle = "#4a4438"; ctx.fillRect(0, 40, 640, 320); ctx.strokeStyle = "rgba(0,0,0,0.12)"; for (let x = 0; x < 640; x += 24) { ctx.beginPath(); ctx.moveTo(x, 40); ctx.lineTo(x, 360); ctx.stroke(); } for (let y = 40; y < 360; y += 24) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(640, y); ctx.stroke(); }
    for (const [x, y, w, h] of WALLS) { ctx.fillStyle = "#7d776c"; ctx.fillRect(x, y, w, h); ctx.fillStyle = "#9a948a"; ctx.fillRect(x, y, w, 4); }
    const hx = 320 + Math.cos(T * 0.5) * 170, hy = 200 + Math.sin(T * 0.5) * 70;
    ctx.fillStyle = "#5aa0ff"; ctx.fillRect(hx - 6, hy - 8, 12, 18); ctx.fillStyle = "#f1d2b0"; ctx.beginPath(); ctx.arc(hx, hy - 13, 6, 0, 7); ctx.fill();
    // light map: start dark, add lights with destination? We'll draw darkness overlay using an offscreen-like approach: draw overlay with holes via destination-out on a separate layer not available; use globalCompositeOperation on main with a saved layer via clip only.
    const OC = (globalThis as any).OffscreenCanvas; const mk = () => new OC(320, 180); const lc = OC ? mk() : null; const tmp = OC ? mk() : null, smp = OC ? mk() : null, hole = OC ? mk() : null;
    if (lc) { const c = lc.getContext("2d"); c.setTransform(0.5,0,0,0.5,0,0); c.globalCompositeOperation = "source-over"; c.clearRect(0, 0, 640, 360); c.fillStyle = "rgba(4,6,14,0.86)"; c.fillRect(0, 40, 640, 320);
      const lights: [number, number, number, string, number][] = [[hx + 6, hy - 6, 150, "255,170,90", 1], [540, 250, 120, "120,170,255", 0.9]];
      const flick = 1 + 0.06 * Math.sin(T * 17) + 0.03 * Math.sin(T * 29);
      for (const [lx, ly, r, col, k] of lights) { const rr = r * (col.startsWith("255") ? flick : 1);
        // build light coverage with shadows in temp
        const t2 = tmp.getContext("2d"); t2.setTransform(1,0,0,1,0,0); t2.globalCompositeOperation = "source-over"; t2.globalAlpha = 1; t2.clearRect(0,0,320,180);
        const N = 4; for (let s = 0; s < N; s++) { const a = s / N * Math.PI * 2; const ox = Math.cos(a) * 5, oy = Math.sin(a) * 5;
          const sc = smp.getContext("2d"); sc.setTransform(1,0,0,1,0,0); sc.globalCompositeOperation = "source-over"; sc.clearRect(0,0,320,180); sc.setTransform(0.5,0,0,0.5,0,0); sc.fillStyle = "#fff"; sc.beginPath(); sc.arc(lx, ly, rr, 0, 7); sc.fill(); sc.globalCompositeOperation = "destination-out"; sc.fillStyle = "#000"; for (const w of WALLS) shadowPoly(sc, lx, ly, w, ox, oy);
          t2.globalAlpha = 1 / N; t2.setTransform(1,0,0,1,0,0); t2.drawImage(smp, 0, 0); t2.setTransform(0.5,0,0,0.5,0,0); }
        t2.globalAlpha = 1; t2.globalCompositeOperation = "source-in"; t2.setTransform(0.5,0,0,0.5,0,0); const gr = t2.createRadialGradient(lx, ly, 0, lx, ly, rr); gr.addColorStop(0, "rgba(" + col + "," + 0.86 * k + ")"); gr.addColorStop(0.6, "rgba(" + col + "," + 0.45 * k + ")"); gr.addColorStop(1, "rgba(" + col + ",0)"); t2.fillStyle = gr; t2.fillRect(0, 0, 640, 360);
        c.globalCompositeOperation = "destination-out"; const hc = hole.getContext("2d"); hc.setTransform(1,0,0,1,0,0); hc.globalCompositeOperation = "source-over"; hc.clearRect(0,0,320,180); hc.drawImage(tmp, 0, 0); hc.globalCompositeOperation = "source-in"; hc.fillStyle = "#fff"; hc.fillRect(0, 0, 640, 360); c.drawImage(hole, 0, 0);
        c.globalCompositeOperation = "lighter"; c.drawImage(tmp, 0, 0); c.globalCompositeOperation = "source-over"; }
      // HUD mask
      c.setTransform(1,0,0,1,0,0); c.clearRect(7, 25, 65, 9);
      ctx.drawImage(lc, 0, 0, 640, 360); }
    ctx.restore();
    ctx.fillStyle = "#2a3550"; rrect(ctx, 14, 50, 130, 18, 4); ctx.fill(); ctx.fillStyle = "#d95757"; rrect(ctx, 16, 52, 100, 14, 3); ctx.fill();
    tag(g, "walls cast soft shadows", 200, 340, { size: 10, color: MUTED });
    vignette(g, 0.2); tag(g, "Dynamic 2D lights: soft falloff and soft shadows from walls", 170, 24, { maxW: 460, color: INK }); } });
