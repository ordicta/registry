import { run, C, text, slider, type Demo } from "./kit.ts";
// Fuzzy weapon choice as in Yuka's FuzzyModule (MIT) with the shotgun rules from its soldier example: distance and ammo
// are fuzzified into left-shoulder, triangle and right-shoulder sets, nine AND (min) rules raise the output sets
// (keeping the max), and the output is defuzzified by average of maxima and by a ten-sample centroid.
// The target walks in and out between 0 and 20 m; the ammo slider sets the shells left.
export type Set = { kind: "L" | "T" | "R"; a: number; b: number; c: number; rep: number };
const L = (a: number, b: number, c: number): Set => ({ kind: "L", a, b, c, rep: (a + b) / 2 }), T = (a: number, b: number, c: number): Set => ({ kind: "T", a, b, c, rep: b }), R = (a: number, b: number, c: number): Set => ({ kind: "R", a, b, c, rep: (b + c) / 2 });
export function dom(s: Set, v: number) { if (v >= s.a && v <= s.b) return s.kind === "L" ? 1 : (v - s.a) / (s.b - s.a); if (v > s.b && v <= s.c) return s.kind === "R" ? 1 : (s.c - v) / (s.c - s.b); return 0; }
export const DIST = [L(0, 5, 10), T(5, 10, 15), R(10, 15, 20)], AMMO = [L(0, 2, 4), T(2, 7, 10), R(7, 10, 12)], OUT = [L(0, 25, 50), T(25, 50, 75), R(50, 75, 100)];
// rows: distance close, medium, far; columns: ammo low, okay, loads; value: output set index (0 undesirable, 1 desirable, 2 very)
const RULES = [[1, 2, 2], [1, 2, 2], [0, 0, 0]];
export function infer(dist: number, ammo: number) { const dd = DIST.map((s) => dom(s, dist)), da = AMMO.map((s) => dom(s, ammo)), out = [0, 0, 0];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const v = Math.min(dd[i], da[j]); const o = RULES[i][j]; if (v > out[o]) out[o] = v; }
  let top = 0, bot = 0; OUT.forEach((s, i) => { top += s.rep * out[i]; bot += out[i]; }); const maxav = bot ? top / bot : 0;
  let area = 0, mom = 0; for (let k = 1; k <= 10; k++) { const x = k * 10; OUT.forEach((s, i) => { const cn = Math.min(out[i], dom(s, x)); area += cn; mom += x * cn; }); }
  return { dd, da, out, maxav, centroid: area ? mom / area : 0 }; }
export default (el: HTMLElement, animated: boolean) => {
  const F = 480; let ammo = 3; const NAMES_D = ["close", "medium", "far"], NAMES_A = ["low", "okay", "loads"], NAMES_O = ["undesirable", "desirable", "very desirable"];
  const d: Demo = { frames: F, fps: 30, aspect: 0.86, caption: "Fuzzy logic picking how much a soldier wants its shotgun, using the rule set from Yuka's soldier example. The target walks in and out between 0 and 20 metres. Distance and ammo get degrees in overlapping sets, nine AND rules fill the output sets, and the result is one desirability number from 0 to 100, which changes smoothly instead of jumping", render(ctx, w, h, k) {
      const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const dist = 10 - 9.9 * Math.cos((k / F) * Math.PI * 2); const r = infer(dist, ammo); const cols = [c.a1, c.a2, c.a3];
      const plot = (y0: number, ph: number, sets: Set[], max: number, val: number | null, degs: number[], names: string[], label: string, clip = false) => { const x0 = 8, pw = w * 0.62; const X = (v: number) => x0 + (v / max) * pw, Yv = (m: number) => y0 + ph - m * ph;
        ctx.strokeStyle = c.line; ctx.beginPath(); ctx.moveTo(x0, y0 + ph); ctx.lineTo(x0 + pw, y0 + ph); ctx.stroke();
        sets.forEach((s, i) => { const pts: [number, number][] = s.kind === "L" ? [[s.a, 1], [s.b, 1], [s.c, 0]] : s.kind === "T" ? [[s.a, 0], [s.b, 1], [s.c, 0]] : [[s.a, 0], [s.b, 1], [s.c, 1]];
          if (clip && degs[i] > 0) { ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = cols[i]; ctx.beginPath(); ctx.moveTo(X(s.a), Yv(0)); for (let v = s.a; v <= s.c + 0.001; v += (s.c - s.a) / 40) ctx.lineTo(X(v), Yv(Math.min(degs[i], dom(s, v)))); ctx.lineTo(X(s.c), Yv(0)); ctx.closePath(); ctx.fill(); ctx.restore(); }
          ctx.strokeStyle = cols[i]; ctx.lineWidth = 2; ctx.beginPath(); pts.forEach(([v, m], j) => (j ? ctx.lineTo(X(v), Yv(m)) : ctx.moveTo(X(v), Yv(m)))); ctx.stroke();
          text(ctx, names[i] + " " + degs[i].toFixed(2), x0 + pw + 10, y0 + 10 + i * 14, cols[i], 10); });
        if (val !== null) { ctx.strokeStyle = c.ink; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(X(val), y0 - 2); ctx.lineTo(X(val), y0 + ph); ctx.stroke(); ctx.setLineDash([]); }
        text(ctx, label, x0, y0 - 5, c.ink, 10); return X; };
      const ph = h * 0.15; plot(26, ph, DIST, 20, dist, r.dd, NAMES_D, "distance to target: " + dist.toFixed(1) + " m"); plot(26 + ph + 30, ph, AMMO, 12, ammo, r.da, NAMES_A, "shotgun ammo: " + ammo);
      const oy = 26 + 2 * (ph + 30), X = plot(oy, ph * 1.2, OUT, 100, null, r.out, NAMES_O, "output sets, clipped by the rules", true);
      ctx.strokeStyle = c.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(r.maxav), oy - 4); ctx.lineTo(X(r.maxav), oy + ph * 1.2); ctx.stroke();
      ctx.strokeStyle = c.mut; ctx.setLineDash([2, 3]); ctx.beginPath(); ctx.moveTo(X(r.centroid), oy - 4); ctx.lineTo(X(r.centroid), oy + ph * 1.2); ctx.stroke(); ctx.setLineDash([]);
      const by = oy + ph * 1.2 + 20; text(ctx, "desirability: average of maxima " + r.maxav.toFixed(1) + ", centroid " + r.centroid.toFixed(1), 8, by, c.ink, 11);
      const gy = by + 12, gh = h - gy - 18, gw = w - 16; ctx.strokeStyle = c.line; ctx.strokeRect(8.5, gy + 0.5, gw, gh); ctx.strokeStyle = c.a2; ctx.lineWidth = 1.5; ctx.beginPath();
      for (let i = 0; i <= 100; i++) { const dv = (i / 100) * 20, y = gy + gh - (infer(dv, ammo).maxav / 100) * gh; i ? ctx.lineTo(8 + (i / 100) * gw, y) : ctx.moveTo(8, y); } ctx.stroke();
      ctx.fillStyle = c.ink; ctx.beginPath(); ctx.arc(8 + (dist / 20) * gw, gy + gh - (r.maxav / 100) * gh, 3.5, 0, 6.283); ctx.fill(); text(ctx, "desirability against distance (0 to 20 m) at this ammo", 8, h - 5, c.mut, 10);
    }, extra(bar, refresh) { slider(bar, "ammo", 0, 12, 1, ammo, (v) => { ammo = v; refresh(); }); } };
  return run(el, d, animated);
};
