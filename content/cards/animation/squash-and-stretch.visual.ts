import { define, backdrop, vignette, tag, pal, css, glowLine, dot, rrect, INK, MUTED } from "../../../packages/visuals/src/kit.ts";
// Squash and stretch spring, following the Game DNA module: land, jump anticipation, attack anticipation, idle breathing.
const N = 480, HZ = 6, Z = 1 - 0.55;
type S = { d: number; sy: number; sx: number; lean: number; label: string };
function sim(): S[] { const out: S[] = []; let d = 0, dv = 0, script: { kind: string; t: number; v: number } | null = null, label = "idle";
  const h = 1000 / 120;
  for (let f = 0; f < N; f++) { if (f === 40) { d = -0.3; dv = 0; script = { kind: "hold", t: 0, v: d }; label = "land"; }
    if (f === 150) { script = { kind: "jump", t: 0, v: 0 }; label = "jump"; } if (f === 270) { script = { kind: "attack", t: 0, v: 0 }; label = "attack"; } if (f === 380) label = "idle";
    for (let sub = 0; sub < 2; sub++) { let dT = 0;
      if (label === "idle") dT = 0.03 * Math.sin(f / 60 * Math.PI * 2 / 2.6);
      if (script) { script.t += h; if (script.kind === "hold") dT = script.v; else if (script.kind === "jump") dT = -0.165; else dT = -0.135;
        const dur = script.kind === "hold" ? 50 : script.kind === "jump" ? 42 : 70;
        if (script.t >= dur) { const k = script.kind; script = null; if (k === "jump") dv += 0.3 * 1.1 * HZ * Math.PI * 2 * 1.25; if (k === "attack") dv += 0.3 * 1.7 * HZ * Math.PI * 2 * 1.25; }
        else { d += (dT - d) * (1 - Math.exp(-h / 22)); dv = 0; continue; } }
      const w = HZ * Math.PI * 2, dt = h / 1000; dv += (-w * w * (d - dT) - 2 * Z * w * dv) * dt; d += dv * dt; }
    const sy = Math.max(0.45, Math.min(1.8, 1 + d)); out.push({ d, sy, sx: 1 / sy, lean: 0, label }); }
  return out; }
const frames = sim();
export default define<typeof frames>({ domain: "animation", seed: 7, params: { springHz: HZ, wobble: 0.55 }, illustrative: false, animated: true, seconds: 8,
  alt: "Left, a simple character drawn as a rounded body standing on a ground line. It squashes flat on landing and springs back with a wobble, crouches briefly before a jump and stretches upward, crouches and leans before an attack, and breathes gently while idle; the feet stay on the ground. Right, a chart of its vertical scale over time, with the horizontal scale as its inverse.",
  setup: () => frames,
  draw(g, s) { backdrop(g, "animation", false); const { ctx } = g; const p = pal("animation"); const fi = Math.floor(g.t * s.length) % s.length; const f = s[fi];
    const gy = 290, cx = 150; ctx.strokeStyle = "rgba(255,255,255,0.3)"; ctx.beginPath(); ctx.moveTo(40, gy); ctx.lineTo(270, gy); ctx.stroke();
    const bw = 60 * f.sx, bh = 120 * f.sy; const lean = f.label === "attack" ? 0.15 : 0;
    ctx.save(); ctx.translate(cx, gy); ctx.transform(1, 0, lean, 1, 0, 0); ctx.fillStyle = css(p.A, 0.9); rrect(ctx, -bw / 2, -bh, bw, bh, Math.min(bw, bh) * 0.3); ctx.fill();
    ctx.fillStyle = "#0b1118"; ctx.beginPath(); ctx.arc(-bw * 0.15, -bh * 0.78, 3, 0, 7); ctx.arc(bw * 0.18, -bh * 0.78, 3, 0, 7); ctx.fill(); ctx.restore();
    tag(g, f.label, cx, gy + 22, { size: 11, align: "center", color: p.b });
    tag(g, "sy " + f.sy.toFixed(2) + "  sx " + f.sx.toFixed(2), cx, 60, { size: 10, align: "center" });
    const x0 = 310, y0 = 70, gw = 300, gh = 220; ctx.strokeStyle = "rgba(255,255,255,0.15)"; ctx.strokeRect(x0, y0, gw, gh);
    const px = (i: number) => x0 + i / (N - 1) * gw, py = (v: number) => y0 + gh - (Math.max(0.4, Math.min(1.9, v)) - 0.4) / 1.5 * gh;
    ctx.strokeStyle = "rgba(255,255,255,0.2)"; ctx.beginPath(); ctx.moveTo(x0, py(1)); ctx.lineTo(x0 + gw, py(1)); ctx.stroke();
    glowLine(ctx, s.slice(0, fi + 1).map((q, i) => [px(i), py(q.sy)] as [number, number]), p.glow, 2, 6);
    ctx.strokeStyle = css(p.B, 0.7); ctx.beginPath(); s.slice(0, fi + 1).forEach((q, i) => i ? ctx.lineTo(px(i), py(q.sx)) : ctx.moveTo(px(i), py(q.sx))); ctx.stroke();
    tag(g, "vertical scale", x0 + 8, y0 + 16, { size: 9 }); tag(g, "horizontal scale = 1 / vertical", x0 + 8, y0 + 30, { size: 9, color: p.b });
    vignette(g, 0.25); tag(g, "Squash and stretch: springs around the feet keep the drawn area constant", 16, 24, { maxW: 600, color: INK }); } });
