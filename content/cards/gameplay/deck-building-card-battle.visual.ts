import { define, backdrop, vignette, tag, pal, css, glowLine, dot, rrect, INK, MUTED } from "../../../packages/visuals/src/kit.ts";
// Card battle turn: draw 5, energy 3, play cards, enemies show intents, then enemies act.
const N = 600;
export default define<null>({ domain: "gameplay", seed: 3, params: { hand: 5, energy: 3 }, illustrative: false, animated: true, seconds: 12,
  alt: "A card battle. At the top two enemies each show an intent icon and number for their next move. Below, the hero has a hand of five cards and three energy; cards light up while affordable, and playing one spends energy and lowers an enemy's health, with block shown as a shield. A turn strip at the bottom shows the order: draw and refill energy, player plays, discard, enemies act out their shown intents, new intents.",
  setup: () => null,
  draw(g) { backdrop(g, "gameplay", false); const { ctx } = g; const p = pal("gameplay"); const t = (g.t * 2) % 1; const phase = t;
    const intents = [["attack", 8], ["block", 6]];
    intents.forEach(([k, n], i) => { const x = 150 + i * 200, y = 110; ctx.fillStyle = css(p.B, 0.9); rrect(ctx, x - 26, y - 20, 52, 70, 8); ctx.fill();
      ctx.fillStyle = "#1a2230"; rrect(ctx, x - 30, y - 52, 60, 24, 6); ctx.fill(); tag(g, (k === "attack" ? "attack " : "block ") + n, x, y - 35, { size: 9, align: "center", color: "#ffd9a0" });
      const hp = i === 0 ? (phase > 0.3 ? 14 : 22) : (phase > 0.45 ? 9 : 18); ctx.fillStyle = "#0c131b"; ctx.fillRect(x - 30, y + 56, 60, 6); ctx.fillStyle = "#e2544a"; ctx.fillRect(x - 30, y + 56, 60 * hp / 24, 6); });
    ctx.fillStyle = css(p.A); rrect(ctx, 30, 150, 40, 60, 6); ctx.fill(); tag(g, "hero", 50, 226, { size: 9, align: "center" });
    const played = phase > 0.3 ? (phase > 0.45 ? 2 : 1) : 0; const energy = 3 - played - (played === 2 ? 0 : 0);
    dot(ctx, 50, 262, 16, "#ffd166"); tag(g, String(Math.max(0, energy)), 50, 267, { size: 12, align: "center", color: "#1a1200" });
    const cards = [["strike", 1], ["guard", 1], ["heavy", 2], ["strike", 1], ["focus", 0]];
    cards.forEach(([n, c], i) => { const x = 110 + i * 100, y = 236 - (i === played && phase > 0.25 && phase < 0.5 ? 14 : 0); const used = i < played && i < 2;
      ctx.fillStyle = used ? "rgba(255,255,255,0.06)" : (c as number) <= energy + (used ? 9 : 0) ? "#26384e" : "#1a2230"; rrect(ctx, x, y, 84, 70, 6); ctx.fill(); ctx.strokeStyle = used ? "rgba(255,255,255,0.15)" : css(p.A, 0.8); ctx.stroke();
      tag(g, String(n), x + 42, y + 36, { size: 10, align: "center", color: used ? MUTED : INK }); tag(g, "cost " + c, x + 42, y + 58, { size: 9, align: "center", color: MUTED }); });
    const steps = ["draw 5, energy 3", "play cards", "discard hand", "enemies act on intents", "new intents"];
    const si = phase < 0.15 ? 0 : phase < 0.55 ? 1 : phase < 0.65 ? 2 : phase < 0.9 ? 3 : 4;
    steps.forEach((s, i) => { const x = 24 + i * 122; ctx.fillStyle = i === si ? css(p.B, 0.5) : "rgba(255,255,255,0.07)"; rrect(ctx, x, 322, 114, 24, 6); ctx.fill(); tag(g, s, x + 57, 338, { size: 9, align: "center" }); });
    vignette(g, 0.25); tag(g, "Card battle: a hand and energy each turn, enemies show their next move", 16, 24, { maxW: 610, color: INK }); } });
