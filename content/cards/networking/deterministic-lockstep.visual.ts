import { define, backdrop, tag, pal, dot, glowLine, rrect, pixels, noise2, fbm, clamp, mix, rng, ease } from "../../../packages/visuals/src/kit.ts";
// Lockstep, simulated for real: two clients run the same integer simulation (12 units walking with a shared seeded
// random generator) from the same orders, one net frame per 4 ticks, orders scheduled 2 frames ahead. Each frame both
// hash all unit state (id-weighted sum, like a sync hash) and compare. At frame 9 client B applies one order with a
// rounding difference (a +1 on one unit), so its hash differs from that frame on and the desync is flagged.
const FR = 16, U = 12;
type W = { x: Int32Array; y: Int32Array; seed: number };
const step = (w: W) => { for (let i = 0; i < U; i++) { w.seed = (Math.imul(w.seed, 1103515245) + 12345) >>> 0; const d = (w.seed >>> 16) % 3 - 1; w.x[i] += d; w.y[i] += ((w.seed >>> 8) % 3) - 1; } };
const hash = (w: W) => { let h = 0; for (let i = 0; i < U; i++) h = (h + (i + 1) * (w.x[i] * 73856093 ^ w.y[i] * 19349663)) | 0; return (h + w.seed) | 0; };
export default define<{ ha: number[]; hb: number[]; pa: [number, number][][]; pb: [number, number][][] }>({ domain: "networking", seed: 2, params: { clients: 2, ticksPerFrame: 4, inputDelay: "2 frames", fault: "frame 9" }, illustrative: false, animated: true, seconds: 10, stillAt: 0.97,
  alt: "Two side-by-side views of the same small battlefield, client A and client B, with identical coloured units moving in lockstep. Below them, a timeline of network frames shows each client's state hash as a short hex code; matching hashes get green ticks. At frame 9 one client's unit moves slightly differently, the hashes stop matching and the timeline turns red with an out-of-sync warning.",
  setup() { const mk = (): W => { const x = new Int32Array(U), y = new Int32Array(U); for (let i = 0; i < U; i++) { x[i] = 20 + (i % 4) * 30; y[i] = 20 + ((i / 4) | 0) * 30; } return { x, y, seed: 99 }; };
    const A = mk(), B = mk(); const ha: number[] = [], hb: number[] = [], pa: [number, number][][] = [], pb: [number, number][][] = [];
    for (let f = 0; f < FR; f++) { if (f === 9) B.x[3] += 1; for (let t = 0; t < 4; t++) { step(A); step(B); } if (f % 3 === 0) { A.x[f % U] += 5; B.x[f % U] += 5; } ha.push(hash(A)); hb.push(hash(B)); pa.push(Array.from(A.x, (v, i) => [v, A.y[i]] as [number, number])); pb.push(Array.from(B.x, (v, i) => [v, B.y[i]] as [number, number])); }
    return { ha, hb, pa, pb }; },
  draw(g, S) { backdrop(g, "networking", false); const { ctx } = g; const p = pal("networking"); const f = Math.min(FR - 1, Math.floor(clamp(g.t / 0.95) * FR)); const cols = ["#5ce1e6", "#a78bfa", "#facc15", "#ff6fa8", "#34d399", "#ff9a5a"];
    [[S.pa, 40, "client A"], [S.pb, 340, "client B"]].forEach(([P, ox, name]: any) => { rrect(ctx, ox, 40, 260, 170, 8); ctx.fillStyle = "#0d1422"; ctx.fill(); ctx.strokeStyle = "#ffffff22"; ctx.stroke(); P[f].forEach(([x, y]: [number, number], i: number) => dot(ctx, ox + 30 + x * 1.6, 60 + y * 1.3, 5, cols[i % 6], 6)); tag(g, name, ox + 8, 28, { size: 11, maxW: 120 }); });
    const bad = S.ha.findIndex((h, i) => h !== S.hb[i]); for (let i = 0; i <= f; i++) { const x = 40 + i * 35.5, ok = S.ha[i] === S.hb[i]; rrect(ctx, x, 236, 32, 76, 5); ctx.fillStyle = ok ? "#1f6f4a" : "#8a2330"; ctx.fill(); ctx.fillStyle = "#e8eef7"; ctx.font = "8px ui-monospace, monospace"; ctx.fillText("f" + i, x + 4, 248); ctx.fillText((S.ha[i] >>> 0).toString(16).slice(0, 4), x + 3, 266); ctx.fillText((S.hb[i] >>> 0).toString(16).slice(0, 4), x + 3, 284); ctx.fillText(ok ? "ok" : "X", x + 4, 302); }
    tag(g, "hash A / hash B per net frame", 40, 222, { size: 10, maxW: 220 }); if (f >= bad && bad >= 0) tag(g, "out of sync at frame " + bad, 600, 222, { align: "right", size: 11, maxW: 220, color: "#ff8080" });
    tag(g, "same seed, same orders, 4 ticks per frame; a +1 on one unit at frame 9 on client B", 320, 344, { align: "center", size: 10, maxW: 580 }); } });
