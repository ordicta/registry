import { run, C, text, slider, type Demo } from "./kit.ts";
// Octahedral encoding: a direction sweeps over the sphere; its encoded point moves on the square. Bits per channel set the quantisation error shown.
export default (el: HTMLElement, animated: boolean) => {
  let bitsPer = 8; const sgn = (v: number) => (v >= 0 ? 1 : -1);
  const encode = (x: number, y: number, z: number): [number, number] => { const l = Math.abs(x) + Math.abs(y) + Math.abs(z); let u = x / l, v = y / l; if (z < 0) { const nu = (1 - Math.abs(v)) * sgn(u), nv = (1 - Math.abs(u)) * sgn(v); u = nu; v = nv; } return [u, v]; };
  const decode = (u: number, v: number): [number, number, number] => { let z = 1 - Math.abs(u) - Math.abs(v); const t = Math.max(-z, 0); u += u >= 0 ? -t : t; v += v >= 0 ? -t : t; const l = Math.hypot(u, v, z); return [u / l, v / l, z / l]; };
  const trail: [number, number][] = [];
  const d: Demo = { frames: 360, fps: 30, aspect: 0.62, caption: "A direction and its octahedral encoding", render(ctx, w, h, k) {
    const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const S = Math.min(w / 2 - 20, h - 50), cy = 8 + S / 2, lx = w / 4, rx = w / 2 + 10;
    const th = (k / 360) * Math.PI * 2, ph = Math.sin(th * 1.5) * 1.4; const dir: [number, number, number] = [Math.cos(ph) * Math.cos(th * 2), Math.sin(ph), Math.cos(ph) * Math.sin(th * 2)];
    ctx.strokeStyle = c.line; ctx.beginPath(); ctx.arc(lx, cy, S / 2, 0, 7); ctx.stroke(); const [dx, dy, dz] = dir; ctx.strokeStyle = dz >= 0 ? c.a1 : c.a2; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(lx, cy); ctx.lineTo(lx + dx * S / 2, cy - dy * S / 2); ctx.stroke(); ctx.lineWidth = 1;
    ctx.strokeStyle = c.line; ctx.strokeRect(rx, cy - S / 2, S, S); ctx.beginPath(); ctx.moveTo(rx + S / 2, cy - S / 2); ctx.lineTo(rx + S, cy); ctx.lineTo(rx + S / 2, cy + S / 2); ctx.lineTo(rx, cy); ctx.closePath(); ctx.stroke();
    const [u, v] = encode(dx, dy, dz); const q = (1 << bitsPer) - 1; const qu = Math.round((u * 0.5 + 0.5) * q) / q * 2 - 1, qv = Math.round((v * 0.5 + 0.5) * q) / q * 2 - 1; const back = decode(qu, qv);
    const err = (Math.acos(Math.min(1, back[0] * dx + back[1] * dy + back[2] * dz)) * 180) / Math.PI; trail.push([u, v]); if (trail.length > 90) trail.shift();
    ctx.fillStyle = c.a3; trail.forEach(([a, b], i) => { ctx.globalAlpha = i / trail.length; ctx.fillRect(rx + (a * 0.5 + 0.5) * S - 1, cy + S / 2 - (b * 0.5 + 0.5) * S - 1, 2, 2); }); ctx.globalAlpha = 1;
    ctx.fillStyle = dz >= 0 ? c.a1 : c.a2; ctx.beginPath(); ctx.arc(rx + (u * 0.5 + 0.5) * S, cy + S / 2 - (v * 0.5 + 0.5) * S, 5, 0, 7); ctx.fill();
    text(ctx, "z " + (dz >= 0 ? "≥ 0: inside the diamond" : "< 0: folded to a corner") + ", error " + err.toFixed(3) + "° at " + bitsPer + " bits", 10, h - 24, c.ink, 12); text(ctx, "left: direction (side view)  right: encoded square", 10, h - 8, c.mut, 11); },
    extra(bar, refresh) { slider(bar, "bits per channel", 4, 16, 1, bitsPer, (v) => { bitsPer = v; refresh(); }); } };
  return run(el, d, animated);
};
