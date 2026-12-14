import { run, C, text, btn, type Demo } from "./kit.ts";
// Per-vertex tangents as in three.js BufferGeometry.computeTangents (MIT): per triangle, solve the position and UV
// edge differences for the u direction (sdir) and v direction (tdir), add them at all three corners; per vertex,
// Gram-Schmidt the u direction against the normal and store w = -1 when (n x t) . tdir < 0. The mesh is a curved
// panel whose right half has mirrored UVs (u runs backwards), lit through a procedural bump normal map. With
// "ignore w" the shader assumes w = +1 everywhere, so the bumps on the mirrored half light from the wrong side.
type V = [number, number, number];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V): V => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export function computeTangents(pos: V[], nrm: V[], uv: [number, number][], idx: number[]) {
  const t1: V[] = pos.map(() => [0, 0, 0]), t2: V[] = pos.map(() => [0, 0, 0]);
  for (let j = 0; j < idx.length; j += 3) { const [a, b, c] = [idx[j], idx[j + 1], idx[j + 2]]; const e1 = sub(pos[b], pos[a]), e2 = sub(pos[c], pos[a]); const du1 = uv[b][0] - uv[a][0], dv1 = uv[b][1] - uv[a][1], du2 = uv[c][0] - uv[a][0], dv2 = uv[c][1] - uv[a][1];
    const r = 1 / (du1 * dv2 - du2 * dv1); if (!isFinite(r)) continue; const sd: V = [(e1[0] * dv2 - e2[0] * dv1) * r, (e1[1] * dv2 - e2[1] * dv1) * r, (e1[2] * dv2 - e2[2] * dv1) * r], td: V = [(e2[0] * du1 - e1[0] * du2) * r, (e2[1] * du1 - e1[1] * du2) * r, (e2[2] * du1 - e1[2] * du2) * r];
    for (const v of [a, b, c]) for (let k = 0; k < 3; k++) { t1[v][k] += sd[k]; t2[v][k] += td[k]; } }
  return pos.map((_, v) => { const n = nrm[v], t = t1[v]; let tt = norm(sub(t, n.map((x) => x * dot(n, t)) as V)); if (Math.hypot(...tt) === 0) tt = norm(cross(n, Math.abs(n[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0])); const w = dot(cross(n, t), t2[v]) < 0 ? -1 : 1; return [...tt, w] as [number, number, number, number]; });
}
export default (el: HTMLElement, animated: boolean) => {
  const F = 360, NX = 16, NY = 8; let ignoreW = false;
  // curved panel: x across, bent in z; left half u = 0..1, right half mirrored (u = 1..0), with split vertices on the seam
  const pos: V[] = [], nrm: V[] = [], uv: [number, number][] = [], idx: number[] = [];
  const side = (mir: boolean) => { const base = pos.length; for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX / 2; i++) { const gx = mir ? NX / 2 + i : i, x = -1.6 + (3.2 * gx) / NX, y = -0.8 + (1.6 * j) / NY, a = x * 0.6; pos.push([Math.sin(a) * 1.7, y, Math.cos(a) * 1.7 - 1.7]); nrm.push([Math.sin(a), 0, Math.cos(a)]); const u = i / (NX / 2); uv.push([mir ? 1 - u : u, j / NY]); }
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX / 2; i++) { const a = base + j * (NX / 2 + 1) + i, b = a + 1, c = a + NX / 2 + 1, d = c + 1; idx.push(a, b, d, a, d, c); } };
  side(false); side(true); const tan = computeTangents(pos, nrm, uv, idx);
  const bump = (u: number, v: number): [number, number] => { const fx = u * 4, fy = v * 3; const cx = fx - Math.floor(fx) - 0.5, cy = fy - Math.floor(fy) - 0.5; const r2 = cx * cx + cy * cy; return r2 < 0.12 ? [cx * 2.2, cy * 2.2] : [0, 0]; }; // slopes of round studs
  const d: Demo = { frames: F, fps: 30, aspect: 0.9, caption: "A curved panel whose right half reuses the texture mirrored, lit through a normal map of round studs. Tangents come from the UVs; the right half gets w = -1. Turn on Ignore w and the studs on the mirrored half light from the wrong side", render(ctx, w, h, k) {
      const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const la = (k / F) * Math.PI * 2; const L = norm([Math.cos(la) * 0.8, Math.sin(la) * 0.8, 0.6]);
      const S = Math.min(w / 3.6, h / 2.4), ox = w / 2, oy = h * 0.4; const pr = (p: V): [number, number] => [ox + p[0] * S, oy - p[1] * S - p[2] * S * 0.25];
      const sub2 = 3; for (let q = 0; q < idx.length; q += 6) { const [a, b, , , dd, cc] = idx.slice(q, q + 6); for (let sj = 0; sj < sub2; sj++) for (let si = 0; si < sub2; si++) { const s0 = (si + 0.5) / sub2, t0 = (sj + 0.5) / sub2;
        const lerp = (A: number[], Bv: number[], Cv: number[], Dv: number[]) => A.map((_, k2) => (A[k2] * (1 - s0) + Bv[k2] * s0) * (1 - t0) + (Cv[k2] * (1 - s0) + Dv[k2] * s0) * t0);
        const n = norm(lerp(nrm[a], nrm[b], nrm[cc], nrm[dd]) as V), tg = lerp(tan[a], tan[b], tan[cc], tan[dd]), t = norm([tg[0], tg[1], tg[2]]), wv = ignoreW ? 1 : tan[a][3]; const bt = cross(n, t).map((x) => x * wv) as V; const u = lerp(uv[a], uv[b], uv[cc], uv[dd]);
        const [sx, sy] = bump(u[0], u[1]); const pn = norm([n[0] - t[0] * sx - bt[0] * sy, n[1] - t[1] * sx - bt[1] * sy, n[2] - t[2] * sx - bt[2] * sy]); const lit = Math.max(0, dot(pn, L)) * 0.85 + 0.12;
        const corner = (ds: number, dt: number) => { const ss = (si + ds) / sub2, tt = (sj + dt) / sub2; const P = [0, 1, 2].map((k2) => (pos[a][k2] * (1 - ss) + pos[b][k2] * ss) * (1 - tt) + (pos[cc][k2] * (1 - ss) + pos[dd][k2] * ss) * tt) as V; return pr(P); };
        const p0 = corner(0, 0), p1 = corner(1, 0), p2 = corner(1, 1), p3 = corner(0, 1); ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.lineTo(p3[0], p3[1]); ctx.closePath();
        const g = Math.round(lit * 220); ctx.fillStyle = "rgb(" + Math.round(g * 0.95) + "," + Math.round(g * 0.85) + "," + Math.round(g * 0.7 + 20) + ")"; ctx.fill(); } }
      for (let v = 0; v < pos.length; v += 2) { if (Math.floor(v / (NX / 2 + 1)) % 2) continue; const p = pos[v], t = tan[v]; const [x0, y0] = pr(p), [x1, y1] = pr([p[0] + t[0] * 0.22, p[1] + t[1] * 0.22, p[2] + t[2] * 0.22]); ctx.strokeStyle = t[3] > 0 ? c.a1 : c.a2; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); }
      const [lx, ly] = pr([L[0] * 1.9, L[1] * 1.1, 0.3]); ctx.fillStyle = c.a2; ctx.beginPath(); ctx.arc(lx, ly, 5, 0, 6.283); ctx.fill();
      text(ctx, "left: u runs right (w = +1)   right: mirrored (w = -1)", 10, 18, c.ink, 11);
      text(ctx, "arrows: tangent t, blue w = +1, orange w = -1", 10, h - 30, c.mut, 10);
      text(ctx, ignoreW ? "ignoring w: mirrored studs lit from the wrong side" : "bitangent = w (n x t): studs lit the same on both halves", 10, h - 12, ignoreW ? c.a2 : c.a1, 11);
    }, extra(bar, refresh) { const b = btn(bar, "Ignore w", () => { ignoreW = !ignoreW; b.textContent = ignoreW ? "Use w" : "Ignore w"; refresh(); }); } };
  return run(el, d, animated);
};
