import { define, backdrop, tag, pal, dot, glowLine, rrect, pixels, noise2, fbm, clamp, mix, rng, ease, smooth, camera, project, camRay, hitSphere, v3 } from "../../../packages/visuals/src/kit.ts";
import type { V3 } from "../../../packages/visuals/src/kit.ts";
// Toon shading and hull outlines, ray traced for real. Left: plain Lambert. Right: two toon spheres at different
// distances. Shading is a smoothstep (mid 0.5, softness 0.05) on the half-Lambert term with a tinted shadow colour.
// The outline is the inverted hull: a second sphere grown along its normals by a width scaled with view distance,
// visible only where its back faces show around the original. Both outlines come out the same width on screen.
const MID = 0.5, SOFT = 0.05, OUTPX = 3;
export default define<{}>({ domain: "rendering", seed: 3, params: { mid: MID, softness: SOFT, outlinePixels: OUTPX }, illustrative: false, animated: true, seconds: 10, stillAt: 0.15,
  alt: "Three spheres on a dark background. The left one has smooth gradient lighting. The two on the right, one near and one further away, have flat colour with a crisp boundary between a lit side and a purple-tinted shadow side, each ringed by a dark outline of the same on-screen thickness. As the light swings round, the hard shadow edge sweeps across the toon spheres.",
  setup() { return {}; },
  draw(g) { backdrop(g, "rendering", false); const cam = camera([0, 0, -6], [0, 0, 0], 40); const a = g.t * Math.PI * 2; const L = v3.norm([-Math.cos(a), 0.6, Math.sin(a) - 0.6] as V3);
    const S: { c: V3; r: number; toon: boolean }[] = [{ c: [2.1, 0, 0], r: 0.95, toon: false }, { c: [-0.35, 0, -0.5], r: 0.95, toon: true }, { c: [-3.6, 0.2, 5], r: 0.95, toon: true }];
    const base: V3 = [0.98, 0.62, 0.42], shade: V3 = [0.45, 0.32, 0.58]; const pxWorld = (d: number) => (OUTPX * 2 * d) / (cam.f * cam.scale);
    pixels(g, 0, 40, 640, 300, (u, v, out) => { const sx = u * 640, sy = 40 + v * 300; const d = camRay(cam, sx, sy); let best = 1e9, hit = -1, outline = false;
      S.forEach((s, i) => { const t = hitSphere(cam.eye, d, s.c, s.r); if (t > 0 && t < best) { best = t; hit = i; } });
      if (hit < 0) { for (const s of S) { if (!s.toon) continue; const dist = v3.len(v3.sub(s.c, cam.eye)); if (hitSphere(cam.eye, d, s.c, s.r + pxWorld(dist)) > 0) outline = true; } if (outline) { out[0] = 0.02; out[1] = 0.015; out[2] = 0.03; } else { const k = 0.16 + 0.06 * v; out[0] = k * 0.8; out[1] = k * 0.9; out[2] = k * 1.15; } return; }
      const s = S[hit]; const P = v3.add(cam.eye, v3.mul(d, best)); const n = v3.norm(v3.sub(P, s.c)); const ndl = v3.dot(n, L);
      if (!s.toon) { const k = Math.max(0, ndl) * 0.85 + 0.12; out[0] = base[0] * k; out[1] = base[1] * k; out[2] = base[2] * k; return; }
      const lit = smooth(MID - SOFT, MID + SOFT, 0.5 + 0.5 * ndl); for (let c = 0; c < 3; c++) out[c] = mix(base[c] * shade[c] * 1.4, base[c], lit);
      const rim = Math.pow(1 - Math.max(0, -v3.dot(n, d)), 6) * 0.25; out[0] += rim; out[1] += rim; out[2] += rim; }, 1);
    tag(g, "Lambert", 150, 330, { align: "center", size: 10 }); tag(g, "toon ramp + hull outline", 400, 330, { align: "center", size: 10, maxW: 220 }); tag(g, "further away: same outline width", 560, 260, { align: "center", size: 9, maxW: 170 });
    tag(g, "light swings round; shadow edge stays crisp", 18, 22, { maxW: 360 }); } });
