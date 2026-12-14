import { define, backdrop, tag, pal, glowLine, clamp, mix, dot } from "../../../packages/visuals/src/kit.ts";
// Floating-origin rebasing, simulated for real. An aircraft flies 900 km at 220 m/s along a gently bending track. Whenever its
// distance from the local origin passes 30 km (the rule in tailfin's atlas streamer) the origin moves to the aircraft and every
// local coordinate drops by that shift. The panels show the track with its rebase points, the local offset staying under 30 km
// against the offset that would grow without rebasing, and the true float32 spacing at each distance (Math.fround stepping).
const LIMIT = 30000, TOTAL = 900000, DT = 1;
const ulp = (d: number) => { const a = Math.fround(d); let u = 2 ** (Math.floor(Math.log2(a)) - 23); if (Math.fround(a + u) === a) u *= 2; return u; };
interface S { path: [number, number][]; rebases: number[]; local: [number, number][]; far: number[]; rebaseCount: number; ulpAt: { d: number; u: number }[] }
export default define<S>({ domain: "engine", seed: 3, params: { thresholdM: LIMIT, flightKm: TOTAL / 1000, speedMps: 220 }, illustrative: false, animated: false, seconds: 8, stillAt: 0.5,
  alt: "Three panels about moving the origin with a flying aircraft. Top: a long bending flight track with about thirty short ticks where the local origin was moved after the aircraft passed thirty kilometres from it. Bottom left: the aircraft's distance from the local origin as a sawtooth that never passes thirty kilometres, against a straight line that keeps climbing past nine hundred kilometres when the origin is never moved. Bottom right: the smallest step a 32-bit float can store, rising from about two millimetres at thirty kilometres to about sixty-three millimetres at nine hundred kilometres and one metre at ten thousand kilometres.",
  setup() {
    const path: [number, number][] = [], local: [number, number][] = [], far: number[] = [], rebases: number[] = [];
    let wx = 0, wz = 0, ox = 0, oz = 0, travelled = 0, hdg = 0.9, n = 0;
    while (travelled < TOTAL) {
      hdg = 1.45 + 0.75 * Math.sin((travelled / 260000) * Math.PI * 2) * Math.cos((travelled / 700000) * 3); const v = 220 * DT;
      wx += Math.sin(hdg) * v; wz -= Math.cos(hdg) * v; travelled += v; n++;
      let lx = wx - ox, lz = wz - oz;
      if (Math.hypot(lx, lz) > LIMIT) { ox = wx; oz = wz; rebases.push(travelled); lx = 0; lz = 0; }
      if (n % 20 === 0) { path.push([wx, wz]); local.push([travelled, Math.hypot(lx, lz)]); far.push(Math.hypot(wx, wz)); }
    }
    const ulpAt = [1000, 30000, 100000, 900000, 3000000, 10000000].map((d) => ({ d, u: ulp(d) }));
    return { path, rebases, local, far, rebaseCount: rebases.length, ulpAt };
  },
  draw(g, S) {
    backdrop(g, "engine", false); const { ctx } = g; const p = pal("engine");
    // top panel: track
    const X0 = 24, X1 = 616, Y0 = 52, Y1 = 150; ctx.fillStyle = "#ffffff0a"; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
    let minX = 1e12, maxX = -1e12, minZ = 1e12, maxZ = -1e12; for (const [x, z] of S.path) { minX = Math.min(minX, x); maxX = Math.max(maxX, x); minZ = Math.min(minZ, z); maxZ = Math.max(maxZ, z); }
    const sc = Math.min((X1 - X0 - 16) / (maxX - minX), (Y1 - Y0 - 16) / (maxZ - minZ || 1)); const mapP = ([x, z]: [number, number]): [number, number] => [X0 + 8 + (x - minX) * sc, Y1 - 8 - (z - minZ) * sc * -1 - (maxZ - minZ) * sc];
    const pts = S.path.map(mapP); glowLine(ctx, pts, p.glow, 2, 6);
    let bi = 0, tAcc = 0; for (let i = 0; i < S.local.length; i++) { while (bi < S.rebases.length && S.rebases[bi] <= S.local[i][0]) { const q = pts[i]; ctx.strokeStyle = "#ffd36b"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(q[0] - 3, q[1] - 5); ctx.lineTo(q[0] + 3, q[1] + 5); ctx.stroke(); bi++; tAcc++; } }
    dot(ctx, pts[0][0], pts[0][1], 4, "#9cf0a8", 6); dot(ctx, pts[pts.length - 1][0], pts[pts.length - 1][1], 4, p.glow, 8);
    tag(g, "flight track, 900 km", X0 + 8, Y0 + 14, { size: 10, maxW: 170 }); tag(g, S.rebaseCount + " origin moves, each after 30 km", X1 - 8, Y1 - 12, { size: 10, align: "right", maxW: 240, color: "#ffd36b" });
    // bottom left: local offset
    const AX = 40, AY = 196, AW = 262, AH = 118; ctx.fillStyle = "#ffffff0a"; ctx.fillRect(AX, AY, AW, AH);
    const yMax = 960000; const xa = (t: number) => AX + (t / TOTAL) * AW, ya = (d: number) => AY + AH - (d / yMax) * AH;
    glowLine(ctx, S.far.map((d, i) => [xa(S.local[i][0]), ya(d)] as [number, number]), "#ff6b6b", 1.6, 3);
    glowLine(ctx, S.local.map(([t, d]) => [xa(t), ya(d)] as [number, number]), p.glow, 1.6, 5);
    ctx.setLineDash([4, 4]); ctx.strokeStyle = "#ffd36b"; ctx.beginPath(); ctx.moveTo(AX, ya(LIMIT)); ctx.lineTo(AX + AW, ya(LIMIT)); ctx.stroke(); ctx.setLineDash([]);
    tag(g, "distance from the local origin", AX, AY - 8, { size: 10, maxW: 262 }); tag(g, "never moved: 900 km", AX + AW - 4, AY + 14, { size: 9, align: "right", maxW: 140, color: "#ff6b6b" }); tag(g, "moved at 30 km", AX + 6, ya(LIMIT) - 30, { size: 9, maxW: 120, color: p.glow }); tag(g, "0", AX - 4, AY + AH, { size: 9, align: "right" }); tag(g, "distance flown", AX + AW / 2, AY + AH + 16, { size: 9, align: "center", maxW: 160 });
    // bottom right: float32 spacing
    const BX = 366, BY = 196, BW = 250, BH = 118; ctx.fillStyle = "#ffffff0a"; ctx.fillRect(BX, BY, BW, BH);
    const lx = (d: number) => BX + ((Math.log10(d) - 2) / 5) * BW, ly = (u: number) => BY + BH - ((Math.log10(u) + 5) / 6) * BH; // d 100 m..10 000 km, spacing 10 microns..10 m
    const curve: [number, number][] = []; for (let k = 0; k <= 160; k++) { const d = 10 ** (2 + (k / 160) * 5); curve.push([lx(d), ly(ulp(d))]); } glowLine(ctx, curve, "#c8a8ff", 1.8, 5);
    for (const { d, u } of S.ulpAt) { if (d === 1000 || d === 3000000) continue; dot(ctx, lx(d), ly(u), 3.5, d === 30000 ? "#ffd36b" : d === 900000 ? "#ff6b6b" : p.glow, 5); }
    const f = (u: number) => (u >= 1 ? u.toFixed(0) + " m" : u >= 0.01 ? (u * 1000).toFixed(1) + " mm" : (u * 1000).toFixed(1) + " mm");
    const get = (d: number) => S.ulpAt.find((q) => q.d === d)!.u;
    tag(g, "smallest 32-bit float step", BX, BY - 8, { size: 10, maxW: 250 });
    tag(g, "30 km: " + f(get(30000)), lx(30000) + 6, ly(get(30000)) + 14, { size: 9, color: "#ffd36b", maxW: 100 }); tag(g, "900 km: " + f(get(900000)), lx(900000) - 4, ly(get(900000)) - 8, { size: 9, color: "#ff6b6b", align: "right", maxW: 110 }); tag(g, "10 000 km: " + f(get(10000000)), BX + BW - 4, BY + 12, { size: 9, align: "right", maxW: 120 });
    tag(g, "100 m", BX, BY + BH + 16, { size: 9 }); tag(g, "10 000 km", BX + BW, BY + BH + 16, { size: 9, align: "right" });
  } });
