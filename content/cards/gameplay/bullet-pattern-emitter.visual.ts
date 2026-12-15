import { define, backdrop, vignette, tag, pal, css, rrect, dot, line, arrow, INK, MUTED, rng } from "../../../packages/visuals/src/kit.ts";
// Boss emitting ring, spiral, aimed fan and rotating patterns on a cycle.
export default define<null>({ domain: "gameplay", seed: 13, params: { patterns: 4 }, illustrative: true, animated: true, seconds: 16,
  alt: "A boss near the top centre of a play field fires bullet patterns in turn: an even ring, a rotating spiral of streams, a fan aimed at the small player ship below, and counter-rotating rings. Bullets are small glowing dots in different colours per pattern, and the pattern name is shown beside the field.",
  setup: () => null,
  draw(g) { backdrop(g, "gameplay", false); const { ctx } = g; const p = pal("gameplay");
    const cx = 250, cy = 110, T = g.t % 16, k = Math.floor(T / 4); const names = ["ring: even spread", "spiral: rotating streams", "aimed fan toward the player", "counter-rotating double ring"];
    ctx.strokeStyle = "rgba(255,255,255,0.12)"; ctx.strokeRect(30, 44, 440, 296);
    const plx = 250 + Math.sin(T * 0.7) * 120, ply = 300;
    const cols = ["#ff7ad9", "#7fd4ff", "#ffd25a", "#b6f27c"];
    const shots: { t0: number; a: number; sp: number; c: string }[] = [];
    for (let s = 0; s * 0.35 < 16; s++) { const t0 = s * 0.35; const kk = Math.floor(t0 / 4); const n = kk === 0 ? 18 : kk === 1 ? 5 : kk === 2 ? 7 : 14;
      for (let i = 0; i < n; i++) { let a: number;
        if (kk === 0) a = (i / n) * Math.PI * 2 + s * 0.1;
        else if (kk === 1) a = (i / n) * Math.PI * 2 + s * 0.45;
        else if (kk === 2) { const aim = Math.atan2(ply - cy, plx - cx); a = aim + (i - (n - 1) / 2) * 0.16; }
        else a = (i / n) * Math.PI * 2 + (i % 2 ? s * 0.3 : -s * 0.3);
        shots.push({ t0, a, sp: kk === 2 ? 120 : 85, c: cols[kk] }); } }
    ctx.save(); ctx.beginPath(); ctx.rect(30, 44, 440, 296); ctx.clip();
    for (const b of shots) { const age = T - b.t0; if (age < 0 || age > 4) continue; const x = cx + Math.cos(b.a) * b.sp * age, y = cy + Math.sin(b.a) * b.sp * age; dot(ctx, x, y, 4.5, b.c, 3); }
    ctx.restore();
    dot(ctx, cx, cy, 16, "#c0525e", 8);
    ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.moveTo(plx, ply - 12); ctx.lineTo(plx - 9, ply + 8); ctx.lineTo(plx + 9, ply + 8); ctx.closePath(); ctx.fill();
    names.forEach((n, i) => { ctx.globalAlpha = i === k ? 1 : 0.45; ctx.fillStyle = cols[i]; ctx.beginPath(); ctx.arc(496, 106 + i * 30, 5, 0, 7); ctx.fill(); ctx.fillStyle = i === k ? "#f1e9dc" : "#9a94a8"; ctx.font = (i === k ? "bold " : "") + "11px sans-serif"; ctx.textAlign = "left"; ctx.fillText(n, 508, 110 + i * 30); ctx.globalAlpha = 1; });
    vignette(g, 0.25); tag(g, "Bullet patterns: rings, spirals and aimed fans", 16, 24, { maxW: 610, color: INK }); } });
