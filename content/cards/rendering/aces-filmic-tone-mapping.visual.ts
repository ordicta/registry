import { define, backdrop, tag, pal, pixels, srgb, clamp } from "../../../packages/visuals/src/kit.ts";
// Tone mapping: an HDR test scene (a sun-like glow and coloured lights over a dark gradient, peak value about 60) shown with a hard clamp on the left and the Narkowicz ACES fit on the right, exposure sweeping over the loop.
const nk = (x: number) => clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14));
export default define({ domain: "rendering", seed: 3, params: { curve: "Narkowicz ACES fit", peak: 60, exposureStops: "-2..+2" }, illustrative: false, animated: true, seconds: 8, stillAt: 0.25,
  alt: "Two copies of the same bright test scene side by side: a dark blue gradient with a glowing sun and two coloured lights. On the left a hard clamp turns the sun and the lights into flat white and saturated blobs with hard edges. On the right the ACES curve keeps a soft falloff around the sun and keeps colour in the lights. The exposure slowly rises and falls.",
  setup() { return {}; },
  draw(g) { backdrop(g, "rendering"); const exp = Math.pow(2, 2 * Math.sin(g.t * 6.283));
    const scene = (u: number, v: number): [number, number, number] => { const sky = 0.02 + 0.2 * (1 - v); const s = 60 / (1 + 400 * ((u - 0.5) ** 2 + (v - 0.35) ** 2)); const r = 8 / (1 + 900 * ((u - 0.2) ** 2 + (v - 0.75) ** 2)), b = 8 / (1 + 900 * ((u - 0.8) ** 2 + (v - 0.75) ** 2)); return [sky * 0.4 + s + r, sky * 0.6 + s * 0.85 + r * 0.25 + b * 0.4, sky + s * 0.6 + b]; };
    for (const [x0, f] of [[30, (x: number) => clamp(x)], [330, nk]] as [number, (x: number) => number][]) pixels(g, x0, 40, 280, 280, (u, v, o) => { const c = scene(u, v); o[0] = srgb(f(c[0] * exp)); o[1] = srgb(f(c[1] * exp)); o[2] = srgb(f(c[2] * exp)); });
    tag(g, "hard clamp", 170, 338, { align: "center" }); tag(g, "ACES fit", 470, 338, { align: "center" }); tag(g, "tone mapping, exposure x" + exp.toFixed(2), 10, 20); void pal; } });
