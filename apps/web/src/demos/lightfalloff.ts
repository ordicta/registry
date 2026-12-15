import { run, C, text, btn, slider, type Demo } from "./kit.ts";
// Windowed inverse-square falloff as three.js (src/renderers/shaders/ShaderChunk/lights_pars_begin.glsl.js) and Godot
// (scene_forward_lights_inc.glsl) compute it, both MIT: 1 / max(d^decay, 0.01), times (clamp(1 - (d / r)^4, 0, 1))^2 when the
// range r is set. A point light hangs 1 unit above a floor and drifts across it; the floor is lit per cell with a simple
// Lambert term and a fixed exposure. The graph below plots the same falloff against distance. "Hard cut" multiplies plain
// inverse square by 1 inside the range and 0 outside, to show the ring a plain cutoff leaves.
export function atten(d: number, r: number, decay: number, mode: number) { let f = 1 / Math.max(Math.pow(d, decay), 0.01); if (r > 0) { if (mode === 0) { const t = Math.min(1, Math.max(0, 1 - Math.pow(d / r, 4))); f *= t * t; } else if (mode === 1) f *= d < r ? 1 : 0; } return f; }
const MODES = ["window", "hard cut", "no range"];
export default (el: HTMLElement, animated: boolean) => {
  let mode = 0, range = 6, decay = 2; const N = 300, GW = 96, GH = 40; const off = document.createElement("canvas"); off.width = GW; off.height = GH; const og = off.getContext("2d")!; const img = og.createImageData(GW, GH);
  const d: Demo = { frames: N, fps: 30, aspect: 0.75, caption: "A point light (orange dot) drifts over a floor 16 units wide and 7 deep, hanging 1 unit above it. Its brightness falls with distance by the inverse-square law, multiplied by a window that reaches exactly zero at the light's range (dashed circle), as three.js and Godot do it. The graph plots the same curve. Switch to hard cut to see the bright ring a plain cutoff leaves at the range, or to no range to see light reaching the whole floor. Lower the decay to flatten the curve.",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const lx = 8 + Math.sin((k / N) * Math.PI * 2) * 5, lz = 3.5 + Math.sin((k / N) * Math.PI * 4) * 1.2, ly = 1, exposure = 1.6;
      const D = img.data; for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const x = ((i + 0.5) / GW) * 16, z = ((j + 0.5) / GH) * 7; const dx = lx - x, dz = lz - z, dist = Math.hypot(dx, ly, dz); const lam = ly / dist; const v = atten(dist, mode === 2 ? 0 : range, decay, mode) * lam * exposure;
        const tile = ((Math.floor(x) + Math.floor(z)) & 1) ? 0.85 : 1; const tm = (s: number) => Math.round(255 * Math.pow(s / (1 + s), 1 / 2.2)); const o = (j * GW + i) * 4; D[o] = tm(v * 0.95 * tile + 0.012); D[o + 1] = tm(v * 0.78 * tile + 0.014); D[o + 2] = tm(v * 0.55 * tile + 0.02); D[o + 3] = 255; }
      og.putImageData(img, 0, 0); const top = 20, fw = w - 16, fh = Math.min(fw * (7 / 16), h * 0.5); ctx.imageSmoothingEnabled = true; ctx.drawImage(off, 8, top, fw, fh);
      const sx = fw / 16, sz = fh / 7; ctx.fillStyle = c.a2; ctx.beginPath(); ctx.arc(8 + lx * sx, top + lz * sz, 4, 0, Math.PI * 2); ctx.fill();
      if (mode !== 2) { const rr = Math.sqrt(Math.max(0, range * range - ly * ly)); ctx.save(); ctx.beginPath(); ctx.rect(8, top, fw, fh); ctx.clip(); ctx.strokeStyle = c.a1; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.ellipse(8 + lx * sx, top + lz * sz, rr * sx, rr * sz, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); ctx.restore(); }
      // graph
      const gx = 30, gy = top + fh + 14, gw = w - 44, gh = h - gy - 22, dm = 10; ctx.strokeStyle = c.line; ctx.lineWidth = 1; ctx.strokeRect(gx, gy, gw, gh);
      const plot = (fn: (x: number) => number, col: string, lw: number, dash: number[]) => { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.setLineDash(dash); ctx.beginPath(); for (let i = 0; i <= 160; i++) { const x = 0.3 + (i / 160) * (dm - 0.3), v = Math.min(1, fn(x)); const X = gx + (x / dm) * gw, Y = gy + gh - v * gh; if (i) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); } ctx.stroke(); ctx.setLineDash([]); };
      plot((x) => atten(x, 0, decay, 2), c.mut, 1, [4, 3]); plot((x) => atten(x, mode === 2 ? 0 : range, decay, mode), c.a1, 2, []);
      if (mode !== 2) { const X = gx + (range / dm) * gw; ctx.strokeStyle = c.a2; ctx.setLineDash([2, 3]); ctx.beginPath(); ctx.moveTo(X, gy); ctx.lineTo(X, gy + gh); ctx.stroke(); ctx.setLineDash([]); }
      for (const t of [0, 2, 4, 6, 8, 10]) text(ctx, String(t), gx + (t / dm) * gw, gy + gh + 12, c.mut, 9, "center");
      text(ctx, "strength vs distance; dashed: plain 1/d^" + decay, gx, gy - 3, c.mut, 10);
      text(ctx, MODES[mode] + ", range " + range + ", decay " + decay, 8, 14, c.ink, 11); },
    extra(bar, refresh) { const b = btn(bar, "Mode: window", () => { mode = (mode + 1) % 3; b.textContent = "Mode: " + MODES[mode]; refresh(); }); slider(bar, "Range", 2, 10, 0.5, range, (v) => { range = v; refresh(); }); slider(bar, "Decay", 0, 3, 0.5, decay, (v) => { decay = v; refresh(); }); } };
  return run(el, d, animated);
};
