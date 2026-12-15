import { define, backdrop, vignette, tag, pal, css, rrect, dot, line, arrow, INK, MUTED, rng } from "../../../packages/visuals/src/kit.ts";
// Forecast panels for attacker and defender as the cursor hovers candidate targets with different outcomes.
type F = { name: string; hp: number; max: number; after: number; dmg: number; hit: number; crit: number; counter?: string };
const cases: { att: F; def: F; label: string }[] = [
  { att: { name: "Knight", hp: 26, max: 30, after: 26, dmg: 0, hit: 0, crit: 0 }, def: { name: "Raider", hp: 22, max: 24, after: 11, dmg: 11, hit: 84, crit: 6, counter: "counter: 5 dmg, 62%" }, label: "in range: trade" },
  { att: { name: "Knight", hp: 26, max: 30, after: 22, dmg: 0, hit: 0, crit: 0, counter: "counter: 4 dmg, 70%" }, def: { name: "Archer", hp: 18, max: 18, after: 0, dmg: 18, hit: 91, crit: 12 }, label: "lethal: target falls" },
  { att: { name: "Knight", hp: 26, max: 30, after: 26, dmg: 0, hit: 0, crit: 0 }, def: { name: "Mage", hp: 16, max: 20, after: 9, dmg: 7, hit: 55, crit: 3, counter: "no counter: out of range" }, label: "low hit chance" }];
function panel(g: any, x: number, y: number, w: number, f: F, right: boolean, hpShown: number) {
  const { ctx } = g; ctx.fillStyle = "rgba(14,12,26,0.92)"; rrect(ctx, x, y, w, 170, 10); ctx.fill(); ctx.strokeStyle = right ? "#c0525e" : "#4f86d6"; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = "#f1e9dc"; ctx.font = "bold 15px sans-serif"; ctx.textAlign = right ? "right" : "left"; ctx.textBaseline = "alphabetic"; ctx.fillText(f.name, right ? x + w - 14 : x + 14, y + 26);
  const bx = x + 14, bw = w - 28, by = y + 42;
  ctx.fillStyle = "#2a2438"; rrect(ctx, bx, by, bw, 14, 4); ctx.fill();
  ctx.fillStyle = "#5a4f6e"; ctx.fillRect(bx, by, bw * f.hp / f.max, 14);
  ctx.fillStyle = f.after === 0 ? "#ff5a5a" : (right ? "#e0685a" : "#58b6ff"); ctx.fillRect(bx, by, bw * hpShown / f.max, 14);
  ctx.fillStyle = "#d8d0e6"; ctx.font = "12px sans-serif"; ctx.textAlign = "left";
  ctx.fillText("HP " + f.hp + " → " + Math.round(hpShown), bx, by + 32);
  if (f.dmg) ctx.fillText("damage " + f.dmg, bx, by + 52);
  if (f.hit) ctx.fillText("hit " + f.hit + "%   crit " + f.crit + "%", bx, by + 72);
  if (f.counter) { ctx.fillStyle = "#ffd25a"; ctx.fillText(f.counter, bx, by + 94); }
}
export default define<null>({ domain: "ui", seed: 3, params: { targets: 3 }, illustrative: true, animated: true, seconds: 9,
  alt: "A tactics grid in the middle with the attacking knight and three enemy units. As the cursor moves between enemies, forecast panels on the left for the attacker and on the right for the target show health bars draining to the predicted health, damage, hit and critical chances, and whether the target can counter.",
  setup: () => null,
  draw(g) { backdrop(g, "ui", false); const { ctx } = g; const p = pal("ui");
    const k = Math.floor(g.t / 3) % 3, f = (g.t % 3) / 3; const c = cases[k];
    const s = 30, ox = 242, oy = 92;
    for (let y = 0; y < 6; y++) for (let x = 0; x < 5; x++) { ctx.fillStyle = (x + y) & 1 ? "#26203a" : "#2d2644"; ctx.fillRect(ox + x * s, oy + y * s, s - 1, s - 1); }
    const enemies: [number, number][] = [[3, 3], [1, 1], [3, 0]];
    const tgt = enemies[k];
    ctx.fillStyle = "rgba(255,210,90,0.35)"; ctx.fillRect(ox + tgt[0] * s, oy + tgt[1] * s, s - 1, s - 1);
    ctx.strokeStyle = "#ffd25a"; ctx.lineWidth = 2; ctx.strokeRect(ox + tgt[0] * s, oy + tgt[1] * s, s - 1, s - 1);
    dot(ctx, ox + 1.5 * s, oy + 3.5 * s, 10, "#4f86d6"); 
    enemies.forEach((e, i) => dot(ctx, ox + (e[0] + 0.5) * s, oy + (e[1] + 0.5) * s, 10, i === k ? "#ff7a70" : "#a0464f"));
    const ease = Math.min(1, f / 0.5); const sm = ease * ease * (3 - 2 * ease);
    panel(g, 14, 100, 212, c.att, false, c.att.hp + (c.att.after - c.att.hp) * sm);
    panel(g, 414, 100, 212, c.def, true, c.def.hp + (c.def.after - c.def.hp) * sm);
    tag(g, "attacker", 14, 92, { size: 9, color: "#7fb0ff" }); tag(g, "target", 414, 92, { size: 9, color: "#ff8a80" });
    tag(g, c.label, ox, oy + 6 * s + 24, { size: 10, color: p.a });
    vignette(g, 0.25); tag(g, "Combat forecast: outcome shown before confirming", 16, 24, { maxW: 610, color: INK }); } });
