import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
// Cutscene script: actors walk, camera frames, emote and line appear.
const cmds = ["walk guard to door", "camera: frame both", "emote: !", "say: Who goes there?", "walk hero to guard"];
export default define<null>({ domain: "animation", seed: 1, params: {}, illustrative: true, animated: true, seconds: 12, stillAt: 0.6,
  alt: "A small top-down room with a hero, a guard and a door, beside a script list of cutscene commands. The current command is highlighted as it runs: the guard walks along a dotted route around a table to the door, the camera frame tightens on both characters, an exclamation emote pops above the guard, a speech line appears, and the hero walks over. A progress bar shows the scene playing.",
  setup: () => null,
  draw(g) { backdrop(g, "animation", false); const { ctx } = g; const T = g.t * 12; const u = T % 12;
    const ci = Math.min(4, Math.floor(u / 2.2)); const cf = clamp((u - ci * 2.2) / 2.2);
    ctx.fillStyle = "#3a3f52"; ctx.fillRect(20, 44, 400, 290); ctx.fillStyle = "#6b5a44"; ctx.fillRect(370, 150, 30, 60);
    ctx.fillStyle = "#5a4a36"; ctx.fillRect(200, 170, 70, 50);
    const route: [number, number][] = [[300, 260], [300, 120], [200, 120], [200, 170]];
    ctx.setLineDash([4, 4]); ctx.strokeStyle = "#aab"; ctx.beginPath(); route.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); ctx.setLineDash([]);
    let gp = ci > 0 ? 1 : cf; let seg = gp * 3; const si = Math.min(2, Math.floor(seg)); const sf = seg - si;
    const gx = mix(route[si][0], route[si + 1][0], sf), gy = mix(route[si][1], route[si + 1][1], sf);
    const hx = ci >= 4 ? mix(70, 170, cf) : 70, hy = 260;
    function actor(x: number, y: number, c: string) { ctx.fillStyle = c; rrect(ctx, x - 10, y - 10, 20, 26, 5); ctx.fill(); ctx.fillStyle = "#f1d2b0"; ctx.beginPath(); ctx.arc(x, y - 16, 8, 0, 7); ctx.fill(); }
    actor(gx, gy, "#4a6fb3"); actor(hx, hy, "#c0503a");
    if (ci >= 1) { const z = ci === 1 ? cf : 1; ctx.strokeStyle = "#f2c14e"; ctx.lineWidth = 2; ctx.strokeRect(20 + z * 30, 44 + z * 30, 400 - z * 60, 290 - z * 60); }
    if (ci >= 2) { const p = ci === 2 ? cf : 1; ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(gx + 16, gy - 30 - p * 6, 11 * p, 0, 7); ctx.fill(); ctx.fillStyle = "#c00"; ctx.font = "bold 14px sans-serif"; if (p > 0.6) ctx.fillText("!", gx + 13, gy - 31); }
    if (ci >= 3) { ctx.fillStyle = "#f4f0e0"; rrect(ctx, gx - 70, gy - 76, 140, 26, 6); ctx.fill(); ctx.fillStyle = "#222"; ctx.font = "12px sans-serif"; const s = "Who goes there?"; ctx.fillText(s.slice(0, Math.ceil(s.length * (ci === 3 ? cf : 1))), gx - 62, gy - 58); }
    cmds.forEach((c, i) => { ctx.fillStyle = i === ci ? "#f2c14e" : i < ci ? "#7fcf7a" : MUTED; ctx.font = "12px sans-serif"; ctx.fillText((i < ci ? "done " : i === ci ? "> " : "  ") + c, 440, 90 + i * 30); });
    ctx.fillStyle = "#333"; ctx.fillRect(440, 270, 170, 6); ctx.fillStyle = "#f2c14e"; ctx.fillRect(440, 270, 170 * u / 12, 6);
    vignette(g, 0.2); tag(g, "Scripted cutscene: actors, camera, emotes and lines", 16, 24, { maxW: 610, color: INK }); } });
