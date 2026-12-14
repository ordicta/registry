import { define, backdrop, vignette, tag, pal, css, glowLine, dot, rrect, INK, MUTED } from "../../../packages/visuals/src/kit.ts";
// Active-time gauges: rate (speed + 20) / 9000 per tick; ready heroes wait, queued actions play one at a time.
const N = 900;
type U = { name: string; side: string; speed: number; g: number; state: string };
type F = { us: U[]; queue: string[]; acting: string; menu: string };
function sim(): F[] { const out: F[] = [];
  const us: U[] = [{ name: "hero A", side: "party", speed: 30, g: 0.3, state: "charge" }, { name: "hero B", side: "party", speed: 18, g: 0.1, state: "charge" }, { name: "imp", side: "enemy", speed: 40, g: 0.45, state: "charge" }, { name: "ogre", side: "enemy", speed: 12, g: 0.2, state: "charge" }];
  const ready: string[] = []; const queue: string[] = []; let acting = "", left = 0, menu = "";
  for (let f = 0; f < N; f++) {
    if (acting) { left--; if (left <= 0) { const u = us.find((q) => q.name === acting)!; u.state = "charge"; u.g = 0; acting = ""; } }
    for (const u of us) { if (u.state !== "charge") continue; u.g = Math.min(1, u.g + (u.speed + 20) / 9000 * 2.2); if (u.g < 1) continue;
      if (u.side === "party") { u.state = "ready"; ready.push(u.name); } else { u.state = "queued"; queue.push(u.name); } }
    if (!acting && queue.length) { acting = queue.shift()!; left = 40; us.find((q) => q.name === acting)!.state = "acting"; }
    if (menu) { left -= 0; }
    if (!menu && ready.length) menu = ready[0];
    if (menu && f % 70 === 0) { const u = us.find((q) => q.name === menu)!; ready.shift(); queue.push(u.name); u.state = "queued"; menu = ready.length ? ready[0] : ""; }
    out.push({ us: us.map((u) => ({ ...u })), queue: queue.slice(), acting, menu }); }
  return out; }
const frames = sim();
export default define<typeof frames>({ domain: "gameplay", seed: 9, params: { divisor: 9000 }, illustrative: false, animated: true, seconds: 12,
  alt: "Four combatants, two heroes and two enemies, each with a gauge that fills over time at a rate set by its speed. When a hero's gauge fills it joins a ready list and waits for a command; when an enemy's fills it queues an action. On the right, the shared action queue plays one action at a time, and the acting combatant's gauge empties when its action ends.",
  setup: () => frames,
  draw(g, s) { backdrop(g, "gameplay", false); const { ctx } = g; const p = pal("gameplay"); const fi = Math.floor(g.t * s.length) % s.length; const f = s[fi];
    f.us.forEach((u, i) => { const y = 60 + i * 64; ctx.fillStyle = u.side === "party" ? css(p.A) : css(p.B); rrect(ctx, 30, y, 34, 40, 6); ctx.fill();
      tag(g, u.name + "  speed " + u.speed, 76, y + 12, { size: 10 });
      ctx.fillStyle = "#0c131b"; ctx.fillRect(76, y + 20, 300, 14); ctx.fillStyle = u.state === "ready" ? "#ffe08a" : u.side === "party" ? css(p.A) : css(p.B); ctx.fillRect(76, y + 20, 300 * u.g, 14);
      ctx.strokeStyle = "rgba(255,255,255,0.3)"; ctx.strokeRect(76, y + 20, 300, 14);
      tag(g, u.state, 384, y + 31, { size: 9, color: u.state === "charge" ? MUTED : INK }); });
    const rx = 450; tag(g, "action queue", rx, 62, { size: 11 });
    const items = (f.acting ? [f.acting + " (acting)"] : []).concat(f.queue);
    items.forEach((q, i) => { ctx.fillStyle = i === 0 && f.acting ? css(p.B, 0.35) : "rgba(255,255,255,0.08)"; rrect(ctx, rx, 76 + i * 34, 160, 26, 6); ctx.fill(); tag(g, q, rx + 10, 93 + i * 34, { size: 10 }); });
    if (!items.length) tag(g, "empty", rx, 92, { size: 10, color: MUTED });
    tag(g, f.menu ? "menu open for " + f.menu : "no menu", rx, 300, { size: 10, color: p.a });
    vignette(g, 0.25); tag(g, "Active-time battle: gauges fill in real time, actions play one at a time", 16, 24, { maxW: 610, color: INK }); } });
