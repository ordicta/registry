import { define, backdrop, tag, hex, css, clamp } from "../../../packages/visuals/src/kit.ts";
// Sliding clip-box streaming, run for real in 2D (the engine does the same in 3D with 2x2x2 siblings). Three levels of detail with chunk sizes 16, 32 and 64 voxels.
// Per level: box = floor((p - d) / c) .. ceil((p + d + 1) / c), made even except on the last level, merged with the box the finer level needs (its box halved, padded by 1),
// clipped to the world. Each tick the new box minus the old box is requested (loading takes a short random time), old minus new is dropped. A block is drawn only if it is loaded
// and not all four of its children are loaded, so a coarse block stays until the finer ones replace it.
const CS = [16, 32, 64], LODS = 3, D0 = 4, SEC = 2, MAXVIEW = 256, WX = 1200, WZ = 560, DT = 0.1, LOOP = 14, K = 0.5;
const fdiv = (a: number, b: number) => Math.floor(a / b), cdiv = (a: number, b: number) => Math.ceil(a / b);
type Box = { x0: number; x1: number; z0: number; z1: number };
const even = (b: Box, on: boolean): Box => (on ? { x0: fdiv(b.x0, 2) * 2, x1: cdiv(b.x1, 2) * 2, z0: fdiv(b.z0, 2) * 2, z1: cdiv(b.z1, 2) * 2 } : b);
const pos = (t: number) => { const u = clamp(t / LOOP); return { x: 300 + 600 * (1 - Math.cos(u * 2 * Math.PI)) / 2, z: 280 + 90 * Math.sin(u * 2 * Math.PI) }; };
function boxes(px: number, pz: number): Box[] { const out: Box[] = [];
  for (let i = 0; i < LODS; i++) { let ld = i === 0 ? D0 : (D0 >> i) + SEC; if (i === LODS - 1) ld = Math.max(ld, cdiv(MAXVIEW, CS[i])); const d = ld * CS[i];
    let b: Box = { x0: fdiv(px - d, CS[i]), x1: cdiv(px + d + 1, CS[i]), z0: fdiv(pz - d, CS[i]), z1: cdiv(pz + d + 1, CS[i]) }; b = even(b, i !== LODS - 1);
    if (i > 0) { const c = out[i - 1]; const cx0 = c.x0 >> 1, cz0 = c.z0 >> 1; const m = even({ x0: cx0 - 1, x1: cx0 + ((c.x1 - c.x0) >> 1) + 1, z0: cz0 - 1, z1: cz0 + ((c.z1 - c.z0) >> 1) + 1 }, i !== LODS - 1); b = { x0: Math.min(b.x0, m.x0), x1: Math.max(b.x1, m.x1), z0: Math.min(b.z0, m.z0), z1: Math.max(b.z1, m.z1) }; }
    b = { x0: Math.max(b.x0, 0), x1: Math.min(b.x1, cdiv(WX, CS[i])), z0: Math.max(b.z0, 0), z1: Math.min(b.z1, cdiv(WZ, CS[i])) }; out.push(b); } return out; }
