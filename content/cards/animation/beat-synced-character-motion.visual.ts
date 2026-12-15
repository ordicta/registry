import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
// Four characters on a beat grid: anticipation before the beat, squash on it, then bounce, sway or hop; a hit accent and a miss stumble.
const BEAT = 0.6;
function pose(ph: number, down: boolean) { // ph 0..1 within beat
  const anti = ph > 0.7 ? Math.sin((ph - 0.7) / 0.3 * Math.PI) : 0;
  const sq = ph < 0.25 ? 1 - ph / 0.25 : 0;
  const ret = ph >= 0.25 && ph <= 0.7 ? Math.sin((ph - 0.25) / 0.45 * Math.PI) : 0;
  return { anti, sq: sq * (down ? 1.5 : 1), ret };
}
function guy(ctx: any, x: number, y: number, col: string, sx: number, sy: number, lean: number, lift: number) {
  ctx.save(); ctx.translate(x, y - lift); ctx.rotate(lean); ctx.scale(sx, sy);
  ctx.fillStyle = col; rrect(ctx, -14, -40, 28, 40, 8); ctx.fill(); ctx.beginPath(); ctx.arc(0, -52, 12, 0, 7); ctx.fill();
  ctx.fillStyle = "#0d141e"; ctx.fillRect(-6, -55, 3, 3); ctx.fillRect(3, -55, 3, 3); ctx.restore(); }
export default define<null>({ domain: "animation", seed: 4, params: { bpm: 100 }, illustrative: true, animated: true, seconds: 9.6, stillAt: 0.5,
  alt: "Four characters standing on a floor with a row of beat markers below that light up in time. Just before each beat the characters lean back and rise, on the beat they squash, deeper on the first beat of each bar, and afterwards they bounce, sway or hop back. A green accent flash appears when a beat is hit, and later one character lurches sideways in a stumble after a miss.",
  setup: () => null,
  draw(g) { const T = g.t * 9.6; backdrop(g, "animation", false); const { ctx } = g;
    const t = T, b = t / BEAT, bi = Math.floor(b), ph = b - bi; const bar = bi % 4 === 0;
    ctx.fillStyle = "#1c2433"; ctx.fillRect(0, 262, 640, 98);
    const miss = t > 5.4 && t < 6.8; const hitT = t > 2.4 && t < 4.8;
    const xs = [110, 250, 390, 530], cols = ["#7fd1ff", "#ffd27a", "#9be28a", "#f29ad0"], styles = ["bounce", "sway", "hop", "bounce"];
    for (let i = 0; i < 4; i++) { const p = pose(ph, bar);
      let lean = -0.12 * p.anti, lift = 8 * p.anti; let sx = 1 + 0.22 * p.sq, sy = 1 - 0.22 * p.sq;
      if (styles[i] === "bounce") lift += 10 * p.ret; if (styles[i] === "hop") lift += 26 * p.ret;
      if (styles[i] === "sway") lean += 0.18 * Math.sin(b * Math.PI) ;
      if (hitT && ph < 0.3) { sx += 0.08; lift += 6; }
      if (miss && i === 1) { const m = (t - 5.4) / 1.4; lean += 0.45 * Math.sin(m * Math.PI * 2) * (1 - m); }
      ctx.fillStyle = "rgba(0,0,0,0.35)"; ctx.beginPath(); ctx.ellipse(xs[i], 264, 20 - lift * 0.2, 5, 0, 0, 7); ctx.fill();
      guy(ctx, xs[i], 262, cols[i], sx, sy, lean, lift);
      ctx.fillStyle = MUTED; ctx.font = "11px sans-serif"; ctx.textAlign = "center"; ctx.fillText(styles[i], xs[i], 290); ctx.textAlign = "left"; }
    for (let k = 0; k < 16; k++) { const x = 80 + k * 32; const on = k === bi % 16; ctx.fillStyle = on ? (k % 4 === 0 ? "#ffd27a" : "#eaf1f8") : "#33405a"; ctx.beginPath(); ctx.arc(x, 322, on ? 7 : 4, 0, 7); ctx.fill(); }
    if (hitT && ph < 0.35) tag(g, bi % 3 === 0 ? "perfect" : "good", 300, 70, { size: 13, color: "#9be28a" });
    if (miss) tag(g, "miss: stumble", 210, 110, { size: 12, color: "#ff8a7a" });
    tag(g, bar ? "bar start: deeper squash" : "beat " + (bi % 4 + 1), 470, 70, { size: 11, color: MUTED });
    vignette(g, 0.25); tag(g, "Beat-synced motion: anticipate, squash on the beat, bounce back", 16, 24, { maxW: 610, color: INK }); } });
