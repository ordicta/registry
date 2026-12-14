import { define, backdrop, vignette, tag, pal, css, glowLine, dot, rrect, INK, MUTED } from "../../../packages/visuals/src/kit.ts";
// Health bar with delayed loss segment and gain segment, following the Game DNA module's phases.
const N = 600; type B = { hp: number; main: number; ghost: number; gainTop: number; phase: string; hold: number; chain: number; gp: string; gl: number };
function sim(): B[] { const out: B[] = []; const max = 100; let b: B = { hp: 100, main: 100, ghost: 100, gainTop: 100, phase: "idle", hold: 0, chain: 0, gp: "idle", gl: 0 };
  const ev: Record<number, number> = { 40: -25, 70: -10, 200: -30, 330: 35, 470: -60 };
  for (let f = 0; f < N; f++) { const dt = 1000 / 60; const e = ev[f];
    if (e !== undefined && e < 0) { const old = b.hp; b.hp = Math.max(0, b.hp + e); const merging = b.phase !== "idle"; b.ghost = Math.max(b.ghost, old); b.main = Math.min(b.main, b.hp); b.gainTop = Math.min(b.gainTop, b.hp); if (!merging) b.chain = 0; b.hold = Math.min(450, Math.max(0, 1600 - b.chain)); b.phase = b.hold > 0 ? "hold" : "drain"; }
    if (e !== undefined && e > 0) { b.hp = Math.min(max, b.hp + e); if (b.ghost < b.hp) { b.ghost = b.hp; b.phase = "idle"; } b.gainTop = b.hp; b.gp = "hold"; b.gl = 240 + 120; }
    if (b.phase === "hold") { b.chain += dt; b.hold -= dt; if (b.hold <= 0) b.phase = "drain"; }
    else if (b.phase === "drain") { b.chain += dt; const dur = Math.max(80, (b.ghost - b.hp) / max / 0.7 * 1000); b.ghost = Math.max(b.hp, b.ghost - (b.ghost - b.hp) / Math.max(1, dur / dt) * 1.6); if (b.ghost <= b.hp + 0.05) { b.ghost = b.hp; b.phase = "idle"; b.chain = 0; } }
    if (b.gp === "hold") { b.gl -= dt; if (b.gl <= 0) b.gp = "fill"; } else if (b.gp === "fill") { b.main = Math.min(b.hp, b.main + Math.max(0.2, (b.hp - b.main) * 0.08)); if (b.main >= b.hp - 0.05) { b.main = b.hp; b.gp = "idle"; } }
    out.push({ ...b }); }
  return out; }
const frames = sim();
export default define<typeof frames>({ domain: "ui", seed: 2, params: { hold: 450, drain: 0.7 }, illustrative: false, animated: true, seconds: 10,
  alt: "A large health bar. When damage lands the green fill drops at once while an orange segment behind it keeps the old value, waits, then drains down to the fill; a second hit soon after merges into the same segment. On healing a pale segment grows to the new value first and the fill then rises to meet it. Below, a chart traces the true health, the fill and the loss segment over time.",
  setup: () => frames,
  draw(g, s) { backdrop(g, "ui", false); const { ctx } = g; const p = pal("ui"); const fi = Math.floor(g.t * s.length) % s.length; const b = s[fi];
    const x = 60, y = 80, w = 520, h = 40; const X = (v: number) => x + w * Math.max(0, Math.min(1, v / 100));
    ctx.fillStyle = "#0c131b"; rrect(ctx, x - 3, y - 3, w + 6, h + 6, 6); ctx.fill();
    ctx.fillStyle = "#e08a3c"; ctx.fillRect(x, y, X(b.ghost) - x, h);
    ctx.fillStyle = "#b8f0c8"; ctx.fillRect(x, y, X(Math.max(b.gainTop, b.main)) - x, h);
    const low = b.hp <= 25; ctx.fillStyle = low ? "#e2544a" : "#46c36b"; ctx.fillRect(x, y, X(b.main) - x, h);
    ctx.strokeStyle = "rgba(255,255,255,0.35)"; ctx.strokeRect(x, y, w, h);
    tag(g, "HP " + Math.round(b.hp) + " / 100", x + w, y - 12, { size: 11, align: "right" });
    tag(g, b.phase === "hold" ? "loss segment holding" : b.phase === "drain" ? "loss segment draining" : b.gp !== "idle" ? "heal: gain segment, then fill" : "settled", x, y - 12, { size: 11, color: p.b });
    const gy = 170, gh = 140; ctx.strokeStyle = "rgba(255,255,255,0.15)"; ctx.strokeRect(x, gy, w, gh);
    const px = (i: number) => x + i / (N - 1) * w, py = (v: number) => gy + gh - v / 100 * gh;
    const line = (key: "hp" | "main" | "ghost", col: string, dash = false) => { ctx.strokeStyle = col; ctx.lineWidth = 1.8; ctx.setLineDash(dash ? [4, 3] : []); ctx.beginPath(); s.forEach((q, i) => i ? ctx.lineTo(px(i), py(q[key])) : ctx.moveTo(px(i), py(q[key]))); ctx.stroke(); ctx.setLineDash([]); };
    line("ghost", "#e08a3c", true); line("main", "#b8f0c8"); line("hp", css(p.A));
    ctx.strokeStyle = "rgba(255,255,255,0.4)"; ctx.beginPath(); ctx.moveTo(px(fi), gy); ctx.lineTo(px(fi), gy + gh); ctx.stroke();
    tag(g, "true health", x + 8, gy + 16, { size: 9, color: p.a }); tag(g, "loss segment", x + 80, gy + 16, { size: 9, color: "#e08a3c" }); tag(g, "drawn fill", x + 160, gy + 16, { size: 9, color: "#b8f0c8" });
    vignette(g, 0.25); tag(g, "Health bar: fill drops at once, the loss segment holds, then drains", 16, 24, { maxW: 600, color: INK }); } });
