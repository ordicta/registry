import { define, backdrop, vignette, tag, pal, css, glowLine, dot, rrect, INK, MUTED } from "../../../packages/visuals/src/kit.ts";
// Hit-stop gate and shake, following the Game DNA module: hits at frames 30 (heavy), 70 (light) and 110 (finisher).
// World time only advances on frames that are not frozen; the shake offset keeps changing while frozen.
const N = 180, STOP = 6, SHAKE = 4;
type F = { run: boolean; world: number; ox: number; oy: number; stop: number; flash: number; hit: string };
function sim(): F[] { const out: F[] = []; let stop = 0, world = 0, sh: { amp: number; len: number; f: number } | null = null, flash = 0, label = "";
  const hits: Record<number, [string, number, number, number]> = { 30: ["heavy", 1, 0.5, 10], 70: ["light", 0.5, 0.25, 6], 110: ["finisher", 2, 1, 18] };
  for (let f = 0; f < N; f++) { const h = hits[f]; if (h) { stop = Math.max(stop, Math.round(STOP * h[1])); sh = { amp: Math.max(1, Math.round(SHAKE * h[2])), len: h[3], f: 0 }; flash = h[0] === "light" ? 1 : 2; label = h[0]; }
    const frozen = stop > 0; if (frozen) stop--; else world++;
    let ox = 0, oy = 0; if (sh && sh.f < sh.len) { const a = Math.max(1, Math.round(sh.amp * (1 - sh.f / sh.len))); const side = ((sh.f >> 1) & 1) ? -1 : 1; ox = side * a; oy = sh.amp >= 2 ? ((sh.f * 7) % 3 - 1) * Math.max(1, a >> 1) : 0; sh.f++; }
    out.push({ run: !frozen, world, ox, oy, stop, flash, hit: label }); if (flash > 0) flash--; }
  return out; }
const frames = sim();
export default define<typeof frames>({ domain: "gameplay", seed: 3, params: { stop: STOP, shake: SHAKE }, illustrative: false, animated: true, seconds: 9,
  alt: "A small side-view fight: an attacker strikes a target. On each hit the scene freezes for a few frames, the play field jolts sideways by whole pixels that shrink and flip side, and the struck target turns white briefly. Below, a timeline shows which frames the world ran and which were frozen, with the freeze longer for the finishing blow.",
  setup: () => frames,
  draw(g, s) { backdrop(g, "gameplay", false); const { ctx } = g; const p = pal("gameplay"); const fi = Math.floor(g.t * s.length) % s.length; const f = s[fi];
    const vx = 30, vy = 44, vw = 580, vh = 200; ctx.save(); ctx.beginPath(); ctx.rect(vx, vy, vw, vh); ctx.clip();
    ctx.fillStyle = "#101a26"; ctx.fillRect(vx, vy, vw, vh); ctx.translate(f.ox * 2, f.oy * 2);
    ctx.fillStyle = "#1d2c3c"; ctx.fillRect(vx - 20, vy + 160, vw + 40, 60);
    const walk = f.world * 1.6; const ax = 150 + (walk % 240), tx = ax + 70;
    ctx.fillStyle = css(p.A); ctx.fillRect(ax, vy + 110, 26, 50); ctx.beginPath(); ctx.arc(ax + 13, vy + 100, 10, 0, 7); ctx.fill();
    const swing = f.flash > 0 || f.stop > 0; ctx.strokeStyle = css(p.B); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(ax + 24, vy + 125); ctx.lineTo(ax + 24 + (swing ? 40 : 20), vy + (swing ? 118 : 90)); ctx.stroke();
    ctx.fillStyle = f.flash > 0 ? "#ffffff" : css(p.B); ctx.fillRect(tx, vy + 112, 28, 48); ctx.beginPath(); ctx.arc(tx + 14, vy + 102, 10, 0, 7); ctx.fill();
    if (f.flash > 0 && f.hit === "finisher") { ctx.fillStyle = "rgba(255,255,255,0.35)"; ctx.fillRect(vx - 20, vy - 20, vw + 40, vh + 40); }
    ctx.restore(); ctx.strokeStyle = "rgba(255,255,255,0.2)"; ctx.strokeRect(vx, vy, vw, vh);
    tag(g, f.run ? "world runs" : "frozen: " + f.hit + " hit", vx + 8, vy + 18, { size: 10, color: f.run ? p.a : p.b });
    tag(g, "offset " + f.ox + ", " + f.oy + " px", vx + vw - 8, vy + 18, { size: 10, align: "right" });
    const gx = 30, gy = 262, gw = 580, cw = gw / N;
    s.forEach((q, i) => { ctx.fillStyle = q.run ? "#4fb3ff" : "#ff9f43"; ctx.fillRect(gx + i * cw, gy, cw - 0.6, 26); });
    ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(gx + fi * cw, gy - 4); ctx.lineTo(gx + fi * cw, gy + 30); ctx.stroke();
    tag(g, "frames: blue = world stepped, orange = frozen", gx, gy + 44, { size: 9, color: MUTED });
    vignette(g, 0.25); tag(g, "Hit-stop: freeze the world a few frames, shake by whole pixels, flash the target", 16, 24, { maxW: 600, color: INK }); } });
