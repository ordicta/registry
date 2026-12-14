import { define, backdrop, tag, pal, dot, glowLine, rrect, pixels, noise2, fbm, clamp, mix, rng, ease, smooth, camera, project, camRay, hitSphere, v3 } from "../../../packages/visuals/src/kit.ts";
import type { V3 } from "../../../packages/visuals/src/kit.ts";
// Grass blade field, run for real: 2400 blades stored in a 24 m square. Each frame every blade is wrapped around the
// moving camera with a modulo of the area size, so the field never runs out; height comes from noise and fades near the
// area edge; wind is two noise layers scrolled along the wind direction, and the bend grows with height along the blade.
const A = 24, NB = 2400;
export default define<{ pos: [number, number, number][] }>({ domain: "vegetation", seed: 6, params: { blades: NB, areaMetres: A, windLayers: 2 }, illustrative: false, animated: true, seconds: 12, stillAt: 0.3,
  alt: "A low view over a field of thin green grass blades under a dusk sky, moving forward continuously. Gusts roll across the field as bands of blades lean over together, and blades thin out softly toward the far edge instead of ending in a hard line.",
  setup(rand) { return { pos: Array.from({ length: NB }, () => [rand() * A, rand() * A, rand()] as [number, number, number]) }; },
  draw(g, S) { const { ctx } = g; const sky = ctx.createLinearGradient(0, 0, 0, 200); sky.addColorStop(0, "#1b2440"); sky.addColorStop(1, "#c98a5e"); ctx.fillStyle = sky; ctx.fillRect(0, 0, 640, 360); const gr = ctx.createLinearGradient(0, 170, 0, 360); gr.addColorStop(0, "#2b3a22"); gr.addColorStop(1, "#16241a"); ctx.fillStyle = gr; ctx.fillRect(0, 168, 640, 192);
    const T = g.t * 12; const cz = T * 1.6; const cam = camera([0, 1.1, cz - 6], [0, 0.5, cz + 4], 55); const n1 = noise2(11), n2 = noise2(12), hn = noise2(13); const wd: [number, number] = [0.8, 0.6];
    const cx = 0, cyz = cz + 4; const ox = cx - A / 2, oz = cyz - A / 2; const list: { z: number; pts: [number, number][]; w: number; c: string }[] = [];
    for (const [px, pz, sd] of S.pos) { const x = ox + ((((px - ox) % A) + A) % A), z = oz + ((((pz - oz) % A) + A) % A); const edge = clamp((A / 2 - Math.max(Math.abs(x - cx), Math.abs(z - cyz))) / 3); if (edge <= 0) continue;
      const h = (0.35 + 0.35 * (hn(x * 0.3, z * 0.3) * 0.5 + 0.5) + 0.15 * sd) * edge; const w = n1(x * 0.12 - T * 0.5 * wd[0], z * 0.12 - T * 0.5 * wd[1]) * 0.7 + n2(x * 0.5 - T * 1.3 * wd[0], z * 0.5 - T * 1.3 * wd[1]) * 0.3; const bend = (0.25 + 0.55 * (w * 0.5 + 0.5)) * h;
      const pts: [number, number][] = []; let zz = 0; for (let k = 0; k <= 3; k++) { const f = k / 3; const P = project(cam, [x + wd[0] * bend * f * f, h * f * (1 - 0.25 * f * f * (w * 0.5 + 0.5)), z + wd[1] * bend * f * f]); if (P[2] <= 0.2) { pts.length = 0; break; } pts.push([P[0], P[1]]); zz = P[2]; }
      if (pts.length < 4) continue; const lum = 0.45 + 0.35 * (w * 0.5 + 0.5) + 0.2 * sd; list.push({ z: zz, pts, w: clamp(10 / zz, 0.5, 4), c: "rgb(" + Math.round(70 * lum) + "," + Math.round(150 * lum) + "," + Math.round(60 * lum) + ")" }); }
    list.sort((a, b) => b.z - a.z); ctx.lineCap = "round"; for (const b of list) { for (let k = 0; k < 3; k++) { ctx.strokeStyle = b.c; ctx.lineWidth = b.w * (1 - k * 0.3); ctx.beginPath(); ctx.moveTo(b.pts[k][0], b.pts[k][1]); ctx.lineTo(b.pts[k + 1][0], b.pts[k + 1][1]); ctx.stroke(); } }
    tag(g, NB + " blades wrapped around the camera", 18, 22, { maxW: 300 }); tag(g, "two scrolling wind layers", 622, 22, { align: "right", size: 10, maxW: 200 }); } });
