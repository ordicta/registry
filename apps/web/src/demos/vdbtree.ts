import { run, C, text, btn, type Demo } from "./kit.ts";
// A 2D cut through a VDB-style tree after OpenVDB (tree/InternalNode.h, Apache-2.0): leaves of 8x8 cells, lower nodes of 4x4 leaves, upper nodes of
// 4x4 lower nodes, a root map keyed by the coordinate with the low bits cleared. A slot whose whole area has one value is stored as a tile; only mixed
// areas get children. A crater moves across a filled terrain; the tree is rebuilt each frame from a summed-area table, so uniformity checks are O(1).
const GW = 256, GH = 128, LEAF = 8, LOW = 32, UP = 128;
export default (el: HTMLElement, animated: boolean) => {
  const N = 360; let showVals = true; const occ = new Uint8Array(GW * GH), sat = new Int32Array((GW + 1) * (GH + 1));
  const fill = (k: number) => { const cx = 20 + (k / N) * (GW - 40), cy = 70 + Math.sin((k / N) * Math.PI * 4) * 10, r = 18;
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const ground = 64 + Math.sin(x * 0.045) * 14 + Math.sin(x * 0.13 + 1) * 5; let v = y > ground ? 1 : 0; if ((x - cx) ** 2 + (y - cy) ** 2 < r * r) v = 0; if ((x - 200) ** 2 + (y - 30) ** 2 < 100) v = 1; occ[y * GW + x] = v; }
    for (let y = 0; y < GH; y++) { let row = 0; for (let x = 0; x < GW; x++) { row += occ[y * GW + x]; sat[(y + 1) * (GW + 1) + x + 1] = sat[y * (GW + 1) + x + 1] + row; } } };
  const sum = (x: number, y: number, s: number) => sat[(y + s) * (GW + 1) + x + s] - sat[y * (GW + 1) + x + s] - sat[(y + s) * (GW + 1) + x] + sat[y * (GW + 1) + x];
  const d: Demo = { frames: N, fps: 30, aspect: 0.62, caption: "A slice of filled ground with a crater moving through it, stored like a VDB tree: two root entries (each 128 cells wide), each split into 4x4 lower nodes of 32 cells, then 4x4 leaves of 8x8 cells. Areas that are all solid or all empty stay as single tile values (shaded blocks); only blocks that mix solid and empty get leaves (outlined). The counts compare the values stored with a dense grid. The button hides the cell colours.",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); fill(k); const top = 34, s = Math.min((w - 12) / GW, (h - top - 8) / GH), ox = (w - GW * s) / 2, oy = top;
      let leaves = 0, tiles = 0, nodes = 0;
      if (showVals) { ctx.fillStyle = c.line; for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) if (occ[y * GW + x]) ctx.fillRect(ox + x * s, oy + y * s, s + 0.3, s + 0.3); }
      const tile = (x: number, y: number, sz: number, full: boolean) => { tiles++; ctx.fillStyle = full ? c.a3 : c.bg; ctx.globalAlpha = full ? 0.35 : 0; ctx.fillRect(ox + x * s, oy + y * s, sz * s, sz * s); ctx.globalAlpha = 1; };
      for (let ry = 0; ry < GH; ry += UP) for (let rx = 0; rx < GW; rx += UP) { nodes++; ctx.strokeStyle = c.ink; ctx.lineWidth = 1.5; ctx.strokeRect(ox + rx * s, oy + ry * s, UP * s, UP * s);
        for (let ly = ry; ly < ry + UP; ly += LOW) for (let lx = rx; lx < rx + UP; lx += LOW) { const a = sum(lx, ly, LOW); if (a === 0 || a === LOW * LOW) { tile(lx, ly, LOW, a > 0); continue; } nodes++;
          ctx.strokeStyle = c.mut; ctx.lineWidth = 0.8; ctx.strokeRect(ox + lx * s, oy + ly * s, LOW * s, LOW * s);
          for (let y = ly; y < ly + LOW; y += LEAF) for (let x = lx; x < lx + LOW; x += LEAF) { const b = sum(x, y, LEAF); if (b === 0 || b === LEAF * LEAF) { tile(x, y, LEAF, b > 0); continue; } leaves++; ctx.strokeStyle = c.a2; ctx.lineWidth = 1; ctx.strokeRect(ox + x * s + 0.5, oy + y * s + 0.5, LEAF * s - 1, LEAF * s - 1); } } }
      const stored = leaves * 64 + nodes * 16;
      text(ctx, "leaves " + leaves + " (x64 values)   tiles " + tiles + "   nodes " + nodes, 8, 14, c.ink, 11);
      text(ctx, "about " + stored + " slots and values vs " + GW * GH + " for a dense grid (" + Math.round((100 * stored) / (GW * GH)) + "%)", 8, 28, c.mut, 11); },
    extra(bar, refresh) { const b = btn(bar, "Cells: on", () => { showVals = !showVals; b.textContent = "Cells: " + (showVals ? "on" : "off"); refresh(); }); } };
  return run(el, d, animated);
};
