import { define, backdrop, tag, vignette, pal, rrect } from "../../../packages/visuals/src/kit.ts";
// Bump arena following bumpalo (src/lib.rs, MIT OR Apache-2.0), ported: twelve simulated frames each make a varying
// number of small allocations (4 to 64 bytes, alignment 1 to 16) from the end of the newest chunk downwards; a full
// chunk adds one about twice as big; at the end of each frame reset keeps only the newest chunk. Each row is one
// frame's chunks with their used bytes; the column on the right counts chunks taken from the system so far.
type Frame = { chunks: { size: number; used: number }[]; sys: number; n: number; pads: number };
export default define<{ frames: Frame[] }>({ domain: "engine", seed: 6, params: { frames: 12, firstChunk: 448 }, illustrative: true, animated: false,
  alt: "Twelve horizontal rows, one per simulated game frame. In the first rows each frame needs several chunks of growing size, drawn as bars filled from the right with many thin allocation slices. From about the fourth frame onwards each row has a single large chunk that is only partly filled, and the count of chunks taken from the system, shown on the right of each row, stops rising.",
  setup: (rand) => { let chunks = [{ size: 448, ptr: 448 }]; let sys = 1; const frames: Frame[] = [];
    for (let f = 0; f < 12; f++) { const n = Math.floor(90 + rand() * 140) + (f < 3 ? f * 40 : 0); let pads = 0; for (let i = 0; i < n; i++) { const align = [1, 4, 8, 16][Math.floor(rand() * 4)]; const size = 4 + Math.floor(rand() * 60);
        let c = chunks[0]; const sz = Math.ceil(size / align) * align; let ap = Math.floor(c.ptr / align) * align; if (ap - sz < 0) { const ns = Math.max(c.size * 2, sz); chunks = [{ size: ns, ptr: ns }, ...chunks]; sys++; c = chunks[0]; ap = Math.floor(c.ptr / align) * align; } pads += c.ptr - ap; c.ptr = ap - sz; }
      frames.push({ chunks: chunks.map((c) => ({ size: c.size, used: c.size - c.ptr })), sys, n, pads }); chunks = [{ size: chunks[0].size, ptr: chunks[0].size }]; }
    return { frames }; },
  draw(g, s) { backdrop(g, "engine", false); const p = pal("engine"); const ctx = g.ctx; const maxTotal = Math.max(...s.frames.map((f) => f.chunks.reduce((a, c) => a + c.size, 0)));
    const x0 = 70, wAll = 470, y0 = 46, rh = 21;
    s.frames.forEach((f, r) => { const y = y0 + r * (rh + 2); let x = x0; ctx.fillStyle = "#8b9bb0"; ctx.font = "600 10px ui-sans-serif, system-ui, sans-serif"; ctx.textAlign = "right"; ctx.fillText("frame " + (r + 1), x0 - 8, y + 14); ctx.textAlign = "left";
      for (const c of f.chunks) { const w = (c.size / maxTotal) * wAll; ctx.fillStyle = "rgba(255,255,255,0.07)"; rrect(ctx, x, y, w - 3, rh, 3); ctx.fill(); const uw = (c.used / c.size) * (w - 3);
        ctx.fillStyle = c === f.chunks[0] ? p.a : p.b; ctx.globalAlpha = 0.85; ctx.fillRect(x + w - 3 - uw, y + 2, uw, rh - 4); ctx.globalAlpha = 1;
        ctx.strokeStyle = "rgba(6,9,14,0.5)"; ctx.lineWidth = 1; for (let k = 0; k < uw; k += 5) { ctx.beginPath(); ctx.moveTo(x + w - 3 - k, y + 2); ctx.lineTo(x + w - 3 - k, y + rh - 2); ctx.stroke(); } x += w; }
      ctx.fillStyle = "#eaf1f8"; ctx.fillText(f.sys + " chunks", x0 + wAll + 16, y + 14); });
    tag(g, "bars: chunks in use that frame (newest first, filled from the right); right: chunks taken from the system so far", 320, 336, { align: "center", size: 10, maxW: 600 });
    vignette(g, 0.12); tag(g, "Bump arena: chunks grow over the first frames, then one chunk serves every frame after reset", 16, 16, { maxW: 600, color: p.glow }); } });
