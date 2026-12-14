import { define, backdrop, tag, vignette, pal, pixels, camera, camRay, v3, type RGB, type V3 } from "../../../packages/visuals/src/kit.ts";
// Exponential height fog as in Filament's surface_fog.fs: rolling terrain is ray-marched per pixel, then fogged with
// the closed-form optical path for density d x exp(-f x (h - h0)) along the camera-to-surface vector, Beer-Lambert
// transmittance and premultiplied fog colour. Left: constant-density fog (falloff 0) with the same floor density.
// Right: height fog, where valleys fill with haze and ridges and the far hills stay visible.
const hgt = (x: number, z: number) => 3.2 * Math.sin(x * 0.11) * Math.cos(z * 0.09) + 1.6 * Math.sin(x * 0.27 + z * 0.21) + 0.012 * z * z * 0.1 + 2.2 * Math.max(0, Math.sin(z * 0.05 - 1)) * 3;
export function opacity(dens: number, f: number, camH: number, vy: number, dist: number) { const e = -f * camH, dz = dens * Math.exp(e), fh = f * vy; const per = Math.abs(fh) > 0.00125 ? (dz - dens * Math.exp(e - fh)) / fh : dz; return 1 - Math.exp(-per * dist); }
const EYE: V3 = [0, 7, -6], H0 = 0;
export default define<null>({ domain: "rendering", seed: 52, params: { density: 0.06, falloff: 0.35, cameraHeight: 7 }, illustrative: true, animated: false,
  alt: "Two renders of the same rolling green terrain under a pale sky, seen from a camera 7 metres above the fog floor. On the left, fog of constant density washes everything out evenly with distance, so the far hills vanish. On the right, exponential height fog fills the low valleys with white haze while the ridge tops and the distant high hills stay clear and dark green.",
  setup: () => null,
  draw(g) { backdrop(g, "rendering", false); const p = pal("rendering"); const cam = camera(EYE, [0, 3, 30], 55, 160, 180, 300);
    const shade = (f: number) => (u: number, v: number, o: RGB) => { const sx = 10 + u * 300, sy = 30 + v * 300; const d = camRay(cam, sx, sy); let t = 0.5, hit = false;
      for (let i = 0; i < 160 && t < 140; i++) { const q = v3.add(EYE, v3.mul(d, t)); const hh = hgt(q[0], q[2]); if (q[1] < hh) { hit = true; break; } t += Math.max(0.15, (q[1] - hh) * 0.4); }
      const sky: RGB = [0.55, 0.66, 0.82], fogc: RGB = [0.82, 0.86, 0.9]; let col: RGB = sky; const view = v3.mul(d, hit ? t : 400);
      if (hit) { const q = v3.add(EYE, view), e = 0.2, n = v3.norm([hgt(q[0] - e, q[2]) - hgt(q[0] + e, q[2]), 2 * e, hgt(q[0], q[2] - e) - hgt(q[0], q[2] + e)]); const l = Math.max(0, v3.dot(n, v3.norm([0.5, 0.8, 0.3]))); col = [0.12 + 0.2 * l, 0.25 + 0.35 * l, 0.1 + 0.12 * l]; }
      const op = hit ? (f === 0 ? 1 - Math.exp(-0.06 * Math.hypot(...view)) : opacity(0.06, f, EYE[1] - H0, view[1], Math.hypot(...view))) : 0;
      for (let k = 0; k < 3; k++) o[k] = col[k] * (1 - op) + fogc[k] * op; };
    pixels(g, 10, 30, 300, 300, shade(0), 0.8); pixels(g, 330, 30, 300, 300, shade(0.35), 0.8);
    tag(g, "constant density 0.06 per metre", 160, 342, { align: "center", size: 10, maxW: 290 }); tag(g, "height fog: 0.06 at the floor, falloff 0.35 per metre", 480, 342, { align: "center", size: 10, maxW: 300 });
    vignette(g, 0.15); tag(g, "Exponential height fog: valleys fill, ridges stay clear", 16, 16, { maxW: 600, color: p.glow }); } });