export default define<any>({ domain: "voxels", seed: 24, params: { chunkSizes: CS.join(","), lod0DistanceChunks: D0, secondaryDistanceChunks: SEC, maxViewVoxels: MAXVIEW }, illustrative: true, animated: true, seconds: LOOP, stillAt: 0.43,
  alt: "A top-down map of terrain made of square blocks of three sizes. A viewer dot moves across the map; around it the smallest blocks form a box, larger blocks surround them, and the largest reach the far edge. As the viewer moves, whole columns of blocks are added on the leading edge and removed on the trailing edge in steps of two blocks. New small blocks replace a larger block only once all four of its children have loaded.",
  setup() { const keys = new Map<string, number>()[Symbol.iterator] ? [] : []; const state: Map<string, number>[] = [new Map(), new Map(), new Map()]; const frames: { t: number; shown: [number, number, number][]; pending: [number, number, number][]; boxes: Box[]; loads: number; drops: number; px: number; pz: number }[] = [];
    let prev: Box[] | null = null; let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let step = -30; step <= LOOP * 10; step++) { const t = step * DT; const p = pos(t); const bx = boxes(p.x, p.z); let loads = 0, drops = 0;
      for (let i = 0; i < LODS; i++) { const m = state[i]; const b = bx[i]; for (const k of [...m.keys()]) { const [x, z] = k.split(",").map(Number); if (x < b.x0 || x >= b.x1 || z < b.z0 || z >= b.z1) { m.delete(k); drops++; } }
        for (let x = b.x0; x < b.x1; x++) for (let z = b.z0; z < b.z1; z++) { const k = x + "," + z; if (!m.has(k)) { m.set(k, t + 0.3 + rnd() * 0.5); loads++; } } }
      if (step < 0) continue; const loaded = (i: number, x: number, z: number) => { const r = state[i].get(x + "," + z); return r !== undefined && r <= t; };
      const shown: [number, number, number][] = [], pending: [number, number, number][] = [];
      for (let i = 0; i < LODS; i++) for (const [k, r] of state[i]) { const [x, z] = k.split(",").map(Number); if (r > t) { pending.push([i, x, z]); continue; }
        if (i > 0 && loaded(i - 1, 2 * x, 2 * z) && loaded(i - 1, 2 * x + 1, 2 * z) && loaded(i - 1, 2 * x, 2 * z + 1) && loaded(i - 1, 2 * x + 1, 2 * z + 1)) continue; shown.push([i, x, z]); }
      frames.push({ t, shown, pending, boxes: bx, loads, drops, px: p.x, pz: p.z }); prev = bx; }
    return { frames }; },
  draw(g, S) { backdrop(g, "voxels", false); const { ctx } = g; const T = g.still ? LOOP * 0.43 : g.t * LOOP; const F = S.frames[Math.min(S.frames.length - 1, Math.floor(T / DT))]; const frames = S.frames; const idx = Math.min(frames.length - 1, Math.floor(T / DT));
    const ox = 20, oy = 42; const col = ["#6ee7b7", "#60a5fa", "#a78bfa"];
    ctx.fillStyle = "rgba(255,255,255,0.035)"; ctx.fillRect(ox, oy, WX * K, WZ * K);
    for (const [i, x, z] of F.shown.slice().sort((a: number[], b: number[]) => b[0] - a[0])) { const c = CS[i]; ctx.fillStyle = css(hex(col[i]), 0.42); ctx.fillRect(ox + x * c * K, oy + z * c * K, c * K, c * K); ctx.strokeStyle = css(hex(col[i]), 0.9); ctx.lineWidth = 1; ctx.strokeRect(ox + x * c * K + 0.5, oy + z * c * K + 0.5, c * K - 1, c * K - 1); }
    for (const [i, x, z] of F.pending) { const c = CS[i]; ctx.strokeStyle = "rgba(255,255,255,0.55)"; ctx.setLineDash([2, 2]); ctx.strokeRect(ox + x * c * K + 1.5, oy + z * c * K + 1.5, c * K - 3, c * K - 3); ctx.setLineDash([]); }
    F.boxes.forEach((b: Box, i: number) => { ctx.strokeStyle = col[i]; ctx.lineWidth = 2; ctx.strokeRect(ox + b.x0 * CS[i] * K, oy + b.z0 * CS[i] * K, (b.x1 - b.x0) * CS[i] * K, (b.z1 - b.z0) * CS[i] * K); ctx.lineWidth = 1; });
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(ox + F.px * K, oy + F.pz * K, 4, 0, 6.3); ctx.fill(); ctx.strokeStyle = "#06090e"; ctx.stroke();
    let lo = 0, dr = 0; for (let j = Math.max(0, idx - 9); j <= idx; j++) { lo += frames[j].loads; dr += frames[j].drops; }
    tag(g, "viewer-centred boxes, three levels of detail", 20, 28, { size: 10, align: "left", maxW: 300 }); tag(g, "last second: " + lo + " blocks requested, " + dr + " dropped", 620, 28, { size: 9, align: "right", maxW: 260, color: "#8b9bb0" });
    ["chunk 16", "chunk 32", "chunk 64"].forEach((n, i) => { ctx.fillStyle = col[i]; ctx.fillRect(20 + i * 86, 332, 10, 10); ctx.fillStyle = "#c8d4e3"; ctx.font = "600 9px ui-sans-serif, system-ui, sans-serif"; ctx.textAlign = "left"; ctx.fillText(n, 35 + i * 86, 341); });
    tag(g, "dashed = requested, not loaded yet; coarse block stays until its 4 children load", 620, 340, { size: 9, align: "right", maxW: 340, color: "#8b9bb0" }); } });
