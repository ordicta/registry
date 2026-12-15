import { define, backdrop, vignette, tag, INK, MUTED } from "../../../packages/visuals/src/kit.ts";
export default define<null>({ domain: "physics", seed: 63, params: {}, illustrative: true, animated: true, seconds: 10, stillAt: 0.5,
  alt: "A side view of a capsule character walking right up a short staircase and then down the other side. Going up, it steps onto each stair within its step height. Going down, it stays on the steps instead of falling, showing floor sticking. A small box in its path is pushed along in front of it.",
  setup: () => null,
  draw(g) { backdrop(g, "physics", false); const { ctx } = g; const u = ((g.t * 10) % 10) / 10;
    const base = 300, sh = 22, sw = 40; const x0 = 200;
    const ground = (x: number) => { if (x < x0) return base; if (x < x0 + 4 * sw) return base - (Math.floor((x - x0) / sw) + 1) * sh; if (x < x0 + 6 * sw) return base - 4 * sh; if (x < x0 + 10 * sw) return base - (10 - Math.floor((x - x0) / sw) - 1) * sh - sh; return base; };
    ctx.beginPath(); ctx.moveTo(20, base); for (let x = 20; x <= 620; x += 2) ctx.lineTo(x, ground(x)); ctx.lineTo(620, 340); ctx.lineTo(20, 340); ctx.closePath(); ctx.fillStyle = "#2b3247"; ctx.fill();
    const cx = 40 + u * 560; const gy = ground(cx); const cw = 22, ch = 60;
    const push = cx > 60 && cx < x0 - 30; const bx = Math.max(cx + 26, 90);
    if (cx < x0 - 10) { ctx.fillStyle = "#f2c14e"; ctx.fillRect(bx, base - 20, 20, 20); }
    ctx.fillStyle = "#7fcf7a"; ctx.beginPath(); ctx.roundRect(cx - cw / 2, gy - ch, cw, ch, cw / 2); ctx.fill();
    ctx.strokeStyle = "#f2c14e"; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(x0 - 30, base); ctx.lineTo(x0 - 30, base - sh); ctx.stroke(); ctx.setLineDash([]);
    tag(g, "step height", x0 - 90, base - sh - 8, { size: 11, color: "#f2c14e" });
    const phase = cx < x0 ? "pushing a box" : cx < x0 + 4 * sw ? "walking up stairs" : cx < x0 + 6 * sw ? "on the top" : cx < x0 + 10 * sw ? "sticking to steps going down" : "on flat ground";
    tag(g, phase, 24, 60, { size: 13, color: INK });
    vignette(g, 0.2); tag(g, "Virtual character: stair walking and floor sticking", 16, 24, { maxW: 610, color: INK }); } });
