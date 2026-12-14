import { define, backdrop, tag, pal, dot, glowLine, rrect, pixels, noise2, fbm, clamp, mix, rng } from "../../../packages/visuals/src/kit.ts";
// Spatial interest management, computed for real: 70 entities wander a 600 x 300 world; 3 players move on loops. The
// grid uses cell size 60 (the visibility range). Each rebuild (every 0.25 s of loop time) puts players in cells and
// gives every entity the players in its cell and the 8 neighbours. Lines join each entity to its observers; the
// highlighted 3 x 3 block per player shows its interest area. Counters show messages saved versus sending everything.
const CS = 60, N = 70;
export default define<{ e: [number, number, number, number][] }>({ domain: "networking", seed: 14, params: { entities: N, players: 3, cell: CS, rebuild: "0.25 s" }, illustrative: false, animated: true, seconds: 10, stillAt: 0.3,
  alt: "A top-down world divided into a faint grid of square cells, dotted with small grey entities drifting about. Three coloured player markers move around; around each one a 3 by 3 block of cells is tinted in that player's colour, and thin lines connect the player to every entity inside its block. Entities outside every block stay grey. A counter shows how many entity updates are sent compared with sending everything to everyone.",
  setup(rand) { const e: [number, number, number, number][] = []; for (let i = 0; i < N; i++) e.push([rand() * 600, rand() * 300, rand() * 6.28, 10 + rand() * 20]); return { e }; },
  draw(g, S) { backdrop(g, "networking", false); const { ctx } = g; const ox = 20, oy = 40; const T = Math.floor(g.t * 40) / 40 * 10; const cols = ["#5ce1e6", "#facc15", "#ff6fa8"];
    ctx.strokeStyle = "#ffffff12"; for (let x = 0; x <= 600; x += CS) { ctx.beginPath(); ctx.moveTo(ox + x, oy); ctx.lineTo(ox + x, oy + 300); ctx.stroke(); } for (let y = 0; y <= 300; y += CS) { ctx.beginPath(); ctx.moveTo(ox, oy + y); ctx.lineTo(ox + 600, oy + y); ctx.stroke(); }
    const wrap = (v: number, m: number) => ((v % m) + m) % m; const ent = S.e.map(([x, y, a, s]) => [wrap(x + Math.cos(a) * s * T, 600), wrap(y + Math.sin(a) * s * T, 300)] as [number, number]);
    const pl = [0, 1, 2].map((i) => [300 + Math.cos(T * 0.5 + i * 2.1) * (200 - i * 40), 150 + Math.sin(T * 0.7 + i * 2.1) * 100] as [number, number]);
    const cell = (x: number, y: number) => [Math.floor(x / CS), Math.floor(y / CS)]; let sent = 0;
    pl.forEach(([px, py], i) => { const [cx, cy] = cell(px, py); ctx.fillStyle = cols[i]; ctx.globalAlpha = 0.08; ctx.fillRect(ox + (cx - 1) * CS, oy + (cy - 1) * CS, CS * 3, CS * 3); ctx.globalAlpha = 1; });
    ent.forEach(([x, y]) => { const [ex, ey] = cell(x, y); let seen = false; pl.forEach(([px, py], i) => { const [cx, cy] = cell(px, py); if (Math.abs(cx - ex) <= 1 && Math.abs(cy - ey) <= 1) { seen = true; sent++; ctx.strokeStyle = cols[i]; ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.moveTo(ox + px, oy + py); ctx.lineTo(ox + x, oy + y); ctx.stroke(); ctx.globalAlpha = 1; } }); dot(ctx, ox + x, oy + y, 3, seen ? "#e8eef7" : "#56627a"); });
    pl.forEach(([px, py], i) => dot(ctx, ox + px, oy + py, 7, cols[i], 14));
    tag(g, "updates this rebuild: " + sent + " of " + N * 3 + " (everything to everyone)", ox, 22, { maxW: 380 }); tag(g, "cell size = visibility range = 60", ox + 600, 22, { align: "right", size: 10, maxW: 220 }); tag(g, "each entity is sent to players in its own cell and the 8 around it", 320, 352, { align: "center", size: 10, maxW: 560 }); } });
