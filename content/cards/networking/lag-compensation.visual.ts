import { define, backdrop, tag, pal, dot, glowLine, rrect, pixels, noise2, fbm, clamp, mix, rng, ease } from "../../../packages/visuals/src/kit.ts";
// Lag compensation, computed for real: a target runs a curved path on the server at 20 ticks/s and its position is
// recorded each tick. A shooter with 150 ms latency and 100 ms interpolation delay fires at what they see; the server
// finds the two history records around now - 250 ms, interpolates, places the hitbox there, tests the ray and restores.
// The loop shows the live target, the history dots, the rewound box and the shot result; a no-compensation ray misses.
const TICK = 0.05, LAT = 0.15, INTERP = 0.1;
const path = (t: number): [number, number] => [330 + Math.cos(t * 1.3) * 180, 170 + Math.sin(t * 2.1) * 70];
export default define<{}>({ domain: "networking", seed: 1, params: { tick: "20 Hz", latency: "150 ms", interpolation: "100 ms", rewind: "250 ms" }, illustrative: false, animated: true, seconds: 8, stillAt: 0.5,
  alt: "Top-down view. A target circle races along a looping path, leaving a trail of small dots, one per server tick. A shooter at the bottom fires a line at a faded ghost of the target slightly behind its live position, which is where the shooter saw it. The server's rewound hitbox appears on the trail at that point between two recorded dots, the shot line passes through it and it flashes as a hit, while a dashed line to the live position shows that without rewinding the shot would have missed.",
  setup() { return {}; },
  draw(g, S) { backdrop(g, "networking", true); const { ctx } = g; const p = pal("networking"); const now = g.t * 8 + 1; const tick = Math.floor(now / TICK);
    const hist: [number, number, number][] = []; for (let k = 0; k < 20; k++) { const tt = (tick - k) * TICK; hist.push([tt, ...path(tt)]); }
    hist.forEach(([, x, y], i) => dot(ctx, x, y, 2.4, "#ffffff", 0)); ctx.globalAlpha = 1;
    const live = path(now); const seen = now - LAT - INTERP; let a = hist.find((h) => h[0] <= seen)!, b = hist[hist.indexOf(a) - 1] ?? a; const f = b === a ? 0 : (seen - a[0]) / (b[0] - a[0]); const rx = mix(a[1], b[1], f), ry = mix(a[2], b[2], f);
    const sh: [number, number] = [320, 340]; const phase = (g.t * 8) % 2; const firing = phase < 0.5;
    dot(ctx, live[0], live[1], 13, p.glow, 16); tag(g, "live (server now)", live[0] + 16, live[1] - 14, { size: 9, maxW: 110 });
    ctx.strokeStyle = "#ffd36b"; ctx.lineWidth = 2; ctx.strokeRect(rx - 13, ry - 13, 26, 26); tag(g, "rewound: now - 250 ms", rx - 13, ry + 28, { size: 9, maxW: 140 }); dot(ctx, a[1], a[2], 4, "#ffd36b"); dot(ctx, b[1], b[2], 4, "#ffd36b");
    if (firing) { glowLine(ctx, [sh, [rx + (rx - sh[0]) * 0.3, ry + (ry - sh[1]) * 0.3]], "#ff6fa8", 2, 10); ctx.setLineDash([5, 5]); ctx.strokeStyle = "#ffffff55"; ctx.beginPath(); ctx.moveTo(sh[0], sh[1]); ctx.lineTo(live[0], live[1]); ctx.stroke(); ctx.setLineDash([]); dot(ctx, rx, ry, 18, "#ff6fa8", 22); tag(g, "hit on the rewound hitbox", 320, 300, { align: "center", size: 10, maxW: 220, color: "#ff9ac4" }); }
    dot(ctx, sh[0], sh[1], 8, "#ffffff", 8); tag(g, "shooter, 150 ms away", sh[0] + 12, sh[1] - 4, { size: 9, maxW: 140 });
    tag(g, "history: one dot per 50 ms tick; interpolate between the two around the client's view time", 320, 22, { align: "center", size: 10, maxW: 600 }); } });
