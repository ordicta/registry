import { run, C, text, btn, type Demo } from "./kit.ts";
// Half-edge mesh following geometry-central (MIT): half-edges come in pairs so twin(h) = h ^ 1; next, tail vertex and
// face are stored per half-edge; faces without a partner become a boundary loop stored after the real faces. The demo
// builds a 3 x 3 vertex grid of eight triangles, then walks: next around a face, twin-then-next around the centre vertex,
// and next around the boundary loop. "Flip edge" runs the cited edge flip on the centre's first edge.
const INV = -1;
export function buildHE(polys: number[][]) { const next: number[] = [], vert: number[] = [], face: number[] = []; const nV = Math.max(...polys.flat()) + 1; const vHe = new Array(nV).fill(INV), fHe: number[] = []; const made = new Map<string, number>();
  polys.forEach((poly, f) => { let prev = INV, first = INV; poly.forEach((tail, k) => { const tip = poly[(k + 1) % poly.length]; const tw = made.get(tip + "," + tail); let he: number;
      if (tw === undefined) { he = next.length; next.push(INV, INV); vert.push(tail, tip); face.push(INV, INV); } else he = tw ^ 1;
      made.set(tail + "," + tip, he); face[he] = f; vHe[tail] = he; if (k === 0) { fHe[f] = he; first = he; } else next[prev] = he; prev = he; }); next[prev] = first; });
  let loops = 0; const nF = polys.length;
  for (let i = 0; i < next.length; i++) { if (face[i] !== INV) continue; const L = nF + loops; fHe.push(i); loops++; let cur = i, prv = INV;
    do { face[cur] = L; const t = cur ^ 1; vHe[vert[t]] = t; prv = cur; cur = next[cur ^ 1] ^ 1; while (face[cur] !== INV) { if (cur === i) break; cur = next[cur] ^ 1; } next[cur] = prv; } while (cur !== i); }
  return { next, vert, face, vHe, fHe, nF }; }
export function flipHE(m: ReturnType<typeof buildHE>, e: number) { const ha1 = 2 * e, hb1 = ha1 ^ 1; if (m.face[ha1] >= m.nF || m.face[hb1] >= m.nF) return false; const ha2 = m.next[ha1], ha3 = m.next[ha2], hb2 = m.next[hb1], hb3 = m.next[hb2];
  if (m.next[ha3] !== ha1 || m.next[hb3] !== hb1) return false; const va = m.vert[ha1], vb = m.vert[hb1], vc = m.vert[ha3], vd = m.vert[hb3]; const fa = m.face[ha1], fb = m.face[hb1];
  if (m.vHe[va] === ha1) m.vHe[va] = hb2; if (m.vHe[vb] === hb1) m.vHe[vb] = ha2; m.fHe[fa] = ha1; m.fHe[fb] = hb1;
  m.next[ha1] = hb3; m.next[hb3] = ha2; m.next[ha2] = ha1; m.next[hb1] = ha3; m.next[ha3] = hb2; m.next[hb2] = hb1; m.vert[ha1] = vc; m.vert[hb1] = vd; m.face[ha3] = fb; m.face[hb3] = fa; return true; }
