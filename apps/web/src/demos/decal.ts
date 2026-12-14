import { run, C, text, btn, type Demo } from "./kit.ts";
// Projected mesh decal as in three.js DecalGeometry (MIT): move the target's triangles into projector space, clip them
// against the six faces of the box (0 corners out: keep; 1 out: two triangles; 2 out: one smaller triangle; 3 out:
// drop), take uv = 0.5 + x / width, 0.5 + y / height, and draw the pieces on top. Here the target is a wavy height
// field, the projector points straight down and glides over it, turning slowly. The decal is a checker by uv.
type V = [number, number, number]; type DV = { p: V; };
const G = 14, S = 3.2;
const height = (x: number, z: number) => 0.35 * Math.sin(x * 1.7) * Math.cos(z * 1.3) + 0.18 * Math.sin(z * 2.6 + x);
function surface(): V[] { const tris: V[] = []; const P = (i: number, j: number): V => { const x = -S / 2 + (i / G) * S, z = -S / 2 + (j / G) * S; return [x, height(x, z), z]; };
  for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) tris.push(P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j), P(i + 1, j + 1), P(i, j + 1)); return tris; }
function clipAll(vs: DV[], ax: number, sign: number, half: number): DV[] { const out: DV[] = []; const dd = (v: DV) => v.p[ax] * sign - half;
  const cut = (a: DV, b: DV): DV => { const d0 = dd(a), d1 = dd(b), s = d0 / (d0 - d1); return { p: [a.p[0] + s * (b.p[0] - a.p[0]), a.p[1] + s * (b.p[1] - a.p[1]), a.p[2] + s * (b.p[2] - a.p[2])] }; };
  for (let i = 0; i < vs.length; i += 3) { const t = [vs[i], vs[i + 1], vs[i + 2]], o = t.map((v) => dd(v) > 0), n = o.filter(Boolean).length;
    if (n === 0) out.push(...t); else if (n === 1) { const k = o.indexOf(true), a = t[(k + 1) % 3], b = t[(k + 2) % 3], c1 = cut(t[k], a), c2 = cut(t[k], b); out.push(a, b, c1, c1, b, c2); }
    else if (n === 2) { const k = o.indexOf(false), a = t[k]; out.push(a, cut(a, t[(k + 1) % 3]), cut(a, t[(k + 2) % 3])); } }
  return out; }
