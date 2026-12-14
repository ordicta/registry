import { run, C, text, slider, type Demo } from "./kit.ts";
// Gerstner waves. Top: a side view of one wave; marker points on the water each go round a circle, moving sideways
// towards the crest by Q times A, so they crowd at the crest. Q is Finch's steepness: 0 is a plain sine, 1 / (k A) is a
// sharp crest and more makes loops. Bottom: an ocean patch from four waves in different directions, drawn as a
// shaded grid in a tilted view. Each wave's speed comes from the deep-water dispersion relation, omega = sqrt(g k).
const G = 9.81;
const WAVES = [{ L: 16, A: 0.55, dir: 0.2, ph: 0 }, { L: 9, A: 0.3, dir: -0.5, ph: 1.3 }, { L: 5.5, A: 0.16, dir: 0.9, ph: 2.1 }, { L: 3.2, A: 0.08, dir: -1.2, ph: 0.4 }].map((w) => { const k = (2 * Math.PI) / w.L; return { ...w, k, om: Math.sqrt(G * k), dx: Math.cos(w.dir), dz: Math.sin(w.dir) }; });
export default (el: HTMLElement, animated: boolean) => {
  let steep = 0.8; const NX = 44, NZ = 26, PS = 1.05;
  const d: Demo = { frames: 600, fps: 30, aspect: 1.05, caption: "One Gerstner wave seen from the side with marker points circling, and an ocean patch made from four such waves", render(ctx, w, h, k) {
    const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const t = k / 30;
    // side view: one wave, wavelength 12 m, amplitude 0.9 m
    const L = 12, A = 0.9, kk = (2 * Math.PI) / L, om = Math.sqrt(G * kk), Q = steep / (kk * A); const span = 24, sx = (w - 20) / span, base = 70, sy = 22;
    ctx.strokeStyle = c.line; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(10, base); ctx.lineTo(w - 10, base); ctx.stroke();
    ctx.strokeStyle = c.a1; ctx.lineWidth = 2.5; ctx.beginPath(); for (let i = 0; i <= 240; i++) { const x0 = (i / 240) * span, ph = kk * x0 - om * t; const x = x0 - Q * A * Math.sin(ph), y = A * Math.cos(ph); const X = 10 + x * sx, Y = base - y * sy; i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); } ctx.stroke();
    for (let i = 0; i <= 16; i++) { const x0 = (i / 16) * span, ph = kk * x0 - om * t; const X0 = 10 + x0 * sx; ctx.strokeStyle = c.line; ctx.beginPath(); ctx.ellipse(X0, base, Math.max(0.5, Q * A * sx), A * sy, 0, 0, 6.283); ctx.stroke(); ctx.fillStyle = c.a2; ctx.beginPath(); ctx.arc(10 + (x0 - Q * A * Math.sin(ph)) * sx, base - A * Math.cos(ph) * sy, 3, 0, 6.283); ctx.fill(); }
    text(ctx, "one wave: 12 m long, period " + ((2 * Math.PI) / om).toFixed(2) + " s, Q k A = " + steep.toFixed(2) + (steep > 1 ? " (loops)" : ""), 10, base + sy * A + 22, c.mut, 11);
    // ocean patch
    const top = base + sy * A + 36, ph2 = h - top - 26, cx = w / 2; const proj = (x: number, z: number, y: number) => { const zz = z / (NZ * PS); const sc = 0.55 + 0.45 * zz; return [cx + (x - (NX * PS) / 2) * sc * ((w - 20) / (NX * PS)), top + ph2 * 0.12 + (1 - zz) * ph2 * 0.78 - y * 9 * sc] as const; };
    const Qs = steep / WAVES.reduce((s, q) => s + q.k * q.A, 0);
    const P: [number, number, number][] = []; for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) { const x0 = i * PS, z0 = j * PS; let x = x0, y = 0, z = z0; for (const q of WAVES) { const ph = q.k * (q.dx * x0 + q.dz * z0) - q.om * t + q.ph; const cs = Math.cos(ph), sn = Math.sin(ph); x -= Qs * q.A * q.dx * sn; z -= Qs * q.A * q.dz * sn; y += q.A * cs; } P.push([x, z, y]); }
    for (let j = NZ - 1; j >= 0; j--) for (let i = 0; i < NX; i++) { const a = P[j * (NX + 1) + i], b = P[j * (NX + 1) + i + 1], cc = P[(j + 1) * (NX + 1) + i + 1], dd = P[(j + 1) * (NX + 1) + i];
      const hgt = (a[2] + b[2] + cc[2] + dd[2]) / 4, slope = (b[2] - a[2]) - (dd[2] - a[2]) * 0.6; const l = Math.max(0.15, Math.min(1, 0.55 + slope * 0.9 + hgt * 0.25)); ctx.fillStyle = "rgb(" + Math.round(20 + 60 * l) + "," + Math.round(70 + 110 * l) + "," + Math.round(110 + 120 * l) + ")";
      const p1 = proj(a[0], a[1], a[2]), p2 = proj(b[0], b[1], b[2]), p3 = proj(cc[0], cc[1], cc[2]), p4 = proj(dd[0], dd[1], dd[2]); ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.lineTo(p3[0], p3[1]); ctx.lineTo(p4[0], p4[1]); ctx.closePath(); ctx.fill(); }
    text(ctx, "4 waves summed; longer waves run faster", 10, h - 8, c.mut, 11); },
    extra(bar, refresh) { slider(bar, "steepness", 0, 1.4, 0.05, steep, (v) => { steep = v; refresh(); }); } };
  return run(el, d, animated);
};
