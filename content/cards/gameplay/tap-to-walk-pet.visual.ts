import { define, backdrop, tag, pal, dot, glowLine, rrect, clamp, mix, rng } from "../../../packages/visuals/src/kit.ts";
// Tap to walk, run for real: a fixed camera basis turns screen taps into rays; each ray is marched against a half-ellipsoid
// mound (flat ground elsewhere) and the hit is clamped into the walk ellipse by its normalised elliptical distance. The pet
// walks to each clamped target. Shown in a side panel from above: taps, raw hits (rings) and clamped targets (dots).
import { camera, camRay, project, v3 } from "../../../packages/visuals/src/kit.ts";
import type { V3 } from "../../../packages/visuals/src/kit.ts";
const MR: V3 = [0.5, 0.12, 0.32], WALK = { rx: 0.36, rz: 0.2 };
const groundY = (x: number, z: number) => { const k = 1 - (x / MR[0]) ** 2 - (z / MR[2]) ** 2; return Math.max(0, MR[1] * Math.sqrt(Math.max(0, k))); };
const clampWalk = (x: number, z: number): [number, number] => { const k = Math.hypot(x / WALK.rx, z / WALK.rz); return k > 1 ? [x / k, z / k] : [x, z]; };
const cam = camera([0, 0.55, 0.9], [0, 0.04, 0], 40, 230, 190, 330);
function hit(sx: number, sy: number): V3 { const d = camRay(cam, sx, sy); let p = cam.eye; for (let i = 0; i < 400; i++) { p = v3.add(p, v3.mul(d, 0.005)); if (p[1] <= groundY(p[0], p[2])) return p; } return p; }
const TAPS: [number, number][] = [[300, 200], [90, 230], [380, 250], [230, 150], [150, 175]];
function plan() { return TAPS.map(([sx, sy]) => { const h = hit(sx, sy); const [x, z] = clampWalk(h[0], h[2]); return { sx, sy, h, c: [x, groundY(x, z), z] as V3 }; }); }
export default define<{ P: ReturnType<typeof plan> }>({ domain: "gameplay", seed: 1, params: { walkRx: WALK.rx, walkRz: WALK.rz, taps: TAPS.length }, illustrative: false, animated: true, seconds: 10, stillAt: 0.5,
  alt: "On the left, a small grassy mound seen from a fixed camera with a dashed ellipse marking where the pet may walk. Taps appear as white rings on the screen; the pet, a round creature, walks to each one, stopping on the dashed edge when a tap lands outside it. On the right, a top-down panel shows each raw hit point as a ring and the clamped target as a dot pulled back onto the ellipse.",
  setup() { return { P: plan() }; },
  draw(g, S) { backdrop(g, "gameplay", false); const { ctx } = g; const p = pal("gameplay");
    for (let j = 0; j <= 16; j++) for (let i = 0; i <= 24; i++) { const x = -0.6 + i * 0.05, z = -0.4 + j * 0.05; const [px, py] = project(cam, [x, groundY(x, z), z]); const hgt = groundY(x, z) / MR[1]; dot(ctx, px, py, 1.6, "hsl(110,45%," + (22 + 30 * hgt) + "%)"); }
    ctx.setLineDash([4, 4]); ctx.strokeStyle = "#ffd36b"; ctx.beginPath(); for (let a = 0; a <= 64; a++) { const x = WALK.rx * Math.cos((a / 64) * 6.283), z = WALK.rz * Math.sin((a / 64) * 6.283); const [px, py] = project(cam, [x, groundY(x, z), z]); a ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); ctx.setLineDash([]);
    const n = S.P.length, seg = g.t * n, i = Math.min(n - 1, Math.floor(seg)), f = clamp((seg - i) * 1.6); const from = i ? S.P[i - 1].c : ([0, groundY(0, 0), 0] as V3), to = S.P[i].c; const x = mix(from[0], to[0], f), z = mix(from[2], to[2], f);
    const [qx, qy] = project(cam, [x, groundY(x, z) + 0.03, z]); dot(ctx, qx, qy, 11, p.glow, 10); dot(ctx, qx - 3, qy - 3, 2, "#000"); dot(ctx, qx + 3, qy - 3, 2, "#000");
    ctx.strokeStyle = "#ffffff"; ctx.beginPath(); ctx.arc(S.P[i].sx, S.P[i].sy, 8 + 6 * (1 - f), 0, 6.283); ctx.stroke();
    const bx = 470, by = 190, s = 200; ctx.strokeStyle = "#ffffff20"; ctx.strokeRect(bx - 0.6 * s * 0.6, by - 0.4 * s * 0.6, 1.2 * s * 0.6, 0.8 * s * 0.6); ctx.setLineDash([4, 4]); ctx.strokeStyle = "#ffd36b"; ctx.beginPath(); ctx.ellipse(bx, by, WALK.rx * s, WALK.rz * s, 0, 0, 6.283); ctx.stroke(); ctx.setLineDash([]);
    for (let k = 0; k <= i; k++) { const P = S.P[k]; ctx.strokeStyle = "#ffffff90"; ctx.beginPath(); ctx.arc(bx + P.h[0] * s, by + P.h[2] * s, 4, 0, 6.283); ctx.stroke(); ctx.beginPath(); ctx.moveTo(bx + P.h[0] * s, by + P.h[2] * s); ctx.lineTo(bx + P.c[0] * s, by + P.c[2] * s); ctx.stroke(); dot(ctx, bx + P.c[0] * s, by + P.c[2] * s, 3.5, p.glow); }
    tag(g, "from above: hit (ring) and clamped target (dot)", bx, 300, { align: "center", size: 9, maxW: 220 }); tag(g, "tap, ray to the mound, clamp into the walk ellipse", 18, 22, { maxW: 440 }); } });
