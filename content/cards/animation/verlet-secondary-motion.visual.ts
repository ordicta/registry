import { define, backdrop, tag, pal, dot, glowLine, rrect, pixels, noise2, fbm, clamp, mix, rng, ease, smooth } from "../../../packages/visuals/src/kit.ts";
// Damped Verlet charms, run for real at 240 Hz: three charms hang from a ring that swings, then stops. Each step moves
// the attachment, damps velocity relative to the attachment (swing damping, heavier settle damping), subtracts a small
// stick amount so tiny motion stops, adds gravity, enforces the string length, and advances a twist spring at 1.6 Hz
// nudged by sideways swing. When everything has been calm for 0.35 s with no anchor acceleration, the system sleeps.
const H = 1 / 240, SWING = Math.exp(-H * 2.1), SETTLE = Math.exp(-H * 14), STICK = 7 * H * H * 60, TWK = (2 * Math.PI * 1.6) ** 2, TWD = Math.exp(-H * 3.6), GRAV = 900, FRAMES = 600;
type St = { C: number[][]; tw: number[]; anchor: number; asleep: boolean; speed: number };
const anchorX = (t: number) => (t < 4 ? 320 + 130 * Math.sin(t * 2.4) * Math.min(1, t) : 320 + 130 * Math.sin(4 * 2.4));
function sim() { const L = [70, 95, 60], off = [-30, 0, 30]; const C = off.map((o, i) => [anchorX(0) + o, 120 + L[i]]), Cp = C.map((c) => c.slice()); const tw = [0, 0, 0], twp = [0, 0, 0]; let calm = 0, asleep = false; const out: St[] = []; let prevA = anchorX(0), prevV = 0;
  for (let f = 0; f < FRAMES; f++) { let maxV = 0; for (let s = 0; s < 4; s++) { const t = (f * 4 + s) * H; const ax = anchorX(t); const av = (ax - prevA) / H; const acc = Math.abs(av - prevV) / H; prevA = ax; prevV = av; if (asleep && acc > 50) { asleep = false; calm = 0; } if (asleep) continue; const settling = Math.abs(av) < 1;
      for (let i = 0; i < 3; i++) { const P = [ax + off[i], 120]; const Pp = [P[0] - av * H, 120]; const vr = [(C[i][0] - Cp[i][0]) - (P[0] - Pp[0]), C[i][1] - Cp[i][1]]; const damp = settling ? SETTLE : SWING; vr[0] *= damp; vr[1] *= damp; const m = Math.hypot(vr[0], vr[1]); if (m > 0) { const k = Math.max(0, m - STICK) / m; vr[0] *= k; vr[1] *= k; }
        Cp[i] = C[i].slice(); C[i][0] += (P[0] - Pp[0]) + vr[0]; C[i][1] += vr[1] + GRAV * H * H; const dx = C[i][0] - P[0], dy = C[i][1] - P[1], d = Math.hypot(dx, dy); C[i][0] = P[0] + (dx / d) * L[i]; C[i][1] = P[1] + (dy / d) * L[i];
        const vx = vr[0] / H; let w = (tw[i] - twp[i]) * TWD; w = Math.abs(w) > 1e-6 ? w - Math.sign(w) * 1e-6 : 0; twp[i] = tw[i]; tw[i] += w + (-TWK * tw[i] + vx * 0.4) * H * H; maxV = Math.max(maxV, m / H); }
      if (maxV < 4 && acc < 50) calm += H; else calm = 0; if (calm >= 0.35) asleep = true; }
    out.push({ C: C.map((c) => c.slice()), tw: tw.slice(), anchor: anchorX(f / 60), asleep, speed: maxV }); } return out; }
export default define<{ frames: St[] }>({ domain: "animation", seed: 10, params: { stepHz: 240, twistHz: 1.6, sleepSeconds: 0.35, frames: FRAMES }, illustrative: false, animated: true, seconds: 10, stillAt: 0.25,
  alt: "Three charms on strings of different lengths hang from a horizontal ring. The ring swings left and right, the charms lag, swing and twist on their strings, then the ring stops; the charms sway less and less, come to a complete stop, and a label switches to sleeping. A small plot along the bottom shows their speed falling to zero.",
  setup() { return { frames: sim() }; },
  draw(g, S) { backdrop(g, "animation", false); const { ctx } = g; const p = pal("animation"); const f = Math.min(FRAMES - 1, Math.floor(g.t * FRAMES)); const F = S.frames[f]; const cols = ["#7fd1ff", "#ffd36b", "#ff7fb1"]; const off = [-30, 0, 30];
    ctx.strokeStyle = "#c9d2e0"; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(F.anchor, 120, 46, 8, 0, 0, Math.PI * 2); ctx.stroke(); ctx.lineWidth = 1;
    F.C.forEach((c, i) => { ctx.strokeStyle = "#ffffff80"; ctx.beginPath(); ctx.moveTo(F.anchor + off[i], 120); ctx.lineTo(c[0], c[1]); ctx.stroke(); ctx.save(); ctx.translate(c[0], c[1]); ctx.rotate(F.tw[i]); ctx.fillStyle = cols[i]; ctx.shadowColor = cols[i]; ctx.shadowBlur = 8; rrect(ctx, -10, -4, 20 * Math.cos(F.tw[i] * 2) || 1, 20, 4); ctx.fill(); ctx.restore(); });
    const px = 40, py = 330, pw = 560; ctx.strokeStyle = "#ffffff20"; ctx.strokeRect(px, py - 40, pw, 40); const pts: [number, number][] = []; for (let k = 0; k <= f; k += 2) pts.push([px + (k / FRAMES) * pw, py - clamp(S.frames[k].speed / 300) * 40]); glowLine(ctx, pts, p.glow, 1.5, 4);
    tag(g, F.asleep ? "sleeping: no work until a jolt" : "awake: 240 Hz Verlet steps", 18, 22, { maxW: 300, color: F.asleep ? "#9cf0a8" : undefined }); tag(g, "charm speed", px, py - 52, { size: 9 }); } });