export default (el: HTMLElement, animated: boolean) => {
  const P: [number, number][] = []; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) P.push([i + (j === 1 ? 0.08 : 0), j]);
  const polys: number[][] = []; for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const a = j * 3 + i, b = a + 1, c2 = a + 3, d2 = a + 4; if ((i + j) % 2 === 0) polys.push([a, b, d2], [a, d2, c2]); else polys.push([a, b, c2], [b, d2, c2]); }
  let m = buildHE(polys); let flips = 0;
  const walk = () => { const seq: { h: number; what: string }[] = []; let h = m.fHe[0]; do { seq.push({ h, what: "next around face 0" }); h = m.next[h]; } while (h !== m.fHe[0]);
    const s = m.vHe[4]; h = s; do { seq.push({ h, what: "twin then next around vertex 4" }); h = m.next[h ^ 1]; } while (h !== s && seq.length < 40);
    const b = m.fHe[m.nF]; h = b; do { seq.push({ h, what: "next around the boundary loop" }); h = m.next[h]; } while (h !== b && seq.length < 60); return seq; };
  let seq = walk(); const SUB = 10;
  const d: Demo = { frames: seq.length * SUB, fps: 24, aspect: 0.78, caption: "Half-edge mesh: a highlighted half-edge steps with next around one triangle, then with twin-then-next around the centre vertex, then with next around the boundary loop; each edge is drawn as two opposite arrows whose numbers differ only in the lowest bit",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const top = 30; const s = Math.min((w - 40) / 2, (h - top - 50) / 2); const ox = (w - 2 * s) / 2, oy = top + 8; const X = (p: [number, number]): [number, number] => [ox + p[0] * s, oy + (2 - p[1]) * s];
      const step = seq[Math.min(seq.length - 1, Math.floor(k / SUB))]; const cur = step.h;
      for (let f = 0; f < m.nF; f++) { const hs: number[] = []; let x = m.fHe[f]; do { hs.push(x); x = m.next[x]; } while (x !== m.fHe[f] && hs.length < 9); ctx.fillStyle = m.face[cur] === f ? c.a1 : c.line; ctx.globalAlpha = m.face[cur] === f ? 0.25 : 0.35; ctx.beginPath(); hs.forEach((q, i) => { const p = X(P[m.vert[q]]); if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1; }
      for (let q = 0; q < m.next.length; q++) { const a = X(P[m.vert[q]]), b = X(P[m.vert[q ^ 1]]); let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const l = Math.hypot(nx, ny); nx /= l; ny /= l; const off = -6; const ax = a[0] + (b[0] - a[0]) * 0.22 + nx * off, ay = a[1] + (b[1] - a[1]) * 0.22 + ny * off, bx = a[0] + (b[0] - a[0]) * 0.78 + nx * off, by = a[1] + (b[1] - a[1]) * 0.78 + ny * off;
        const hot = q === cur, tw = q === (cur ^ 1); ctx.strokeStyle = hot ? c.a2 : tw ? c.a3 : m.face[q] >= m.nF ? c.mut : c.ink; ctx.globalAlpha = hot || tw ? 1 : 0.45; ctx.lineWidth = hot ? 3 : 1.2; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
        const ang = Math.atan2(by - ay, bx - ax); ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx - 7 * Math.cos(ang - 0.4), by - 7 * Math.sin(ang - 0.4)); ctx.lineTo(bx - 7 * Math.cos(ang + 0.4), by - 7 * Math.sin(ang + 0.4)); ctx.closePath(); ctx.fillStyle = ctx.strokeStyle as string; ctx.fill(); ctx.globalAlpha = 1;
        if (hot || tw) text(ctx, String(q), (ax + bx) / 2 + nx * 10, (ay + by) / 2 + ny * 10 + 4, hot ? c.a2 : c.a3, 11, "center"); }
      P.forEach((p, i) => { const q = X(p); ctx.fillStyle = i === 4 ? c.a2 : c.ink; ctx.beginPath(); ctx.arc(q[0], q[1], 4, 0, 7); ctx.fill(); });
      text(ctx, step.what + ": half-edge " + cur + ", twin " + (cur ^ 1) + ", next " + m.next[cur] + ", tail v" + m.vert[cur] + ", face " + (m.face[cur] >= m.nF ? "boundary" : m.face[cur]), 8, 16, c.ink, 11);
      text(ctx, m.next.length + " half-edges, " + m.nF + " faces + 1 boundary loop" + (flips ? ", edges flipped: " + flips : ""), 8, h - 8, c.mut, 11); },
    extra(bar, refresh) { btn(bar, "Flip edge", () => { const e = m.vHe[4] >> 1; if (flipHE(m, e)) flips++; seq = walk(); d.frames = seq.length * SUB; refresh(); }); btn(bar, "Reset", () => { m = buildHE(polys); flips = 0; seq = walk(); d.frames = seq.length * SUB; refresh(); }); } };
  return run(el, d, animated);
};
