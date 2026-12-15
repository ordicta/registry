import { define, backdrop, tag, vignette, pal, pixels, aces, srgb, type RGB } from "../../../packages/visuals/src/kit.ts";
// Analytic daylight sky following three.js examples/jsm/objects/Sky.js (MIT), ported to TypeScript: Rayleigh and Mie
// coefficients from the sun height, the rational Kasten-Young air-mass fit per pixel, extinction, and in-scattering
// with the Rayleigh and Henyey-Greenstein phase functions, plus the sun disc. Three panoramas (azimuth across, horizon to
// zenith up) at sun elevations of 1, 8 and 50 degrees, with the three.js example's Earth preset (rayleigh 3, Mie 0.025, g 0.7) and an ACES-style curve for display.
const TR = [5.804542996261093e-6, 1.3562911419845635e-5, 3.0265902468824876e-5], MC = [0.451084, 0.681483, 1.0];
const cutoff = 1.6110731556870734;
const sunE = (c: number) => 1000 * Math.max(0, 1 - Math.exp(-((cutoff - Math.acos(Math.max(-1, Math.min(1, c)))) / 1.5)));
function sky(dir: number[], sun: number[], turb = 2, mieK = 0.025, g = 0.7, ray = 3): number[] {
  const sunfade = 1 - Math.min(1, Math.max(0, 1 - Math.exp(sun[1]))); const rk = Math.max(0, ray - (1 - sunfade));
  const bR = TR.map((b) => b * rk); const mie = 0.434 * (0.2 * turb * 10e-18) * 4.0790479543861094e14 * mieK; const bM = MC.map((m) => mie * m);
  const sc = Math.max(0, sun[1]); const E = sunE(sun[1]) * Math.exp(-0.016 / Math.sqrt(sc * sc + 0.004));
  const cz = Math.max(0, dir[1]); const inv = 1 / (cz + 0.02739 / (1 + cz * (18.6 + 26 * cz)));
  const ct = dir[0] * sun[0] + dir[1] * sun[1] + dir[2] * sun[2]; const hm = Math.min(1, Math.max(0, (dir[1] + 0.15) / 0.15));
  const cr = ct * hm * 0.5 + 0.5; const rP = 0.05968310365946075 * (1 + cr * cr); const mP = (0.07957747154594767 * (1 - g * g)) / Math.pow(Math.max(1e-4, 1 - 2 * g * ct + g * g), 1.5);
  const disc = ct > Math.cos(0.009308389071322325 * 1.6) ? 1 : 0;
  return [0, 1, 2].map((i) => { const fex = Math.exp(-(bR[i] * 8.4e3 + bM[i] * 1.25e3) * inv); const lin = Math.max(0, E * ((bR[i] * rP + bM[i] * mP) / (bR[i] + bM[i])) * (1 - fex)); const L = lin * Math.sqrt(lin);
    return L * 0.04 + 0.004 * fex + (i === 1 ? 0.0003 : i === 2 ? 0.00075 : 0) + disc * 40 * fex * (E / 600); });
}
const ELS = [1, 8, 50]; const EXPO = 0.08;
export default define<{ els: number[] }>({ domain: "atmosphere", seed: 1, params: { sunElevations: "1,8,50", turbidity: 2, rayleigh: 3, mieCoefficient: 0.025, mieG: 0.7, exposure: EXPO }, illustrative: false, animated: false,
  alt: "Three wide sky panoramas stacked from top to bottom, each running from the horizon at its bottom edge towards the zenith at its top, computed with the analytic scattering model. Top, sun 1 degree above the horizon: a mostly dark sky with a warm orange-white glow low on the horizon around the sun. Middle, sun at 8 degrees: deep blue overhead fading to a bright white-yellow glow around the sun near the horizon. Bottom, sun at 50 degrees: a bright blue sky that is paler near the horizon, with a whitish glow around the sun high in the strip.",
  setup: () => ({ els: ELS }),
  draw(g, s) { backdrop(g, "atmosphere", false); const p = pal("atmosphere");
    s.els.forEach((deg, k) => { const y0 = 40 + k * 104, hh = 92; const el = (deg * Math.PI) / 180; const sun = [0, Math.sin(el), -Math.cos(el)];
      pixels(g, 20, y0, 600, hh, (u, v, out: RGB) => { const az = (u - 0.5) * Math.PI * 1.3, e = (1 - v) * (Math.PI / 2) * 0.9; const d = [Math.sin(az) * Math.cos(e), Math.sin(e), -Math.cos(az) * Math.cos(e)]; const L = sky(d, sun);
        for (let i = 0; i < 3; i++) out[i] = srgb(aces(L[i] * EXPO)); }, 0.5);
      tag(g, "sun " + deg + " deg above the horizon", 28, y0 + 14, { size: 10, color: p.glow }); });
    vignette(g, 0.15); tag(g, "Analytic daylight sky: same formulas, three sun heights (horizon at the bottom of each strip)", 16, 16, { maxW: 600, color: p.glow }); } });
