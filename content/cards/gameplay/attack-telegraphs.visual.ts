import { define, backdrop, vignette, tag, pal, css, glowLine, dot, rrect, INK, MUTED } from "../../../packages/visuals/src/kit.ts";
// Boss telegraphs: shapes fill over a wind-up floored at the minimum, then resolve and hit targets inside once.
const N = 420;
type A = { kind: "circle" | "cone" | "line"; x: number; y: number; r: number; a: number; start: number; wind: number };
const attacks: A[] = [{ kind: "circle", x: 200, y: 210, r: 62, a: 0, start: 10, wind: 60 }, { kind: "cone", x: 120, y: 250, r: 170, a: -0.35, start: 110, wind: 48 }, { kind: "line", x: 80, y: 120, r: 300, a: 0.32, start: 215, wind: 60 }, { kind: "circle", x: 330, y: 150, r: 50, a: 0, start: 300, wind: 36 }, { kind: "cone", x: 380, y: 280, r: 180, a: Math.PI + 0.3, start: 340, wind: 36 }];
const targets = [{ x: 215, y: 225 }, { x: 250, y: 200 }, { x: 300, y: 150 }, { x: 150, y: 170 }];
function inside(s: A, t: { x: number; y: number }) { const dx = t.x - s.x, dy = t.y - s.y; if (s.kind === "circle") return dx * dx + dy * dy <= s.r * s.r;
  if (s.kind === "cone") { const d = Math.hypot(dx, dy); let da = Math.atan2(dy, dx) - s.a; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI; return d <= s.r && Math.abs(da) <= 0.5; }
  const u = dx * Math.cos(s.a) + dy * Math.sin(s.a), v = -dx * Math.sin(s.a) + dy * Math.cos(s.a); return u >= 0 && u <= s.r && Math.abs(v) <= 18; }
export default define<null>({ domain: "gameplay", seed: 4, params: { minTelegraphMs: 600 }, illustrative: false, animated: true, seconds: 10,
  alt: "A top-down boss arena. The boss shows danger areas as a circle, a cone and a line; each starts faint and fills with colour over its warning time, and when full it flashes and any target standing inside is hit, shown by a ring. Targets that moved out are safe. A small timeline marks each warning and its length, never shorter than the minimum.",
  setup: () => null,
  draw(g) { backdrop(g, "gameplay", false); const { ctx } = g; const p = pal("gameplay"); const f = Math.floor(g.t * N) % N;
    ctx.fillStyle = "#101a24"; ctx.fillRect(40, 50, 400, 260); ctx.strokeStyle = "rgba(255,255,255,0.2)"; ctx.strokeRect(40, 50, 400, 260);
    dot(ctx, 120, 250, 16, css(p.B), 8); tag(g, "boss", 120, 284, { size: 9, align: "center" });
    for (const s of attacks) { const age = f - s.start; if (age < 0 || age > s.wind + 14) continue; const k = Math.min(1, age / s.wind); const done = age >= s.wind;
      ctx.save(); ctx.beginPath();
      if (s.kind === "circle") ctx.arc(s.x, s.y, s.r, 0, 7);
      if (s.kind === "cone") { ctx.moveTo(s.x, s.y); ctx.arc(s.x, s.y, s.r, s.a - 0.5, s.a + 0.5); ctx.closePath(); }
      if (s.kind === "line") { ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.a); ctx.rect(0, -18, s.r, 36); ctx.restore(); }
      ctx.clip(); ctx.fillStyle = "rgba(255,80,70,0.18)"; ctx.fill();
      ctx.fillStyle = done ? "rgba(255,230,200,0.75)" : "rgba(255,80,70,0.5)";
      if (s.kind === "circle") { ctx.beginPath(); ctx.arc(s.x, s.y, s.r * k, 0, 7); ctx.fill(); } else if (s.kind === "cone") { ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.arc(s.x, s.y, s.r * k, s.a - 0.5, s.a + 0.5); ctx.closePath(); ctx.fill(); } else { ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.a); ctx.fillRect(0, -18, s.r * k, 36); ctx.restore(); }
      ctx.restore(); ctx.strokeStyle = "rgba(255,120,100,0.9)"; ctx.lineWidth = 1.5; ctx.beginPath();
      if (s.kind === "circle") ctx.arc(s.x, s.y, s.r, 0, 7); else if (s.kind === "cone") { ctx.moveTo(s.x, s.y); ctx.arc(s.x, s.y, s.r, s.a - 0.5, s.a + 0.5); ctx.closePath(); } else { ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.a); ctx.rect(0, -18, s.r, 36); ctx.restore(); }
      ctx.stroke(); }
    targets.forEach((t0, i) => { const t = { x: t0.x + Math.sin(f / 50 + i) * 14, y: t0.y + Math.cos(f / 60 + i) * 10 }; let hit = false;
      for (const s of attacks) { const age = f - s.start; if (age >= s.wind && age < s.wind + 14 && inside(s, t)) hit = true; }
      dot(ctx, t.x, t.y, 8, hit ? "#ffffff" : "#5fd38a", hit ? 10 : 0); if (hit) { ctx.strokeStyle = "#ff6050"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(t.x, t.y, 13, 0, 7); ctx.stroke(); } });
    // timeline
    const tx = 470, ty = 60; tag(g, "warnings", tx, ty, { size: 10 });
    attacks.forEach((s, i) => { const y = ty + 20 + i * 44; ctx.fillStyle = "rgba(255,255,255,0.08)"; ctx.fillRect(tx, y, 140, 12); const age = f - s.start; const k = Math.max(0, Math.min(1, age / s.wind));
      ctx.fillStyle = age >= s.wind ? "#ffe6c8" : "rgba(255,90,75,0.85)"; ctx.fillRect(tx, y, 140 * k, 12); tag(g, s.kind + "  " + Math.round(s.wind / 60 * 1000) + " ms", tx, y + 28, { size: 9, color: MUTED }); });
    vignette(g, 0.25); tag(g, "Telegraphs: danger shapes fill, and hit only when the fill is complete", 16, 24, { maxW: 600, color: INK }); } });
