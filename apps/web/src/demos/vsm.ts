import { run, C, text, btn, slider, type Demo } from "./kit.ts";
// Variance shadow map in one dimension, as in three.js VSMShadowMap (MIT): a light straight above, a 1D shadow map of
// depths (floor 0.85, a fixed block at 0.55 and a block at 0.3 sliding over it), blurred as mean and standard deviation
// over a box of taps, and the floor shaded with the Chebyshev bound variance / (variance + d^2), optionally remapped
// from 0.3..0.95 to 0..1 against light bleeding. The reference is percentage-closer filtering over the same taps.
export function vsmVis(mean: number, sd: number, t: number, cut: boolean) { if (t <= mean) return 1; const v = Math.max(sd * sd, 1e-7), dd = t - mean; const p = v / (v + dd * dd); return cut ? Math.min(1, Math.max(0, (p - 0.3) / 0.65)) : p; }
export default (el: HTMLElement, animated: boolean) => {
  const F = 420, M = 120, FLOOR = 0.85; let cut = true, radius = 6;
  const depths = (k: number) => { const x = 0.5 + 0.32 * Math.sin((k / F) * Math.PI * 2); const D = new Float32Array(M);
    for (let i = 0; i < M; i++) { const u = (i + 0.5) / M; let z = FLOOR; if (Math.abs(u - 0.62) < 0.1) z = 0.55; if (Math.abs(u - x) < 0.08) z = Math.min(z, 0.3); D[i] = z; } return { D, x }; };
  const d: Demo = { frames: F, fps: 30, aspect: 0.78, caption: "A variance shadow map in one dimension: a light above, a block sliding over another block and a floor. The floor's shadow from the blurred mean and spread (orange) against percentage-closer filtering over the same width (blue). Where the two blocks overlap, the plain bound leaks light; the cut-off removes most of it", render(ctx, w, h, k) {
      const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const { D, x } = depths(k); const mean = new Float32Array(M), sd = new Float32Array(M), pcf = new Float32Array(M), vis = new Float32Array(M);
      for (let i = 0; i < M; i++) { let s = 0, s2 = 0, lit = 0, n = 0; for (let o = -radius; o <= radius; o++) { const j = Math.min(M - 1, Math.max(0, i + o)); s += D[j]; s2 += D[j] * D[j]; if (D[j] >= FLOOR - 0.002) lit++; n++; }
        mean[i] = s / n; sd[i] = Math.sqrt(Math.max(0, s2 / n - mean[i] * mean[i])); pcf[i] = lit / n; vis[i] = vsmVis(mean[i], sd[i], FLOOR, cut); }
      const top = 26, sh = h * 0.42, X = (i: number) => (i / M) * w, Yd = (z: number) => top + z * sh;
      for (let i = 0; i < 9; i++) { ctx.fillStyle = c.ink; ctx.beginPath(); ctx.arc(((i + 0.5) / 9) * w, top - 8, 2, 0, 6.283); ctx.fill(); }
      ctx.fillStyle = c.line; ctx.fillRect(X(M * 0.52), Yd(0.55), X(M * 0.2), Yd(FLOOR) - Yd(0.55)); ctx.fillStyle = c.a3; ctx.fillRect((x - 0.08) * w, Yd(0.3), 0.16 * w, 10);
      for (let i = 0; i < M; i++) { const v = vis[i]; ctx.fillStyle = "rgba(255,180,84," + (0.15 + 0.85 * v) + ")"; ctx.fillRect(X(i), Yd(FLOOR), w / M + 0.6, 8); }
      ctx.strokeStyle = c.mut; ctx.lineWidth = 1; ctx.beginPath(); for (let i = 0; i < M; i++) { const y = Yd(mean[i]); i ? ctx.lineTo(X(i + 0.5), y) : ctx.moveTo(X(i + 0.5), y); } ctx.stroke();
      text(ctx, "grey line: blurred mean depth   floor colour: VSM light", 8, 14, c.mut, 10);
      const gy = top + sh + 28, gh = h - gy - 30; ctx.strokeStyle = c.line; ctx.strokeRect(0.5, gy, w - 1, gh);
      const plot = (arr: Float32Array, col: string) => { ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i < M; i++) { const y = gy + gh - arr[i] * gh; i ? ctx.lineTo(X(i + 0.5), y) : ctx.moveTo(X(i + 0.5), y); } ctx.stroke(); };
      plot(pcf, c.a1); plot(vis, c.a2); let leak = 0; for (let i = 0; i < M; i++) if (pcf[i] === 0) leak = Math.max(leak, vis[i]);
      text(ctx, "light on floor: blue = PCF reference, orange = VSM" + (cut ? " with cut-off" : ", plain bound"), 6, gy - 6, c.ink, 10);
      text(ctx, "worst leak where PCF says fully dark: " + Math.round(leak * 100) + "%", 6, h - 10, leak > 0.05 ? c.a2 : c.mut, 10);
    }, extra(bar, refresh) { const b = btn(bar, "Cut-off off", () => { cut = !cut; b.textContent = cut ? "Cut-off off" : "Cut-off on"; refresh(); }); slider(bar, "blur radius", 1, 12, 1, radius, (v) => { radius = v; refresh(); }); } };
  return run(el, d, animated);
};
