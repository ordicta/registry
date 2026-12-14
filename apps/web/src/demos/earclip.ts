import { run, C, text, btn, rng, type Demo } from "./kit.ts";
// Ear clipping with one hole, following mapbox/earcut (ISC): the ring is a circular doubly linked list; a vertex is an
// ear tip when its corner is convex (area < 0 in earcut's sign) and no reflex vertex of the ring lies inside the
// triangle (isEar). The hole is joined to the outer ring by a bridge from its leftmost point (findHoleBridge, the
// classic unindexed version) and the two rings become one. Each frame step shows one ear test: green = clipped,
// orange = rejected (reflex corner or a vertex inside). earcut's z-order hashing, curing and splitting are left out.
type P = [number, number];
interface N { i: number; x: number; y: number; prev: N; next: N }
export interface Try { a: number; b: number; c: number; ok: boolean; why: "" | "reflex" | "inside" }
const area = (p: N, q: N, r: N) => (q.y - p.y) * (r.x - q.x) - (q.x - p.x) * (r.y - q.y);
const pit = (ax: number, ay: number, bx: number, by: number, cx: number, cy: number, px: number, py: number) => (cx - px) * (ay - py) >= (ax - px) * (cy - py) && (ax - px) * (by - py) >= (bx - px) * (ay - py) && (bx - px) * (cy - py) >= (cx - px) * (by - py);
const node = (i: number, x: number, y: number): N => { const n = { i, x, y } as N; n.prev = n; n.next = n; return n; };
function ins(i: number, x: number, y: number, last: N | null) { const p = node(i, x, y); if (last) { p.next = last.next; p.prev = last; last.next.prev = p; last.next = p; } return p; }
function rem(p: N) { p.next.prev = p.prev; p.prev.next = p.next; }
function signedArea(d: number[], s: number, e: number) { let sum = 0; for (let i = s, j = e - 2; i < e; i += 2) { sum += (d[j] - d[i]) * (d[i + 1] + d[j + 1]); j = i; } return sum; }
function ring(d: number[], s: number, e: number, cw: boolean) { let last: N | null = null; if (cw === signedArea(d, s, e) > 0) for (let i = s; i < e; i += 2) last = ins(i / 2, d[i], d[i + 1], last); else for (let i = e - 2; i >= s; i -= 2) last = ins(i / 2, d[i], d[i + 1], last); return last!; }
const locallyInside = (a: N, b: N) => (area(a.prev, a, a.next) < 0 ? area(a, b, a.next) >= 0 && area(a, a.prev, b) >= 0 : area(a, b, a.prev) < 0 || area(a, a.next, b) < 0);
function split(a: N, b: N) { const a2 = node(a.i, a.x, a.y), b2 = node(b.i, b.x, b.y), an = a.next, bp = b.prev; a.next = b; b.prev = a; a2.next = an; an.prev = a2; b2.next = a2; a2.prev = b2; bp.next = b2; b2.prev = bp; return b2; }
function bridge(h: N, outer: N) { let p = outer, qx = -Infinity, m: N | null = null; const hx = h.x, hy = h.y;
  do { if (hy <= p.y && hy >= p.next.y && p.next.y !== p.y) { const x = p.x + ((hy - p.y) * (p.next.x - p.x)) / (p.next.y - p.y); if (x <= hx && x > qx) { qx = x; m = p.x < p.next.x ? p : p.next; if (x === hx) return m; } } p = p.next; } while (p !== outer);
  if (!m) return null; const stop = m, mx = m.x, my = m.y; let tanMin = Infinity; p = m;
  do { if (hx >= p.x && p.x >= mx && hx !== p.x && pit(hy < my ? hx : qx, hy, mx, my, hy < my ? qx : hx, hy, p.x, p.y)) { const tan = Math.abs(hy - p.y) / (hx - p.x); if (locallyInside(p, h) && (tan < tanMin || (tan === tanMin && p.x > m.x))) { m = p; tanMin = tan; } } p = p.next; } while (p !== stop);
  return m; }
function whyNot(ear: N): Try["why"] { const a = ear.prev, b = ear, c = ear.next; if (area(a, b, c) >= 0) return "reflex"; let p = c.next;
  while (p !== a) { if (!(a.x === p.x && a.y === p.y) && pit(a.x, a.y, b.x, b.y, c.x, c.y, p.x, p.y) && area(p.prev, p, p.next) >= 0) return "inside"; p = p.next; } return ""; }
