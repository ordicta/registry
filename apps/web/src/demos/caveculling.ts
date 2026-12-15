import { run, C, text, btn, rng, type Demo } from "./kit.ts";
// Cave culling in 2D after Checchi's Advanced Cave Culling (2014) and Sodium's OcclusionCuller: each 8x8 chunk records which of its four faces
// are linked by a flood fill of open cells (6 pairs in 2D, 15 in 3D); a breadth-first walk from the camera's chunk enters a neighbour only if
// the chunk links an incoming face to the exit face and the step leads away from the camera's chunk. Culled chunks are dimmed.
// Faces: 0 west, 1 east, 2 north, 3 south.
const CS = 8, GX = 12, GY = 7;
export default (el: HTMLElement, animated: boolean) => {
  const N = 480; let seed = 3, cull = true, drag: [number, number] | null = null, W = 1, H = 1;
  let open = new Uint8Array(0), link = new Uint8Array(0);
  const gen = () => { const r = rng(seed); const w = GX * CS, h = GY * CS; open = new Uint8Array(w * h);
    // worm caves: random walks carving tunnels
    for (let n = 0; n < 14; n++) { let x = r() * w, y = r() * h, a = r() * Math.PI * 2; for (let s = 0; s < 90; s++) { a += (r() - 0.5) * 0.9; x = Math.max(1, Math.min(w - 2, x + Math.cos(a))); y = Math.max(1, Math.min(h - 2, y + Math.sin(a) * 0.7)); const rad = r() < 0.15 ? 2 : 1; for (let j = -rad; j <= rad; j++) for (let i = -rad; i <= rad; i++) { const X = Math.round(x + i), Y = Math.round(y + j); if (X >= 0 && Y >= 0 && X < w && Y < h) open[Y * w + X] = 1; } } }
    link = new Uint8Array(GX * GY); // 6 bits: pairs (0,1)(0,2)(0,3)(1,2)(1,3)(2,3)
    const pairBit = (a: number, b: number) => { const p = [[-1, 0, 1, 2], [0, -1, 3, 4], [1, 3, -1, 5], [2, 4, 5, -1]]; return 1 << p[a][b]; };
    for (let cy = 0; cy < GY; cy++) for (let cx = 0; cx < GX; cx++) { const seen = new Uint8Array(CS * CS); let bits = 0;
      for (let s = 0; s < CS * CS; s++) { const sx = s % CS, sy = (s / CS) | 0; if (seen[s] || !open[(cy * CS + sy) * w + cx * CS + sx]) continue; let faces = 0; const st = [s]; seen[s] = 1;
        while (st.length) { const q = st.pop()!; const qx = q % CS, qy = (q / CS) | 0; if (qx === 0) faces |= 1; if (qx === CS - 1) faces |= 2; if (qy === 0) faces |= 4; if (qy === CS - 1) faces |= 8;
          for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = qx + dx, ny = qy + dy; if (nx < 0 || ny < 0 || nx >= CS || ny >= CS) continue; const nq = ny * CS + nx; if (!seen[nq] && open[(cy * CS + ny) * w + cx * CS + nx]) { seen[nq] = 1; st.push(nq); } } }
        for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) if (faces & (1 << a) && faces & (1 << b)) bits |= pairBit(a, b); }
      link[cy * GX + cx] = bits; } };
  const linked = (bits: number, a: number, b: number) => { const p = [[-1, 0, 1, 2], [0, -1, 3, 4], [1, 3, -1, 5], [2, 4, 5, -1]]; return a !== b && (bits >> p[a][b]) & 1; };
  gen();
  // the camera stands in open space: move it to the nearest open cell
  const snap = (p: [number, number]): [number, number] => { const w = GX * CS, x0 = Math.floor(p[0]), y0 = Math.floor(p[1]); for (let r = 0; r < 24; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue; const x = x0 + i, y = y0 + j; if (x >= 0 && y >= 0 && x < w && y < GY * CS && open[y * w + x]) return [x + 0.5, y + 0.5]; } return p; };
  const walk = (cx0: number, cy0: number) => { const vis = new Uint8Array(GX * GY), inc = new Uint8Array(GX * GY); const q: number[] = []; const DIR = [[-1, 0], [1, 0], [0, -1], [0, 1]]; const opp = [1, 0, 3, 2];
    const outward = (cx: number, cy: number, f: number) => (f === 0 ? cx <= cx0 : f === 1 ? cx >= cx0 : f === 2 ? cy <= cy0 : cy >= cy0);
    const start = cy0 * GX + cx0; vis[start] = 1; const bits0 = link[start];
    for (let f = 0; f < 4; f++) { let any = false; for (let g = 0; g < 4; g++) if (linked(bits0, f, g)) any = true; if (!cull) any = true; const nx = cx0 + DIR[f][0], ny = cy0 + DIR[f][1]; if (!any || nx < 0 || ny < 0 || nx >= GX || ny >= GY) continue; const ni = ny * GX + nx; inc[ni] |= 1 << opp[f]; if (!vis[ni]) { vis[ni] = 1; q.push(ni); } }
    while (q.length) { const i = q.shift()!; const cx = i % GX, cy = (i / GX) | 0; const bits = link[i];
      for (let f = 0; f < 4; f++) { if (!outward(cx, cy, f)) continue; let ok = !cull; if (cull) for (let a = 0; a < 4; a++) if (inc[i] & (1 << a) && linked(bits, a, f)) ok = true; if (!ok) continue; const nx = cx + DIR[f][0], ny = cy + DIR[f][1]; if (nx < 0 || ny < 0 || nx >= GX || ny >= GY) continue; const ni = ny * GX + nx; inc[ni] |= 1 << opp[f]; if (!vis[ni]) { vis[ni] = 1; q.push(ni); } } }
    return vis; };
  const d: Demo = { frames: N, fps: 30, aspect: GY / GX + 0.08, caption: "A 2D slice of a cave world split into 8 by 8 chunks. Each chunk stores which of its four faces are joined by open cells (found with a flood fill). The walk starts in the camera's chunk (orange dot, always standing in open space) and moves outward, entering a neighbour only when the chunk links a face it was entered through to the face towards that neighbour. Bright chunks are drawn; dimmed chunks are culled. Drag to move the camera; switch culling off to compare.",
    render(ctx, w, h, k) { W = w; H = h; const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const cell = Math.min((w - 8) / (GX * CS), (h - 24) / (GY * CS)); const ox = (w - cell * GX * CS) / 2, oy = 20;
      let cam: [number, number]; if (drag) cam = drag; else { const t = (k / N) * Math.PI * 2; cam = [GX * CS * (0.5 + 0.38 * Math.cos(t)), GY * CS * (0.5 + 0.3 * Math.sin(t * 2))]; }
      cam = snap(cam);
      const ccx = Math.max(0, Math.min(GX - 1, Math.floor(cam[0] / CS))), ccy = Math.max(0, Math.min(GY - 1, Math.floor(cam[1] / CS))); const vis = walk(ccx, ccy); let nv = 0;
      for (let cy = 0; cy < GY; cy++) for (let cx = 0; cx < GX; cx++) { const v = vis[cy * GX + cx]; nv += v; for (let j = 0; j < CS; j++) for (let i = 0; i < CS; i++) { const X = cx * CS + i, Y = cy * CS + j; const o = open[Y * GX * CS + X]; ctx.fillStyle = o ? (v ? c.a1 : c.line) : v ? "#3a3f48" : "#1a1d22"; ctx.globalAlpha = v ? 1 : 0.55; ctx.fillRect(ox + X * cell, oy + Y * cell, cell + 0.5, cell + 0.5); } }
      ctx.globalAlpha = 1; ctx.strokeStyle = "rgba(255,255,255,0.12)"; for (let cx = 0; cx <= GX; cx++) { ctx.beginPath(); ctx.moveTo(ox + cx * CS * cell, oy); ctx.lineTo(ox + cx * CS * cell, oy + GY * CS * cell); ctx.stroke(); } for (let cy = 0; cy <= GY; cy++) { ctx.beginPath(); ctx.moveTo(ox, oy + cy * CS * cell); ctx.lineTo(ox + GX * CS * cell, oy + cy * CS * cell); ctx.stroke(); }
      ctx.strokeStyle = c.a2; ctx.lineWidth = 2; ctx.strokeRect(ox + ccx * CS * cell, oy + ccy * CS * cell, CS * cell, CS * cell); ctx.lineWidth = 1; ctx.fillStyle = c.a2; ctx.beginPath(); ctx.arc(ox + cam[0] * cell, oy + cam[1] * cell, 4, 0, Math.PI * 2); ctx.fill();
      text(ctx, (cull ? "culling on: " : "culling off: ") + nv + " of " + GX * GY + " chunks drawn", 8, 14, c.ink, 11); },
    pointer(x, y, kind) { if (kind === "up") return false; const cell = Math.min((W - 8) / (GX * CS), (H - 24) / (GY * CS)); const ox = (W - cell * GX * CS) / 2; drag = [Math.max(0, Math.min(GX * CS - 0.01, (x - ox) / cell)), Math.max(0, Math.min(GY * CS - 0.01, (y - 20) / cell))]; return true; },
    extra(bar, refresh) { const b = btn(bar, "Culling: on", () => { cull = !cull; b.textContent = "Culling: " + (cull ? "on" : "off"); refresh(); }); btn(bar, "New caves", () => { seed++; gen(); refresh(); }); btn(bar, "Auto camera", () => { drag = null; refresh(); }); } };
  return run(el, d, animated);
};
