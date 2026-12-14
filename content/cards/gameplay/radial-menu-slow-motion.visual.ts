import { define, backdrop, vignette, tag, pal, css, glowLine, dot, rrect, INK, MUTED } from "../../../packages/visuals/src/kit.ts";
// Radial menu slow motion: time scale eases to 0.2 while open; an accumulator decides which steps run.
const N = 480, SLOW = 0.2;
type F = { open: number; scale: number; run: boolean; ang: number };
function sim(): F[] { const out: F[] = []; let scale = 1, acc = 0, ang = 0;
  for (let f = 0; f < N; f++) { const open = (f > 90 && f < 300) || f > 380 ? 1 : 0; const ts = open ? SLOW : 1; scale += (ts - scale) * 0.35; if (Math.abs(scale - ts) < 0.004) scale = ts;
    let run: boolean; if (scale >= 0.999) { run = true; acc = 0; } else { acc += scale; run = acc >= 1 - 1e-9; if (run) acc -= 1; }
    if (run) ang += 0.05; out.push({ open, scale, run, ang }); }
  return out; }
const frames = sim();
export default define<typeof frames>({ domain: "gameplay", seed: 6, params: { slowmo: SLOW }, illustrative: false, animated: true, seconds: 10,
  alt: "Left, a character in a small scene with an enemy walking toward it. A ring of six slots opens around the character, one slot highlighted, and the scene behind dims; while the ring is open the enemy and the character's animation crawl. Right, a chart of the world time scale falling to one fifth while the ring is open, and below it a strip of steps where only every fifth step runs the world.",
  setup: () => frames,
  draw(g, s) { backdrop(g, "gameplay", false); const { ctx } = g; const p = pal("gameplay"); const fi = Math.floor(g.t * s.length) % s.length; const f = s[fi];
    const vx = 24, vy = 46, vw = 330, vh = 280; ctx.save(); ctx.beginPath(); ctx.rect(vx, vy, vw, vh); ctx.clip(); ctx.fillStyle = "#101a26"; ctx.fillRect(vx, vy, vw, vh);
    ctx.fillStyle = "#1d2c3c"; ctx.fillRect(vx, vy + 220, vw, 60);
    const px = 130, py = vy + 180; ctx.fillStyle = css(p.A); ctx.fillRect(px, py, 24, 40); ctx.beginPath(); ctx.arc(px + 12, py - 10, 9, 0, 7); ctx.fill();
    const ex = 320 - (f.ang * 40) % 200; ctx.fillStyle = css(p.B); ctx.fillRect(ex, py + 6, 22, 34);
    if (f.open) { ctx.fillStyle = "rgba(5,8,12,0.55)"; ctx.fillRect(vx, vy, vw, vh); }
    const amt = Math.min(1, (1 - f.scale) / (1 - SLOW)); if (amt > 0.02) { const R = 62 * (0.6 + 0.4 * amt); const hi = Math.floor(g.t * 6) % 6;
      for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + i * Math.PI / 3; const x = px + 12 + Math.cos(a) * R, y = py + 10 + Math.sin(a) * R; ctx.globalAlpha = amt; ctx.fillStyle = i === hi ? css(p.B) : "#26384a"; ctx.beginPath(); ctx.arc(x, y, i === hi ? 20 : 16, 0, 7); ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,0.4)"; ctx.stroke(); ctx.globalAlpha = 1; } }
    ctx.restore(); ctx.strokeStyle = "rgba(255,255,255,0.2)"; ctx.strokeRect(vx, vy, vw, vh);
    tag(g, f.open ? "ring open: world slowed" : "ring closed: full speed", vx + 8, vy + 18, { size: 10, color: f.open ? p.b : p.a });
    const gx = 380, gy = 60, gw = 236, gh = 150; ctx.strokeStyle = "rgba(255,255,255,0.15)"; ctx.strokeRect(gx, gy, gw, gh);
    const qx = (i: number) => gx + i / (N - 1) * gw, qy = (v: number) => gy + gh - v * gh * 0.9 - 6;
    glowLine(ctx, s.slice(0, fi + 1).map((q, i) => [qx(i), qy(q.scale)] as [number, number]), p.glow, 2, 6);
    tag(g, "time scale " + f.scale.toFixed(2), gx + 8, gy + 16, { size: 9 });
    const sy = 240; s.forEach((q, i) => { ctx.fillStyle = q.run ? "#4fb3ff" : "rgba(255,255,255,0.12)"; ctx.fillRect(gx + i / N * gw, sy, gw / N - 0.2, 26); });
    ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(qx(fi), sy - 4); ctx.lineTo(qx(fi), sy + 30); ctx.stroke();
    tag(g, "steps that run the world", gx, sy + 44, { size: 9, color: MUTED });
    vignette(g, 0.25); tag(g, "Radial menu: hold to open, the world runs on one step in five", 16, 24, { maxW: 600, color: INK }); } });
