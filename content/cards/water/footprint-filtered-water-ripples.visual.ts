import { define, backdrop, vignette, tag, pal, css, INK, MUTED, noise2, fbm, pixels } from "../../../packages/visuals/src/kit.ts";
// Water height from four turned, drifting noise sheets; small sheets fade as the footprint grows with distance; stream on the right carried by flow in two phases.
const n = fbm(noise2(11), 3);
const sheets = [ { turn: 0.30, size: 41, carry: 0.50, amp: 0.060, fade: null }, { turn: -0.55, size: 23, carry: 0.35, amp: 0.022, fade: [0.7, 2.8] }, { turn: 1.02, size: 7.3, carry: -0.22, amp: 0.008, fade: [0.22, 0.9] }, { turn: 2.15, size: 9.7, carry: 0.60, amp: 0.0022, fade: [0.07, 0.3] } ];
const ss = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function lake(x: number, z: number, t: number, fp: number) { let h = 0; for (const s of sheets) { const c = Math.cos(s.turn), sn = Math.sin(s.turn); const ax = x + t * 6 * s.carry, az = z; const u = (c * ax - sn * az) / s.size, v = (sn * ax + c * az) / s.size; const w = s.fade ? 1 - ss(s.fade[0], s.fade[1], fp) : 1; h += s.amp * (n(u * 3 + 10, v * 3 + 5) - 0.5) * 2 * w * 8; } return h; }
function streamSheet(x: number, z: number) { return (n(x * 0.25 + 1, z * 0.25) - 0.5) * 0.07 + (n(x * 0.9 + 7, z * 0.9 + 3) - 0.5) * 0.03; }
function stream(x: number, z: number, t: number) { const flow = 1.6; const own = n(x / 37, z / 37) ; const turn = t * 3 / 2.6 + own * 2; const f1 = turn - Math.floor(turn), f2 = turn + 0.5 - Math.floor(turn + 0.5);
  const carried = streamSheet(x, z + flow * 2.6 * (f1 - 0.5)) * (1 - Math.abs(2 * f1 - 1)) + streamSheet(x + 1.9, z + 3.3 + flow * 2.6 * (f2 - 0.5)) * (1 - Math.abs(2 * f2 - 1));
  return 6 * (0.75 * carried + 0.5 * streamSheet(x * 1.31 + 7.7, z * 1.31 + 2.1)); }
export default define<null>({ domain: "water", seed: 11, params: { sheets: 4, flowTurn: 2.6 }, illustrative: true, animated: true, seconds: 10,
  alt: "A perspective view over water lit by its surface slope. On the left, a lake shows large swell and smaller ripples in the foreground, and the small ripples fade out toward the horizon where each pixel covers more water. On the right, a narrow stream runs downward with ripples that travel along the flow, blended from two layouts that fade into each other, plus standing ripples. Labels mark the near lake, the far lake and the stream.",
  setup: () => null,
  draw(g) { backdrop(g, "water", false); const { ctx } = g; const p = pal("water"); const t = g.t * 10;
    ctx.save(); ctx.beginPath(); ctx.rect(20, 50, 600, 270); ctx.clip(); ctx.translate(20, 50);
    pixels(g, 0, 0, 600, 270, (u, v, out) => {
      const depth = 1 / Math.max(0.02, v); const z = depth * 6; const x = (u - 0.5) * depth * 14;
      const fp = 0.02 * depth * 1.2 / Math.max(0.15, v + 0.2);
      const isStream = u > 0.66; const e = 0.08 * depth;
      const hf = isStream ? (xx: number, zz: number) => stream(xx, zz, t) : (xx: number, zz: number) => lake(xx, zz, t, fp);
      const h = hf(x, z), hx = hf(x + e, z), hz = hf(x, z + e);
      const sx = (hx - h) / e, sz = (hz - h) / e;
      const nl = Math.hypot(-sx, 1, -sz); const nx = -sx / nl, ny = 1 / nl, nz = -sz / nl;
      const lx = -0.4, ly = 0.75, lz = -0.5; const ll = Math.hypot(lx, ly, lz);
      const diff = Math.max(0, (nx * lx + ny * ly + nz * lz) / ll);
      const fres = 0.08 + 0.6 * Math.pow(1 - Math.max(0, ny * v + nz * 0.9), 3);
      const base = isStream ? [0.05, 0.22, 0.24] : [0.03, 0.16, 0.30];
      out[0] = base[0] + 0.55 * diff * 0.5 + fres * 0.35 + Math.pow(diff, 24) * 0.6;
      out[1] = base[1] + 0.65 * diff * 0.6 + fres * 0.45 + Math.pow(diff, 24) * 0.6;
      out[2] = base[2] + 0.75 * diff * 0.7 + fres * 0.55 + Math.pow(diff, 24) * 0.6;
      if (Math.abs(u - 0.66) < 0.004) { out[0] = 0.35; out[1] = 0.4; out[2] = 0.32; }
    }, 0.34);
    ctx.restore();
    tag(g, "lake: near, all four sheets", 30, 310, { size: 9 });
    tag(g, "far: small sheets faded by footprint", 150, 66, { size: 9, color: MUTED });
    tag(g, "stream: ripples carried by flow", 450, 310, { size: 9, color: p.a });
    vignette(g, 0.25); tag(g, "Water ripples from noise sheets, filtered by pixel footprint", 16, 24, { maxW: 610, color: INK }); void css; void pal; } });