/** Triangulate an outer ring with optional holes (flat x,y arrays). Returns triangles, every ear test, and the bridges. */
export function earclip(data: number[], holes: number[] = []) {
  const outerLen = holes.length ? holes[0] * 2 : data.length; let ear = ring(data, 0, outerLen, true); const bridges: [number, number][] = [];
  if (holes.length) { const q: N[] = []; holes.forEach((h, k) => { const s = h * 2, e = k < holes.length - 1 ? holes[k + 1] * 2 : data.length; const l = ring(data, s, e, false); let p = l, left = l; do { if (p.x < left.x || (p.x === left.x && p.y < left.y)) left = p; p = p.next; } while (p !== l); q.push(left); });
    q.sort((a, b) => a.x - b.x); for (const h of q) { const b = bridge(h, ear); if (b) { bridges.push([h.i, b.i]); split(b, h); ear = b; } } }
  const tris: number[] = [], tries: Try[] = []; let stop = ear;
  while (ear.prev !== ear.next) { const why = whyNot(ear); tries.push({ a: ear.prev.i, b: ear.i, c: ear.next.i, ok: why === "", why });
    if (why === "") { tris.push(ear.prev.i, ear.i, ear.next.i); const next = ear.next; rem(ear); ear = next; stop = next; continue; }
    ear = ear.next; if (ear === stop) break; }
  return { tris, tries, bridges };
}
export function shape(seed: number) { const r = rng(seed); const out: number[] = []; const n = 15;
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; const rad = i % 2 ? 0.55 + 0.25 * r() : 0.85 + 0.15 * r(); out.push(Math.cos(a) * rad * 1.25, Math.sin(a) * rad); }
  const hole = out.length / 2; const hx = -0.12 + 0.1 * r(), hy = 0.02 * r(); [[-0.2, -0.16], [0.18, -0.2], [0.24, 0.14], [-0.14, 0.2]].forEach(([x, y]) => out.push(hx + x, hy + y)); return { data: out, holes: [hole] }; }
export default (el: HTMLElement, animated: boolean) => {
  let seed = 4, sh = shape(seed), res = earclip(sh.data, sh.holes); const F = 300;
  const d: Demo = { frames: F, fps: 24, aspect: 0.78, caption: "Ear clipping a polygon with a hole: the hole is joined to the outside by a bridge, then one corner at a time is tested; convex corners with no other vertex inside are cut off as triangles until none are left", render(ctx, w, h, k) {
      const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const s = Math.min((w - 24) / 3.2, (h - 84) / 2.1), ox = w / 2, oy = 40 + (h - 84) / 2 + 4; const D = sh.data;
      const X = (i: number): P => [ox + D[i * 2] * s, oy - D[i * 2 + 1] * s]; const n = res.tries.length; const si = Math.min(n - 1, Math.floor((k / (F * 0.85)) * n)); const done = k >= F * 0.85;
      let clipped = 0; for (let j = 0; j <= (done ? n - 1 : si); j++) if (res.tries[j].ok) clipped++;
      // outline of the original rings
      const outerN = sh.holes[0]; ctx.strokeStyle = c.line; ctx.lineWidth = 1.5; ctx.beginPath(); for (let i = 0; i < outerN; i++) { const p = X(i); i ? ctx.lineTo(...p) : ctx.moveTo(...p); } ctx.closePath(); ctx.moveTo(...X(outerN)); for (let i = outerN + 1; i < D.length / 2; i++) ctx.lineTo(...X(i)); ctx.closePath(); ctx.stroke();
      for (let t = 0; t < clipped; t++) { const [a, b, cc] = [res.tris[t * 3], res.tris[t * 3 + 1], res.tris[t * 3 + 2]]; ctx.globalAlpha = 0.22 + 0.18 * (t % 3) / 2; ctx.fillStyle = c.a1; ctx.beginPath(); ctx.moveTo(...X(a)); ctx.lineTo(...X(b)); ctx.lineTo(...X(cc)); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = c.a1; ctx.lineWidth = 1; ctx.stroke(); }
      if (!done) { const tr = res.tries[si]; ctx.fillStyle = tr.ok ? c.a1 : c.a2; ctx.globalAlpha = 0.45; ctx.beginPath(); ctx.moveTo(...X(tr.a)); ctx.lineTo(...X(tr.b)); ctx.lineTo(...X(tr.c)); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = tr.ok ? c.a1 : c.a2; ctx.lineWidth = 2.5; ctx.stroke();
        ctx.fillStyle = tr.ok ? c.a1 : c.a2; ctx.beginPath(); ctx.arc(...X(tr.b), 5, 0, 6.283); ctx.fill(); }
      for (const [a, b] of res.bridges) { ctx.setLineDash([4, 4]); ctx.strokeStyle = c.a3; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(...X(a)); ctx.lineTo(...X(b)); ctx.stroke(); ctx.setLineDash([]); }
      for (let i = 0; i < D.length / 2; i++) { ctx.fillStyle = c.mut; ctx.beginPath(); ctx.arc(...X(i), 2.5, 0, 6.283); ctx.fill(); }
      const total = res.tris.length / 3; const tr = res.tries[si];
      text(ctx, done ? "done: " + total + " triangles from " + D.length / 2 + " vertices and 1 hole (n + 2 x holes - 2)" : "test " + (si + 1) + " of " + n + ": " + (tr.ok ? "ear, cut it off" : tr.why === "reflex" ? "corner bends inwards, skip" : "another vertex is inside, skip"), 10, 16, c.ink, 11);
      text(ctx, "triangles cut: " + clipped + " of " + total + "   dashed purple: bridge to the hole", 10, 30, c.mut, 10); },
    extra(bar, refresh) { btn(bar, "New shape", () => { seed += 1; sh = shape(seed); res = earclip(sh.data, sh.holes); refresh(); }); } };
  return run(el, d, animated);
};
