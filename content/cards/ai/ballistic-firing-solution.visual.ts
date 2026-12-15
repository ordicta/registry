import { define, backdrop, tag, vignette, pal } from "../../../packages/visuals/src/kit.ts";
// Ballistic firing solutions with lib_fts solve_ballistic_arc (code/fts_ballistic_trajectory.cs, public domain). A launcher at the left fires at
// a row of targets at different distances and heights with speed 14 and g 9.81: for each, D = v^4 - g(g x^2 + 2 y v^2) gives the low and high
// arcs (drawn), or no solution when D < 0 (target marked with a cross). The reach envelope y = v^2/2g - g x^2/2v^2 is dotted.
type S = { shots: { x: number; y: number; angs: number[] }[] };
const V = 14, G = 9.81;
const TARGETS: [number, number][] = [[5, 0], [9, 3], [13, 1], [16, 5], [19, 0], [22, 2], [8, 8.5]];
export default define<S>({ domain: "ai", seed: 2, params: { speed: V, gravity: G, targets: TARGETS.length }, illustrative: false, animated: false,
  alt: "A side view of open ground with a launcher at the left and seven targets at different distances and heights. For each reachable target two parabolas leave the launcher: a flat low arc in blue and a tall high arc in orange, meeting at the target. A dotted dome curve marks the edge of reach. The three targets outside the dome, two far away and one high up, are marked with red crosses and have no arcs. Labels give the launch angles for each reachable target.",
  setup: () => ({ shots: TARGETS.map(([x, y]) => { const D = V ** 4 - G * (G * x * x + 2 * y * V * V); if (D < 0) return { x, y, angs: [] }; const r = Math.sqrt(D); return { x, y, angs: [Math.atan2(V * V - r, G * x), Math.atan2(V * V + r, G * x)] }; }) }),
  draw(g, s) { backdrop(g, "ai", true); const p = pal("ai"); const { ctx } = g; const sc = 25, ox = 40, oy = 320; const P = (x: number, y: number): [number, number] => [ox + x * sc, oy - y * sc];
    const grd = ctx.createLinearGradient(0, oy, 0, 360); grd.addColorStop(0, "#2a3a2a"); grd.addColorStop(1, "#141c14"); ctx.fillStyle = grd; ctx.fillRect(0, oy, 640, 40);
    ctx.setLineDash([3, 5]); ctx.strokeStyle = "rgba(255,255,255,0.35)"; ctx.beginPath(); for (let i = 0; i <= 100; i++) { const x = (i / 100) * 23; const y = (V * V) / (2 * G) - (G * x * x) / (2 * V * V); const [px, py] = P(x, y); if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); } ctx.stroke(); ctx.setLineDash([]);
    for (const sh of s.shots) { sh.angs.forEach((a, i) => { const vx = V * Math.cos(a), vy = V * Math.sin(a), T = sh.x / vx; ctx.strokeStyle = i ? "rgba(255,180,84,0.8)" : "rgba(92,200,255,0.85)"; ctx.lineWidth = 1.6; ctx.beginPath(); for (let j = 0; j <= 60; j++) { const t = (T * j) / 60; const [px, py] = P(vx * t, vy * t - 0.5 * G * t * t); if (j === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); } ctx.stroke(); });
      const [tx, ty] = P(sh.x, sh.y); if (sh.angs.length) { ctx.fillStyle = p.glow; ctx.beginPath(); ctx.arc(tx, ty, 5, 0, Math.PI * 2); ctx.fill(); tag(g, sh.angs.map((a) => ((a * 180) / Math.PI).toFixed(0)).join("/") + " deg", tx, ty + 16, { size: 8, align: "center" }); }
      else { ctx.strokeStyle = "#ff6b6b"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(tx - 6, ty - 6); ctx.lineTo(tx + 6, ty + 6); ctx.moveTo(tx + 6, ty - 6); ctx.lineTo(tx - 6, ty + 6); ctx.stroke(); tag(g, "out of reach", tx, ty - 16, { size: 8, align: "center" }); } }
    ctx.fillStyle = "#c9a8ff"; ctx.fillRect(ox - 8, oy - 10, 16, 10); ctx.lineWidth = 1;
    vignette(g, 0.12); tag(g, "Ballistic aiming: low and high arcs at speed 14, or none beyond reach", 16, 18, { maxW: 610, color: p.glow }); } });