export default (el: HTMLElement, animated: boolean) => {
  const F = 420, base = surface(); let deep = false, wire = true;
  const d: Demo = { frames: F, fps: 30, aspect: 0.8, caption: "A checker decal projected straight down onto a wavy surface by a box that glides and turns. Triangles inside the box are clipped to its faces and get texture coordinates from the box, so the decal bends with the surface", render(ctx, w, h, k) {
      const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const t = (k / F) * Math.PI * 2; const px = 0.9 * Math.sin(t), pz = 0.6 * Math.sin(2 * t), rot = t * 0.5, size = 1.1, depth = deep ? 3 : 0.9;
      const cr = Math.cos(rot), sr = Math.sin(rot); const py = height(px, pz);
      const toBox = (v: V): V => { const x = v[0] - px, y = v[1] - py, z = v[2] - pz; return [x * cr + z * sr, -x * sr + z * cr, y]; }; // box x,y across the ground, box z = up
      let dv: DV[] = base.map((p) => ({ p: toBox(p) })); for (const [ax, sg, hf] of [[0, 1, size / 2], [0, -1, size / 2], [1, 1, size / 2], [1, -1, size / 2], [2, 1, depth / 2], [2, -1, depth / 2]] as [number, number, number][]) dv = clipAll(dv, ax, sg, hf);
      const fromBox = (b: V): V => { const x = b[0] * cr - b[1] * sr, z = b[0] * sr + b[1] * cr; return [x + px, b[2] + py, z + pz]; };
      const yaw = 0.6, cy = Math.cos(yaw), sy = Math.sin(yaw), tilt = 0.75, sc = Math.min(w, h) * 0.27, ox = w / 2, oy = h * 0.5;
      const pr = (p: V): [number, number, number] => { const x = p[0] * cy + p[2] * sy, z = -p[0] * sy + p[2] * cy; return [ox + x * sc, oy - (p[1] * Math.cos(tilt) - z * Math.sin(tilt)) * sc, p[1] * Math.sin(tilt) + z * Math.cos(tilt)]; };
      const L: V = [0.4, 0.8, 0.3]; const tri = (a: V, b: V, cc: V) => { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [cc[0] - a[0], cc[1] - a[1], cc[2] - a[2]]; const nx = u[1] * v[2] - u[2] * v[1], ny = u[2] * v[0] - u[0] * v[2], nz = u[0] * v[1] - u[1] * v[0]; const l = Math.hypot(nx, ny, nz) || 1; return Math.abs((nx * L[0] + ny * L[1] + nz * L[2]) / l); };
      const list: { z: number; pts: [number, number, number][]; fill: string; edge?: string }[] = [];
      for (let i = 0; i < base.length; i += 3) { const q = [pr(base[i]), pr(base[i + 1]), pr(base[i + 2])]; const lt = 0.35 + 0.5 * tri(base[i], base[i + 1], base[i + 2]); list.push({ z: (q[0][2] + q[1][2] + q[2][2]) / 3, pts: q, fill: "rgba(120,140,160," + lt.toFixed(2) + ")", edge: wire ? c.line : undefined }); }
      for (let i = 0; i < dv.length; i += 3) { const b = [dv[i].p, dv[i + 1].p, dv[i + 2].p]; const cu = (b[0][0] + b[1][0] + b[2][0]) / 3 / size + 0.5, cvv = (b[0][1] + b[1][1] + b[2][1]) / 3 / size + 0.5; const chk = (Math.floor(cu * 4) + Math.floor(cvv * 4)) % 2;
        const q = b.map((p) => pr(fromBox(p))); list.push({ z: (q[0][2] + q[1][2] + q[2][2]) / 3 + 0.02, pts: q, fill: chk ? c.a2 : c.a3, edge: wire ? c.ink : undefined }); }
      list.sort((a, b) => a.z - b.z);
      for (const it of list) { ctx.beginPath(); ctx.moveTo(it.pts[0][0], it.pts[0][1]); ctx.lineTo(it.pts[1][0], it.pts[1][1]); ctx.lineTo(it.pts[2][0], it.pts[2][1]); ctx.closePath(); ctx.fillStyle = it.fill; ctx.fill(); if (it.edge) { ctx.strokeStyle = it.edge; ctx.lineWidth = 0.5; ctx.stroke(); } }
      // projector box outline
      const corners: V[] = []; for (const zz of [-depth / 2, depth / 2]) for (const [xx, yy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) corners.push(fromBox([(xx * size) / 2, (yy * size) / 2, zz]));
      const P2 = corners.map(pr); ctx.strokeStyle = c.a1; ctx.lineWidth = 1.2; for (const [a, b] of [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]]) { ctx.beginPath(); ctx.moveTo(P2[a][0], P2[a][1]); ctx.lineTo(P2[b][0], P2[b][1]); ctx.stroke(); }
      text(ctx, "target " + base.length / 3 + " triangles, decal " + dv.length / 3 + " triangles", 10, 18, c.ink, 12);
      text(ctx, "box depth " + depth.toFixed(1) + (deep ? ": reaches over the ridges" : ": just the local surface"), 10, h - 12, c.mut, 11);
    }, extra(bar, refresh) {
      const b1 = btn(bar, "Deep box", () => { deep = !deep; b1.textContent = deep ? "Shallow box" : "Deep box"; refresh(); });
      const b2 = btn(bar, "Hide edges", () => { wire = !wire; b2.textContent = wire ? "Hide edges" : "Show edges"; refresh(); }); } };
  return run(el, d, animated);
};
