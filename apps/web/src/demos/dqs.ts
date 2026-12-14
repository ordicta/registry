import { run, C, text, slider, type Demo } from "./kit.ts";
// Dual quaternion skinning vs linear blend skinning on a tube. Bone A is fixed; bone B starts at the middle of the tube and twists about the tube's axis (and bends by the slider angle). Each vertex has weights that fade from A to B across the joint. Top: linear blend (average the two transformed positions), which pinches as the twist grows. Bottom: dual quaternion blend (weighted sum of dual quaternions with a sign check, normalised, then applied), which keeps the tube's width.
type Q = [number, number, number, number]; type V = [number, number, number];
const qmul = (a: Q, b: Q): Q => [a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3], a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2], a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1], a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0]];
const axis = (x: number, y: number, z: number, ang: number): Q => { const s = Math.sin(ang / 2); return [Math.cos(ang / 2), x * s, y * s, z * s]; };
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const rot = (q: Q, p: V): V => { const u: V = [q[1], q[2], q[3]]; const c1 = cross(u, p); const t: V = [c1[0] + q[0] * p[0], c1[1] + q[0] * p[1], c1[2] + q[0] * p[2]]; const c2 = cross(u, t); return [p[0] + 2 * c2[0], p[1] + 2 * c2[1], p[2] + 2 * c2[2]]; };
export default (el: HTMLElement, animated: boolean) => {
  let bendDeg = 20; const RINGS = 22, SEG = 18, R0 = 0.32;
  const d: Demo = { frames: 360, fps: 30, aspect: 1.0, caption: "A tube is twisted at its middle joint: linear blending (top) pinches it into a thin neck, dual quaternion blending (bottom) keeps it round", render(ctx, w, h, k) {
    const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h);
    const ph = k / 360, twist = (1 - Math.cos(ph * Math.PI * 2)) / 2 * Math.PI * 0.95, bend = (bendDeg * Math.PI) / 180;
    const qB = qmul(axis(0, 0, 1, bend), axis(1, 0, 0, twist)); const pivot: V = [1, 0, 0]; const rp = rot(qB, pivot); const tB: V = [pivot[0] - rp[0], pivot[1] - rp[1], pivot[2] - rp[2]];
    const dualB = qmul([0, tB[0], tB[1], tB[2]], qB).map((v) => v * 0.5) as Q; const realA: Q = [1, 0, 0, 0];
    const wOf = (x: number) => { const u = Math.min(1, Math.max(0, (x - 0.55) / 0.9)); return u * u * (3 - 2 * u); };
    const S = Math.min(w * 0.42, h * 0.3), panelH = (h - 30) / 2;
    const proj = (p: V, oy: number): [number, number] => [w * 0.06 + p[0] * S + p[2] * S * 0.35, oy + S * 0.25 - p[1] * S + p[2] * S * 0.28];
    const panel = (oy: number, dq: boolean) => { ctx.save(); ctx.beginPath(); ctx.rect(0, oy - panelH / 2, w, panelH); ctx.clip(); const rings: [number, number][][] = []; let minR = 9;
      for (let i = 0; i <= RINGS; i++) { const x = (i / RINGS) * 2, wb = wOf(x), wa = 1 - wb; const ring: [number, number][] = []; let rr = 0; const ctr: V = [0, 0, 0]; const pts: V[] = [];
        for (let j = 0; j < SEG; j++) { const a = (j / SEG) * Math.PI * 2; const p: V = [x, Math.cos(a) * R0, Math.sin(a) * R0]; let q: V;
          if (!dq) { const pb = rot(qB, p); q = [wa * p[0] + wb * (pb[0] + tB[0]), wa * p[1] + wb * (pb[1] + tB[1]), wa * p[2] + wb * (pb[2] + tB[2])]; }
          else { let sb = 1; if (realA[0] * qB[0] + realA[1] * qB[1] + realA[2] * qB[2] + realA[3] * qB[3] < 0) sb = -1; const r: Q = [wa + wb * sb * qB[0], wb * sb * qB[1], wb * sb * qB[2], wb * sb * qB[3]]; const dd: Q = [wb * sb * dualB[0], wb * sb * dualB[1], wb * sb * dualB[2], wb * sb * dualB[3]]; const n = Math.hypot(r[0], r[1], r[2], r[3]); const rn = r.map((v) => v / n) as Q, dn = dd.map((v) => v / n) as Q; const pr = rot(rn, p); const u: V = [rn[1], rn[2], rn[3]], dv: V = [dn[1], dn[2], dn[3]], cr = cross(u, dv); q = [pr[0] + 2 * (rn[0] * dv[0] - dn[0] * u[0] + cr[0]), pr[1] + 2 * (rn[0] * dv[1] - dn[0] * u[1] + cr[1]), pr[2] + 2 * (rn[0] * dv[2] - dn[0] * u[2] + cr[2])]; }
          pts.push(q); ctr[0] += q[0] / SEG; ctr[1] += q[1] / SEG; ctr[2] += q[2] / SEG; ring.push(proj(q, oy)); }
        for (const q of pts) rr += Math.hypot(q[0] - ctr[0], q[1] - ctr[1], q[2] - ctr[2]) / SEG; minR = Math.min(minR, rr); rings.push(ring); }
      ctx.lineWidth = 1; for (let j = 0; j < SEG; j += 3) { ctx.strokeStyle = j % 6 ? c.line : c.mut; ctx.beginPath(); rings.forEach((r, i) => (i ? ctx.lineTo(r[j][0], r[j][1]) : ctx.moveTo(r[j][0], r[j][1]))); ctx.stroke(); }
      rings.forEach((r, i) => { ctx.strokeStyle = dq ? c.a1 : c.a2; ctx.globalAlpha = 0.35 + 0.65 * (i % 2 ? 0.5 : 1); ctx.beginPath(); r.forEach((p, j) => (j ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.stroke(); }); ctx.globalAlpha = 1;
      const pa = proj([0, 0, 0], oy), pb = proj(rot(qB, [2, 0, 0]).map((v, i) => v + tB[i]) as V, oy), pj = proj(pivot, oy); ctx.strokeStyle = c.a3; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(pa[0], pa[1]); ctx.lineTo(pj[0], pj[1]); ctx.lineTo(pb[0], pb[1]); ctx.stroke(); ctx.fillStyle = c.a3; [pa, pj].forEach((p) => { ctx.beginPath(); ctx.arc(p[0], p[1], 4, 0, 6.283); ctx.fill(); });
      text(ctx, (dq ? "dual quaternion" : "linear blend") + ": thinnest ring " + Math.round((minR / R0) * 100) + "% of rest width", 8, oy - panelH / 2 + 16, c.ink, 12); ctx.restore(); };
    panel(panelH / 2 + 8, false); panel(panelH * 1.5 + 14, true);
    text(ctx, "twist " + Math.round((twist * 180) / Math.PI) + "°  bend " + bendDeg + "°", 8, h - 8, c.mut, 12); },
    extra(bar, refresh) { slider(bar, "bend°", 0, 90, 5, bendDeg, (v) => { bendDeg = v; refresh(); }); } };
  return run(el, d, animated);
};
