import { define, backdrop, tag, vignette, pal, noise2, fbm } from "../../../packages/visuals/src/kit.ts";
// A VDB-style tree after OpenVDB (tree/InternalNode.h, Apache-2.0) built over a 2D slice: a signed distance field of a noisy blob is stored in leaves
// of 8x8 cells only within a narrow band around the surface; everything else collapses into tiles at the lower (32-cell) or upper (128-cell) level,
// marked inside or outside. Leaves are drawn as outlined blocks with their values, tiles as flat shaded blocks.
const GW = 512, GH = 256, LEAF = 8, LOW = 32, UP = 128, BAND = 3;
type S = { sdf: Float32Array; kind: Uint8Array };
export default define<S>({ domain: "voxels", seed: 11, params: { grid: GW + "x" + GH, levels: "8 / 32 / 128", band: BAND }, illustrative: true, animated: false,
  alt: "A wide slice of a voxel grid holding the distance to the edge of a lumpy blob shape. Thin outlined 8 by 8 blocks follow the blob's outline in a narrow band and show the distance values as a glowing gradient. Inside the blob, large flat purple squares stand for whole 32-cell or 128-cell blocks stored as one inside value; outside, the space is split into big empty squares with no values at all. Labels give the number of leaves, tiles and the share of a dense grid that is actually stored.",
  setup: () => { const n = fbm(noise2(11), 4); const sdf = new Float32Array(GW * GH);
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const dx = (x - GW * 0.5) / (GW * 0.36), dy = (y - GH * 0.52) / (GH * 0.4); const r = Math.hypot(dx, dy) - 1 + n(x * 0.012, y * 0.012) * 0.55; sdf[y * GW + x] = r * GH * 0.4; }
    const kind = new Uint8Array(GW * GH); return { sdf, kind }; },
  draw(g, s) { backdrop(g, "voxels", false); const p = pal("voxels"); const { ctx } = g; const sc = 300 / GH, ox = (640 - GW * sc) / 2, oy = 52; let leaves = 0, tiles = 0, nodes = 0;
    const range = (x0: number, y0: number, sz: number) => { let mn = 1e9, mx = -1e9; for (let y = y0; y < y0 + sz; y++) for (let x = x0; x < x0 + sz; x++) { const v = s.sdf[y * GW + x]; if (v < mn) mn = v; if (v > mx) mx = v; } return [mn, mx]; };
    const tile = (x: number, y: number, sz: number, inside: boolean) => { tiles++; if (inside) { ctx.fillStyle = "rgba(154,124,255,0.28)"; ctx.fillRect(ox + x * sc + 0.5, oy + y * sc + 0.5, sz * sc - 1, sz * sc - 1); } else { ctx.strokeStyle = "rgba(255,255,255,0.06)"; ctx.strokeRect(ox + x * sc + 0.5, oy + y * sc + 0.5, sz * sc - 1, sz * sc - 1); } };
    const inBand = (x: number, y: number, sz: number) => { const [mn, mx] = range(x, y, sz); return mn < BAND && mx > -BAND; };
    for (let ry = 0; ry < GH; ry += UP) for (let rx = 0; rx < GW; rx += UP) { nodes++; ctx.strokeStyle = "rgba(255,255,255,0.35)"; ctx.lineWidth = 1.2; ctx.strokeRect(ox + rx * sc, oy + ry * sc, UP * sc, UP * sc);
      if (!inBand(rx, ry, UP)) { tile(rx, ry, UP, s.sdf[(ry + UP / 2) * GW + rx + UP / 2] < 0); continue; }
      for (let ly = ry; ly < ry + UP; ly += LOW) for (let lx = rx; lx < rx + UP; lx += LOW) { if (!inBand(lx, ly, LOW)) { tile(lx, ly, LOW, s.sdf[(ly + LOW / 2) * GW + lx + LOW / 2] < 0); continue; } nodes++;
        for (let y = ly; y < ly + LOW; y += LEAF) for (let x = lx; x < lx + LOW; x += LEAF) { if (!inBand(x, y, LEAF)) { tile(x, y, LEAF, s.sdf[(y + 4) * GW + x + 4] < 0); continue; } leaves++;
          for (let j = 0; j < LEAF; j++) for (let i = 0; i < LEAF; i++) { const v = s.sdf[(y + j) * GW + x + i]; const a = Math.max(0, 1 - Math.abs(v) / (BAND * 2.5)); ctx.fillStyle = v < 0 ? "rgba(120,230,255," + (0.15 + a * 0.75) + ")" : "rgba(255,190,110," + a * 0.7 + ")"; ctx.fillRect(ox + (x + i) * sc, oy + (y + j) * sc, sc, sc); }
          ctx.strokeStyle = p.glow; ctx.lineWidth = 0.6; ctx.strokeRect(ox + x * sc + 0.3, oy + y * sc + 0.3, LEAF * sc - 0.6, LEAF * sc - 0.6); } } }
    const stored = leaves * 64 + nodes * 16 + tiles; vignette(g, 0.15);
    tag(g, "VDB tree: values only near the surface, tiles everywhere else", 16, 18, { maxW: 600, color: p.glow });
    tag(g, leaves + " leaves (8x8)  -  " + tiles + " tiles  -  " + nodes + " nodes", 16, 40, { size: 10 });
    tag(g, "stored ~" + Math.round((100 * stored) / (GW * GH)) + "% of a dense " + GW + "x" + GH + " grid", 624, 40, { size: 10, align: "right" }); } });
