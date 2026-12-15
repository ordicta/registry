import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix, noise2 } from "../../../packages/visuals/src/kit.ts";
// Left: dither dissolve with glowing edge. Right: crumble into chunks that fall and bounce.
const N = noise2(5);
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function body(ctx: any, ox: number, oy: number, s: number, col: string) { ctx.fillStyle = col; ctx.fillRect(ox + 6 * s, oy, 8 * s, 7 * s); ctx.fillRect(ox + 4 * s, oy + 7 * s, 12 * s, 10 * s); ctx.fillRect(ox + 2 * s, oy + 8 * s, 2 * s, 7 * s); ctx.fillRect(ox + 16 * s, oy + 8 * s, 2 * s, 7 * s); ctx.fillRect(ox + 6 * s, oy + 17 * s, 3 * s, 6 * s); ctx.fillRect(ox + 11 * s, oy + 17 * s, 3 * s, 6 * s);
  ctx.fillStyle = "#1a1020"; ctx.fillRect(ox + 8 * s, oy + 3 * s, 1.5 * s, 1.5 * s); ctx.fillRect(ox + 11 * s, oy + 3 * s, 1.5 * s, 1.5 * s); }
const PX = 7, CW = 20, CH = 23;
const thr: number[] = []; for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) { const b = BAYER[(y % 4) * 4 + (x % 4)] / 16; const n = N(x * 0.7, y * 0.7) * 0.5 + 0.5; thr.push(clamp(0.45 * b + 0.25 * n + 0.3 * (1 - y / CH))); }
type Ch = { x: number; y: number; vx: number; vy: number; rel: number; c: string };
const chunks: Ch[] = []; { const r = rng(8); for (let y = 0; y < CH; y += 2) for (let x = 0; x < CW; x += 2) chunks.push({ x, y, vx: (r() - 0.5) * 60, vy: -40 - r() * 60, rel: r(), c: r() < 0.2 ? "#c98bff" : "#8a5fd6" }); }
export default define<null>({ domain: "rendering", seed: 5, params: { pixel: PX }, illustrative: true, animated: true, seconds: 10, stillAt: 0.36,
  alt: "Two defeated pixel creatures. On the left, after a short white blink, the creature disappears pixel by pixel in a dither pattern that starts near its feet, with an orange glowing rim along the dissolving edge. On the right, the creature breaks into small chunks that drop away, fall, bounce on the floor and fade.",
  setup: () => null,
  draw(g) { const T = g.t * 10.0; backdrop(g, "rendering", false); const { ctx } = g; const u = (T % 10) / 10;
    ctx.fillStyle = "#20202c"; ctx.fillRect(0, 300, 640, 60); ctx.fillStyle = "#2c2c3c"; ctx.fillRect(318, 50, 2, 290);
    // dither
    const ox = 80, oy = 300 - CH * PX; const blink = u < 0.08; const prog = clamp((u - 0.08) / 0.55) * 1.05;
    const src = document.createElement ? null : null;
    if (u < 0.8) { if (blink) { body(ctx, ox, oy, PX, "#ffffff"); } else {
      // draw body by pixels: test membership by drawing body to detect colour via offscreen not available; use mask from shapes
      const inBody = (x: number, y: number) => { const cx = x + 0.5, cy = y + 0.5; if (cx >= 6 && cx < 14 && cy < 7) return true; if (cx >= 4 && cx < 16 && cy >= 7 && cy < 17) return true; if (cx >= 2 && cx < 4 && cy >= 8 && cy < 15) return true; if (cx >= 16 && cx < 18 && cy >= 8 && cy < 15) return true; if (((cx >= 6 && cx < 9) || (cx >= 11 && cx < 14)) && cy >= 17 && cy < 23) return true; return false; };
      for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) { if (!inBody(x, y)) continue; const th = thr[y * CW + x]; if (th < prog) continue; const eye = ((x === 8 || x === 11) && y === 3); ctx.fillStyle = th < prog + 0.1 ? "#ff9a3c" : eye ? "#1a1020" : "#8a5fd6"; ctx.fillRect(ox + x * PX, oy + y * PX, PX - 0.5, PX - 0.5); } } }
    else body(ctx, ox, oy, PX, "#8a5fd6");
    tag(g, "dither dissolve", ox + 30, 330, { size: 11, color: MUTED });
    // crumble
    const rx = 400, ry = 300 - CH * PX;
    if (u < 0.08) body(ctx, rx, ry, PX, "#ffffff");
    else if (u < 0.75) { const p2 = clamp((u - 0.08) / 0.3);
      for (const c of chunks) { const inside = (() => { const cx = c.x + 1, cy = c.y + 1; if (cx >= 6 && cx < 14 && cy < 7) return true; if (cx >= 4 && cx < 16 && cy >= 7 && cy < 17) return true; if (cx >= 2 && cx < 4 && cy >= 8 && cy < 15) return true; if (cx >= 16 && cx < 18 && cy >= 8 && cy < 15) return true; if (((cx >= 6 && cx < 9) || (cx >= 11 && cx < 14)) && cy >= 17 && cy < 23) return true; return false; })(); if (!inside) continue;
        if (c.rel > p2) { ctx.fillStyle = c.c; ctx.fillRect(rx + c.x * PX, ry + c.y * PX, 2 * PX - 0.5, 2 * PX - 0.5); continue; }
        const tt = clamp((u - 0.08) / 0.3 - c.rel) * 3.2; let yy = c.vy * tt + 260 * tt * tt; let xx = c.vx * tt;
        const floor = (CH - c.y - 2) * PX; if (yy > floor) { const over = yy - floor; yy = floor - Math.abs(Math.sin(over * 0.05)) * over * 0.4; }
        const a = clamp(1 - tt / 2.2); ctx.globalAlpha = a; ctx.fillStyle = c.c; ctx.fillRect(rx + c.x * PX + xx, ry + c.y * PX + yy, 2 * PX - 1, 2 * PX - 1); ctx.globalAlpha = 1; } }
    else body(ctx, rx, ry, PX, "#8a5fd6");
    tag(g, "crumble into chunks", rx + 30, 330, { size: 11, color: MUTED });
    vignette(g, 0.25); tag(g, "Dissolve defeat: dither front with glowing rim, or chunks that fall", 16, 24, { maxW: 610, color: INK }); } });
