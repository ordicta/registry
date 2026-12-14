import { define, backdrop, tag, pal, dot, glowLine, rrect, clamp, mix, rng, pixels, noise2, fbm } from "../../../packages/visuals/src/kit.ts";
// Wanted level, simulated for real on a small street map: the player commits one loud crime near a cop, flees along a
// route, and police sight is checked every 0.5 s with at most 2 rays (cops rotated) against wall boxes. Seen -> search centre
// moves, evasion resets. Unseen and outside the search circle -> evasion grows; level clears at base 6 s + 2 s per level.
type Box = [number, number, number, number];
const WALLS: Box[] = [[150, 90, 60, 90], [300, 200, 80, 90], [420, 70, 50, 120], [230, 260, 50, 60]];
const COPS: [number, number][] = [[120, 220], [260, 120], [470, 240]];
const route = (t: number): [number, number] => { const P: [number, number][] = [[110, 200], [240, 210], [280, 170], [400, 190], [520, 160], [590, 300]]; const s = clamp(t) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(s)), f = s - i; return [mix(P[i][0], P[i + 1][0], f), mix(P[i][1], P[i + 1][1], f)]; };
const blocked = (a: [number, number], b: [number, number]) => WALLS.some(([x, y, w, h]) => { let t0 = 0, t1 = 1; for (const [o, d, lo, hi] of [[a[0], b[0] - a[0], x, x + w], [a[1], b[1] - a[1], y, y + h]]) { if (Math.abs(d) < 1e-9) { if (o < lo || o > hi) return false; continue; } let n = (lo - o) / d, fa = (hi - o) / d; if (n > fa) [n, fa] = [fa, n]; t0 = Math.max(t0, n); t1 = Math.min(t1, fa); if (t0 > t1) return false; } return true; });
type Fr = { pl: [number, number]; level: number; ev: number; seen: boolean; rays: [number, number, boolean][]; c: [number, number]; rad: number };
function sim() { const out: Fr[] = []; let level = 0, ev = 0, lastHit = -9, timer = 0, cursor = 0, c: [number, number] = [0, 0], rad = 0; const dt = 1 / 30, T = 30; let rays: [number, number, boolean][] = [];
  for (let t = 0; t < T; t += dt) { const pl = route(t / 22); if (t >= 1 && level === 0) { level = 2; c = [pl[0], pl[1]]; rad = 90; lastHit = t; }
    timer += dt; if (level > 0 && timer >= 0.5) { timer = 0; rays = []; const near = COPS.filter((q) => Math.hypot(q[0] - pl[0], q[1] - pl[1]) < 220); for (let k = 0; k < Math.min(2, near.length); k++) { const q = near[(cursor++) % near.length]; const ok = !blocked(q, pl); rays.push([q[0], q[1], ok]); if (ok) { lastHit = t; c = [pl[0], pl[1]]; } } }
    const seen = level > 0 && t - lastHit <= 1; if (level > 0) { const outside = Math.hypot(pl[0] - c[0], pl[1] - c[1]) > rad; if (seen) ev = 0; else if (outside) ev += dt; if (ev >= 6 + 2 * level) { level = 0; ev = 0; } }
    out.push({ pl, level, ev, seen, rays, c: [c[0], c[1]], rad }); } return out; }
export default define<{ fr: Fr[] }>({ domain: "gameplay", seed: 8, params: { checkInterval: 0.5, raysPerCheck: 2, evasion: "6 s + 2 s per level" }, illustrative: false, animated: true, seconds: 12, stillAt: 0.45,
  alt: "A top-down street block with grey buildings and three police officers. The player commits a crime next to one officer and the wanted level jumps to two stars. As the player runs between buildings, sight rays flash from officers to the player every half second, green when clear and red when blocked by a wall. A dashed search circle follows the last sighting, and an evasion bar fills once the player is unseen and outside it, until the stars clear.",
  setup() { return { fr: sim() }; },
  draw(g, S) { backdrop(g, "gameplay", false); const { ctx } = g; const p = pal("gameplay"); const F = S.fr[Math.min(S.fr.length - 1, Math.floor(g.t * S.fr.length))];
    ctx.fillStyle = "#3a4656"; for (const [x, y, w, h] of WALLS) ctx.fillRect(x, y, w, h);
    if (F.level > 0) { ctx.setLineDash([5, 5]); ctx.strokeStyle = "#ffd36b90"; ctx.beginPath(); ctx.arc(F.c[0], F.c[1], F.rad, 0, 6.283); ctx.stroke(); ctx.setLineDash([]); }
    for (const [x, y, ok] of F.rays) { ctx.strokeStyle = ok ? "#9cf0a8" : "#ff6b6b"; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(F.pl[0], F.pl[1]); ctx.stroke(); }
    for (const q of COPS) dot(ctx, q[0], q[1], 7, "#5c8cff", 6); dot(ctx, F.pl[0], F.pl[1], 7, p.glow, 10);
    tag(g, "wanted " + "*".repeat(F.level) + (F.level ? "" : " none"), 18, 22, { maxW: 200, color: F.level ? "#ffd36b" : undefined }); tag(g, F.level ? (F.seen ? "seen by police" : "unseen") : "", 220, 22, { maxW: 160 });
    ctx.fillStyle = "#ffffff20"; ctx.fillRect(420, 14, 200, 10); ctx.fillStyle = p.glow; ctx.fillRect(420, 14, 200 * clamp(F.ev / (6 + 2 * Math.max(1, F.level))), 10); tag(g, "evasion", 410, 22, { size: 9, align: "right" }); } });
