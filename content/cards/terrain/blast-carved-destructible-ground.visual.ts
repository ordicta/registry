import { define, backdrop, vignette, tag, rrect, INK, MUTED } from "../../../packages/visuals/src/kit.ts";
const COLS = 64, ROWS = 26, CS = 8;
export default define<null>({ domain: "terrain", seed: 71, params: {}, illustrative: true, animated: true, seconds: 10, stillAt: 0.7,
  alt: "A side view of grassy ground over brown soil, stored as a grid of cells. Three blasts go off one after another at different spots, each carving a jagged crater with a flat floor and walls that lean outward near the top. A small crate standing on ground that is carved away drops into the crater floor.",
  setup: () => null,
  draw(g) { backdrop(g, "terrain", false); const { ctx } = g; const u = (g.t * 10) % 10;
    const blasts = [[18, 1.0], [40, 3.5], [29, 6.0]]; const surf = 8; const ox = 60, oy = 70;
    const carved = (c: number, r: number) => { for (const [bx, bt] of blasts) { if (u < bt) continue; const dx = c - bx, dy = r - surf; const R = 6 + 0.8 * Math.sin(c * 2.1 + bx);
        if (dy >= 0 && dx * dx + dy * dy < R * R && dy < 5) return true; if (dy < 0 && dy > -4 && Math.abs(dx) < R + (-dy) * 0.6) return true; } return false; };
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { if (r < surf - 3) continue; const x = ox + c * CS, y = oy + r * CS;
      if (carved(c, r)) continue; ctx.fillStyle = r < surf ? "#5f9e4a" : r < surf + 3 ? "#7a5a3a" : "#5a4028"; ctx.fillRect(x, y, CS - 0.5, CS - 0.5); }
    let crateY = oy + surf * CS - 14; const cc = 29; let supported = false; for (let r = surf; r < ROWS; r++) if (!carved(cc, r) && !carved(cc + 1, r)) { supported = true; crateY = oy + r * CS - 14; break; }
    if (!supported) crateY = oy + (ROWS - 1) * CS; ctx.fillStyle = "#c89a55"; ctx.fillRect(ox + cc * CS, crateY, 16, 14); ctx.strokeStyle = "#6b4a22"; ctx.strokeRect(ox + cc * CS, crateY, 16, 14);
    for (const [bx, bt] of blasts) if (u >= bt && u < bt + 0.6) { ctx.strokeStyle = "rgba(255,200,80," + (1 - (u - bt) / 0.6) + ")"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(ox + bx * CS, oy + surf * CS, 20 + (u - bt) * 60, 0, 7); ctx.stroke(); ctx.lineWidth = 1; }
    tag(g, "bitmap mask, one cell per pixel", ox, 50, { size: 12, color: MUTED });
    tag(g, "flat floor, walls lean out", ox + 330, 50, { size: 12, color: MUTED });
    vignette(g, 0.2); tag(g, "Explosions carve craters into the ground mask", 16, 24, { maxW: 610, color: INK }); } });
