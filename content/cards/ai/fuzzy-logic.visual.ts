import { define, backdrop, tag, vignette, pal, pixels, ramp, type RGB } from "../../../packages/visuals/src/kit.ts";
// Fuzzy inference as in Yuka's FuzzyModule with the shotgun and assault rifle rule sets from its soldier example.
// Every pixel runs the full pipeline: fuzzify distance (0..20 m, x axis) and ammo (y axis), nine AND (min) rules
// into the output sets (max), then average-of-maxima defuzzification. Left: shotgun desirability. Middle: assault
// rifle desirability. Right: which weapon the soldier picks (the higher desirability), with smooth gradients
// and no hard thresholds inside each map.
type S = [string, number, number, number];
const dom = ([k, a, b, c]: S, v: number) => { if (v >= a && v <= b) return k === "L" ? 1 : (v - a) / (b - a); if (v > b && v <= c) return k === "R" ? 1 : (c - v) / (c - b); return 0; };
const rep = ([k, a, b, c]: S) => (k === "L" ? (a + b) / 2 : k === "T" ? b : (b + c) / 2);
const DIST: S[] = [["L", 0, 5, 10], ["T", 5, 10, 15], ["R", 10, 15, 20]], OUT: S[] = [["L", 0, 25, 50], ["T", 25, 50, 75], ["R", 50, 75, 100]];
const SHOT = { ammo: [["L", 0, 2, 4], ["T", 2, 7, 10], ["R", 7, 10, 12]] as S[], rules: [[1, 2, 2], [1, 2, 2], [0, 0, 0]], max: 12 };
const RIFLE = { ammo: [["L", 0, 2, 8], ["T", 2, 10, 20], ["R", 10, 20, 30]] as S[], rules: [[0, 1, 1], [1, 1, 2], [1, 2, 2]], max: 30 };
const infer = (m: typeof SHOT, d: number, a: number) => { if (a === 0) return 0; const out = [0, 0, 0]; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const v = Math.min(dom(DIST[i], d), dom(m.ammo[j], a)); const o = m.rules[i][j]; if (v > out[o]) out[o] = v; } let t = 0, b = 0; OUT.forEach((s, i) => { t += rep(s) * out[i]; b += out[i]; }); return b ? t / b : 0; };
export default define<null>({ domain: "ai", seed: 63, params: { rulesPerWeapon: 9, defuzzify: "average of maxima" }, illustrative: false, animated: false,
  alt: "Three heat maps with distance to the target from 0 to 20 metres across and ammo upwards. The shotgun map is bright (highly desirable) at short and medium range with any ammo and dark beyond about 12 metres. The assault rifle map is brightest at medium and long range with plenty of ammo. The third map shows the chosen weapon: orange for the shotgun close in, blue for the rifle further out, with the border shifting as ammo changes.",
  setup: () => null,
  draw(g) { backdrop(g, "ai", false); const p = pal("ai"); const heat = ramp([[0, "#0b1320"], [0.35, "#28406a"], [0.6, "#3f8fb0"], [0.8, "#e9b55a"], [1, "#fff1c9"]]);
    const W0 = 192, H0 = 240, Y0 = 52; const ammoFrac = (v: number) => 1 - v;
    pixels(g, 16, Y0, W0, H0, (u, v, o) => { const c = heat(infer(SHOT, u * 20, Math.round(ammoFrac(v) * 12)) / 100); o[0] = c[0]; o[1] = c[1]; o[2] = c[2]; }, 0.7);
    pixels(g, 224, Y0, W0, H0, (u, v, o) => { const c = heat(infer(RIFLE, u * 20, Math.round(ammoFrac(v) * 30)) / 100); o[0] = c[0]; o[1] = c[1]; o[2] = c[2]; }, 0.7);
    pixels(g, 432, Y0, W0, H0, (u, v, o) => { const a = ammoFrac(v); const s = infer(SHOT, u * 20, Math.round(a * 12)), r = infer(RIFLE, u * 20, Math.round(a * 30)); const k = s > r ? [0.95, 0.6, 0.25] : [0.3, 0.6, 0.95]; const m = Math.max(s, r) / 100; o[0] = k[0] * (0.35 + 0.65 * m); o[1] = k[1] * (0.35 + 0.65 * m); o[2] = k[2] * (0.35 + 0.65 * m); }, 0.7);
    tag(g, "shotgun (ammo 0..12 upwards)", 112, Y0 + H0 + 14, { align: "center", size: 10, maxW: 190 }); tag(g, "assault rifle (ammo 0..30)", 320, Y0 + H0 + 14, { align: "center", size: 10, maxW: 190 }); tag(g, "pick: orange shotgun, blue rifle", 528, Y0 + H0 + 14, { align: "center", size: 10, maxW: 190 });
    tag(g, "distance 0 to 20 m across, same ammo fraction upwards in all three maps", 320, 330, { align: "center", size: 10, maxW: 500, color: p.glow });
    vignette(g, 0.15); tag(g, "Fuzzy weapon desirability from nine min-max rules per weapon", 16, 22, { maxW: 600, color: p.glow }); } });
