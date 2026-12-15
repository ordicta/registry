import { define, backdrop, tag, vignette, pal, pixels, noise2, fbm, clamp, type RGB } from "../../../packages/visuals/src/kit.ts";
// Flow map water following three.js Water2 (examples/jsm/objects/Water2.js, MIT), ported: a winding river seen from
// above has a flow field that follows the channel and parts around two rocks. A tiling ripple normal pattern is read
// twice, shifted along the flow by two offsets half a cycle apart, blended with weight |half - offset0| / half, then
// shown as a long exposure (the average over one cycle), so motion appears as streaks along the flow. Left: one direction for the whole river (plain scrolling). Right: the flow map.
type Rock = { x: number; y: number; r: number };
export default define<{ rocks: Rock[] }>({ domain: "water", seed: 3, params: { cycle: 0.15, exposureSteps: 12, panels: 2 }, illustrative: true, animated: false,
  alt: "Two top-down views of the same winding river between grassy banks, with two dark rocks in the water, shown as a long exposure so moving ripples leave streaks. On the left the streaks all run in one straight horizontal direction, ignoring the bends and running straight into the rocks and banks. On the right the streaks follow the curving channel and part around each rock, so the water reads as flowing downstream around obstacles.",
  setup: () => ({ rocks: [{ x: 0.42, y: 0.5, r: 0.045 }, { x: 0.72, y: 0.44, r: 0.035 }] }),
  draw(g, s) { backdrop(g, "water", false); const p = pal("water"); const n = fbm(noise2(5), 4); const nr = noise2(11);
    const centre = (x: number) => 0.5 + 0.2 * Math.sin(x * 5.2 + 0.4);
    const flow = (x: number, y: number): [number, number] => { let fx = 1, fy = 0.2 * 5.2 * Math.cos(x * 5.2 + 0.4) + (centre(x) - y) * 1.2;
      for (const r of s.rocks) { const dx = x - r.x, dy = y - r.y, d2 = dx * dx + dy * dy, R = r.r * 2.6; if (d2 < R * R) { const k = 1 - Math.sqrt(d2) / R; fx -= k * 0.8; fy += k * Math.sign(dy || 1) * 1.6; } }
      const l = Math.hypot(fx, fy) || 1; return [fx / l, fy / l]; };
    const height = (u: number, v: number) => clamp(nr(u * 14, v * 14) * 0.5 + 0.5);
    const cycle = 0.15, half = cycle / 2, STEPS = 12;
    // One frame of the shader: two lookups shifted along the flow by offsets half a cycle apart, blended by |half - o0| / half.
    const frame = (su: number, sv: number, fx: number, fy: number, o0: number) => { const o1 = (o0 + half) % cycle, w = Math.abs(half - o0) / half; return height(su - fx * o0 * 3, sv - fy * o0 * 3) * (1 - w) + height(su - fx * o1 * 3 + 0.37, sv - fy * o1 * 3 + 0.37) * w; };
    for (const [x0, mapped] of [[16, false], [328, true]] as [number, boolean][]) {
      pixels(g, x0, 50, 296, 266, (u, v, out: RGB) => { const x = u, y = v; const bank = Math.abs(y - centre(x)) - (0.13 + 0.02 * n(x * 4, 1));
        if (bank > 0) { const gr = 0.5 + 0.5 * n(x * 8, y * 8); out[0] = 0.12 * gr; out[1] = 0.26 * gr + Math.max(0, 0.05 - bank) * 2; out[2] = 0.1 * gr; return; }
        for (const r of s.rocks) { const d = Math.hypot(x - r.x, y - r.y); if (d < r.r) { const sh = 0.35 + 0.3 * (1 - d / r.r); out[0] = out[1] = sh * 0.6; out[2] = sh * 0.65; return; } }
        const [fx, fy] = mapped ? flow(x, y) : [1, 0]; const su = x * 2.2, sv = y * 2.0;
        // long exposure: average the blended pattern over one cycle, so motion shows up as streaks along the flow
        let acc = 0; for (let k = 0; k < STEPS; k++) acc += frame(su, sv, fx, fy, (k / STEPS) * cycle);
        const val = clamp((acc / STEPS - 0.25) * 2.4); const edge = clamp(1 + bank * 14);
        out[0] = 0.04 + 0.5 * val * val + 0.05 * edge; out[1] = 0.15 + 0.6 * val * val + 0.06 * edge; out[2] = 0.26 + 0.6 * val; }, 0.5);
      tag(g, mapped ? "flow map: ripples follow the bends and part around rocks" : "one direction: ripples ignore the bends and rocks", x0 + 148, 306, { align: "center", size: 11, maxW: 290, color: mapped ? p.glow : "#eaf1f8" }); }
    vignette(g, 0.18); tag(g, "Flow maps, long exposure: one scroll direction (left) and a flow map with two cross-faded layers (right)", 16, 16, { maxW: 600, color: p.glow }); } });
