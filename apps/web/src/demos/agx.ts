import { run, C, text, btn, type Demo } from "./kit.ts";
// AgX tone mapping as three.js writes it (src/renderers/shaders/ShaderChunk/tonemapping_pars_fragment.glsl.js, MIT): exposure, sRGB to Rec. 2020,
// inset matrix, log2 between -12.47393 and 4.026069, polynomial contrast curve, outset matrix, power 2.2, back to sRGB, clamp.
// A strip of HDR colour ramps (saturated hues getting brighter left to right) is shown with AgX and with a per-channel Reinhard curve; exposure sweeps.
type T = [number, number, number];
const M = (m: number[][], v: T): T => [m[0][0] * v[0] + m[1][0] * v[1] + m[2][0] * v[2], m[0][1] * v[0] + m[1][1] * v[1] + m[2][1] * v[2], m[0][2] * v[0] + m[1][2] * v[1] + m[2][2] * v[2]];
const S2R = [[0.6274, 0.0691, 0.0164], [0.3293, 0.9195, 0.088], [0.0433, 0.0113, 0.8956]], R2S = [[1.6605, -0.1246, -0.0182], [-0.5876, 1.1329, -0.1006], [-0.0728, -0.0083, 1.1187]];
const IN = [[0.856627153315983, 0.137318972929847, 0.11189821299995], [0.0951212405381588, 0.761241990602591, 0.0767994186031903], [0.0482516061458583, 0.101439036467562, 0.811302368396859]];
const OUT = [[1.1271005818144368, -0.1413297634984383, -0.14132976349843826], [-0.11060664309660323, 1.157823702216272, -0.11060664309660294], [-0.016493938717834573, -0.016493938717834257, 1.2519364065950405]];
const curve = (x: number) => { const x2 = x * x, x4 = x2 * x2; return 15.5 * x4 * x2 - 40.14 * x4 * x + 31.96 * x4 - 6.868 * x2 * x + 0.4298 * x2 + 0.1191 * x - 0.00232; };
export function agx(c: T): T { let v = M(IN, M(S2R, c)); v = v.map((x) => Math.min(1, Math.max(0, (Math.log2(Math.max(x, 1e-10)) + 12.47393) / (4.026069 + 12.47393)))) as T; v = M(OUT, v.map(curve) as T); v = v.map((x) => Math.pow(Math.max(0, x), 2.2)) as T; return M(R2S, v).map((x) => Math.min(1, Math.max(0, x))) as T; }
const srgb = (x: number) => (x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055);
export default (el: HTMLElement, animated: boolean) => {
  const N = 300; let other = true; const hues: T[] = [[1, 0.05, 0.02], [1, 0.45, 0.02], [0.1, 1, 0.1], [0.05, 0.3, 1], [0.7, 0.1, 1], [1, 1, 1]];
  const d: Demo = { frames: N, fps: 30, aspect: 0.62, caption: "Rows of saturated colours that get brighter from left to right, from a quarter to about 64 times their base value, while the exposure sweeps up and down. The top half of each row uses three.js's AgX steps; the bottom half uses a simple per-channel curve (Reinhard) for comparison. With AgX the brightest reds, greens and blues roll off towards white; with the per-channel curve they stay flat and saturated. The button hides the comparison.",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const ev = Math.sin((k / N) * Math.PI * 2) * 2; const exp = Math.pow(2, ev);
      const x0 = 8, y0 = 42, cols = 48, cw = (w - 16) / cols, rh = (h - y0 - 8) / hues.length;
      hues.forEach((hc, r) => { for (let i = 0; i < cols; i++) { const lum = Math.pow(2, -2 + (i / (cols - 1)) * 8) * exp; const col: T = [hc[0] * lum, hc[1] * lum, hc[2] * lum];
        const a = agx(col), b = col.map((x) => x / (1 + x)); const half = other ? rh / 2 - 1 : rh - 2;
        ctx.fillStyle = "rgb(" + a.map((x) => Math.round(srgb(x) * 255)).join(",") + ")"; ctx.fillRect(x0 + i * cw, y0 + r * rh, cw + 0.5, half);
        if (other) { ctx.fillStyle = "rgb(" + b.map((x) => Math.round(srgb(x) * 255)).join(",") + ")"; ctx.fillRect(x0 + i * cw, y0 + r * rh + half, cw + 0.5, half); } } });
      text(ctx, "exposure " + (ev >= 0 ? "+" : "") + ev.toFixed(1) + " stops", 8, 16, c.ink, 11); text(ctx, other ? "each row: AgX on top, per-channel curve below" : "AgX only", 8, 32, c.mut, 11); },
    extra(bar, refresh) { const b = btn(bar, "Compare: on", () => { other = !other; b.textContent = "Compare: " + (other ? "on" : "off"); refresh(); }); } };
  return run(el, d, animated);
};
