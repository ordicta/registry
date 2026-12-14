import { run, C, text, btn, slider, type Demo } from "./kit.ts";
// Linear blend skinning on a 2D arm: each vertex is a weighted sum of two bone transforms (bone now times inverse bind pose). Shows the elbow thinning as the bend grows.
export default (el: HTMLElement, animated: boolean) => {
  const L1 = 1.2, L2 = 1.1, R = 0.22, N = 24; let blend = 0.35, rigid = false;
  const verts: { x: number; y: number; w: number }[] = []; for (let i = 0; i <= N; i++) { const x = (i / N) * (L1 + L2); for (const y of [-R, R]) { const d = (x - L1) / blend; verts.push({ x, y, w: Math.min(1, Math.max(0, 0.5 + d / 2)) }); } }
  const recalc = () => verts.forEach((v) => { const d = (v.x - L1) / Math.max(0.01, blend); v.w = rigid ? (v.x < L1 ? 0 : 1) : Math.min(1, Math.max(0, 0.5 + d / 2)); });
  const d: Demo = { frames: 240, fps: 24, aspect: 0.75, caption: "Linear blend skinning bending an arm", render(ctx, w, h, k) {
    const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const s = Math.min(w / 3.4, (h - 50) / 2.8), ox = w * 0.18, oy = (h - 40) * 0.62; const P = (x: number, y: number): [number, number] => [ox + x * s, oy - y * s];
    const a = (0.5 - 0.5 * Math.cos((k / 240) * Math.PI * 2)) * 2.4, ca = Math.cos(a), sa = Math.sin(a);
    const sk = verts.map((v) => { const bx = L1 + ca * (v.x - L1) - sa * v.y, by = sa * (v.x - L1) + ca * v.y; return [v.x * (1 - v.w) + bx * v.w, v.y * (1 - v.w) + by * v.w, v.w]; });
    ctx.strokeStyle = c.line; ctx.lineWidth = 1; for (let i = 0; i < N; i++) { const q = [sk[2 * i], sk[2 * i + 1], sk[2 * i + 3], sk[2 * i + 2]]; ctx.beginPath(); q.forEach((p, j) => { const [X, Y] = P(p[0], p[1]); j ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }); ctx.closePath(); ctx.fillStyle = (q[0][2] + q[1][2]) / 2 < 0.5 ? c.a1 : c.a2; ctx.globalAlpha = 0.25 + 0.5 * Math.abs((q[0][2] + q[1][2]) / 2 - 0.5); ctx.fill(); ctx.globalAlpha = 1; ctx.stroke(); }
    sk.forEach((p) => { const [X, Y] = P(p[0], p[1]); ctx.fillStyle = p[2] < 0.05 ? c.a1 : p[2] > 0.95 ? c.a2 : c.a3; ctx.beginPath(); ctx.arc(X, Y, 3, 0, 7); ctx.fill(); });
    const E = P(L1, 0), Hn = P(L1 + ca * L2, sa * L2), S0 = P(0, 0); ctx.strokeStyle = c.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(S0[0], S0[1]); ctx.lineTo(E[0], E[1]); ctx.lineTo(Hn[0], Hn[1]); ctx.stroke();
    const mid = sk.reduce((m, p, i) => (Math.abs(verts[i].x - L1) < 0.05 ? m.concat([p]) : m), [] as number[][]); const thick = mid.length >= 2 ? Math.hypot(mid[0][0] - mid[1][0], mid[0][1] - mid[1][1]) / (2 * R) : 1;
    text(ctx, "bend " + Math.round((a * 180) / Math.PI) + "°, elbow thickness " + Math.round(thick * 100) + "% of rest", 10, h - 24, c.ink, 12); text(ctx, "purple = vertices weighted to both bones", 10, h - 8, c.mut, 11); },
    extra(bar, refresh) { slider(bar, "blend width", 0.05, 1, 0.05, blend, (v) => { blend = v; recalc(); refresh(); }); btn(bar, "Rigid / blended", () => { rigid = !rigid; recalc(); refresh(); }); } };
  recalc(); return run(el, d, animated);
};
