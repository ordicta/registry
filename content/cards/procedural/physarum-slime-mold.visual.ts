import { define, backdrop, tag, pal, dot, glowLine, rrect, pixels, noise2, fbm, clamp, mix, rng } from "../../../packages/visuals/src/kit.ts";
// Physarum, run for real on the CPU: 7000 agents on a 240 x 135 trail map. Each step every agent bounces at the
// edges, moves 1 texel, sums 3 x 3 trail blocks 9 texels ahead and 22.5 degrees left and right, keeps going if
// ahead is strongest, turns randomly if both sides beat ahead, else turns toward the stronger side by 22.5 degrees,
// and deposits. Then the map fades by 0.02 and is blurred 3 x 3. Snapshots every 5 steps for 300 steps play in a loop.
const TW = 240, TH = 135, N = 7000, SNAPS = 60, PER = 5;
export default define<{ snaps: Uint8Array[] }>({ domain: "procedural", seed: 3, params: { agents: N, map: TW + " x " + TH, sensorOffset: 9, angle: "22.5 deg", decay: 0.02, blur: "3x3" }, illustrative: false, animated: true, seconds: 10, stillAt: 0.98,
  alt: "A dark field where a cloud of glowing particles starts as uniform static, then within moments organises into a web of bright yellow-green veins joined at nodes, like a slime mould network. The veins thicken, merge and slowly reorganise into larger cells as the loop runs.",
  setup(rand) { const px = new Float32Array(N), py = new Float32Array(N), ang = new Float32Array(N); for (let i = 0; i < N; i++) { px[i] = rand() * TW; py[i] = rand() * TH; ang[i] = rand() * Math.PI * 2; }
    let T = new Float32Array(TW * TH), U = new Float32Array(TW * TH); const snaps: Uint8Array[] = []; const SA = Math.PI / 8, SO = 9;
    const sense = (x: number, y: number) => { const cx = x | 0, cy = y | 0; let s = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = cx + dx, Y = cy + dy; if (X >= 0 && Y >= 0 && X < TW && Y < TH) s += T[Y * TW + X]; } return s; };
    for (let step = 0; step < SNAPS * PER; step++) { for (let i = 0; i < N; i++) { let a = ang[i]; let x = px[i] + Math.cos(a), y = py[i] + Math.sin(a); if (x < 0 || x >= TW) { a = Math.PI - a; x = clamp(x, 0, TW - 0.01); } if (y < 0 || y >= TH) { a = -a; y = clamp(y, 0, TH - 0.01); }
        const f = sense(x + Math.cos(a) * SO, y + Math.sin(a) * SO), l = sense(x + Math.cos(a - SA) * SO, y + Math.sin(a - SA) * SO), r = sense(x + Math.cos(a + SA) * SO, y + Math.sin(a + SA) * SO);
        if (f > l && f > r) {} else if (f < l && f < r) a += (rand() < 0.5 ? -1 : 1) * SA; else if (l < r) a += SA; else if (r < l) a -= SA; ang[i] = a; px[i] = x; py[i] = y; const j = (y | 0) * TW + (x | 0); T[j] = Math.min(1, T[j] + 0.25); }
      for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) { let s = 0, c = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < TW && Y < TH) { s += T[Y * TW + X]; c++; } } U[y * TW + x] = Math.max(0, s / c - 0.02); } [T, U] = [U, T];
      if (step % PER === PER - 1) { const s = new Uint8Array(TW * TH); for (let i = 0; i < s.length; i++) s[i] = Math.min(255, T[i] * 400); snaps.push(s); } }
    return { snaps }; },
  draw(g, S) { const { ctx } = g; ctx.fillStyle = "#05070c"; ctx.fillRect(0, 0, 640, 360); const k = Math.min(S.snaps.length - 1, Math.floor(clamp(g.t) * S.snaps.length)); const F = S.snaps[k];
    pixels(g, 0, 0, 640, 360, (u, v, o) => { const x = Math.min(TW - 1, (u * TW) | 0), y = Math.min(TH - 1, (v * TH) | 0); const t = F[y * TW + x] / 255; o[0] = 0.02 + t * t * 0.9; o[1] = 0.03 + t * 0.95; o[2] = 0.08 + t * 0.35; });
    tag(g, "step " + (k + 1) * PER + " of " + SNAPS * PER, 16, 20, { maxW: 200 }); tag(g, "7000 agents: sense ahead, left, right; turn to the strongest; deposit", 624, 20, { align: "right", size: 10, maxW: 380 }); tag(g, "trail fades 0.02 and blurs 3x3 every step", 320, 344, { align: "center", size: 10, maxW: 400 }); } });
