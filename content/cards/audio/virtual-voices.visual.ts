import { define, backdrop, tag, vignette, pal, rng, dot } from "../../../packages/visuals/src/kit.ts";
// Virtual voice selection with SoLoud's rules (src/core/soloud.cpp calcActiveVoices_internal, Zlib): 60 seeded sound sources
// around a listener, overall volume = set volume x linear distance fall-off; the must-tick voice goes first, then the loudest
// fill a budget of 12; voices below 0.001 are inaudible. Mixed voices are drawn filled with a glow, virtual ones as rings.
type V = { x: number; y: number; ov: number; on: boolean; tick: boolean };
export default define<V[]>({ domain: "audio", seed: 12, params: { sources: 60, budget: 12, maxDistance: 1.2 }, illustrative: true, animated: false,
  alt: "A dark field with a small cross in the middle for the listener and about sixty circles scattered around it, larger when louder. Twelve of them, mostly the big ones close to the cross plus one orange circle, are filled and glowing: these are the voices being mixed. The rest are thin rings, playing but silent in the mix, and a few faint dots beyond the outer ring are inaudible.",
  setup: () => { const r = rng(12); const v: V[] = []; for (let i = 0; i < 60; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * 1.35; const vol = 0.2 + r() * 0.8; v.push({ x: Math.cos(a) * d, y: Math.sin(a) * d * 0.62, ov: vol * Math.max(0, 1 - d / 1.2), on: false, tick: i === 7 }); }
    const cand = v.map((_, i) => i).filter((i) => v[i].ov >= 0.001 || v[i].tick); const must = cand.filter((i) => v[i].tick), rest = cand.filter((i) => !v[i].tick).sort((a, b) => v[b].ov - v[a].ov); for (const i of [...must, ...rest].slice(0, 12)) v[i].on = true; return v; },
  draw(g, v) { backdrop(g, "audio", true); const p = pal("audio"); const { ctx } = g; const cx = 320, cy = 192, sc = 210;
    ctx.strokeStyle = "rgba(255,255,255,0.12)"; ctx.setLineDash([4, 5]); ctx.beginPath(); ctx.ellipse(cx, cy, 1.2 * sc, 1.2 * sc * 0.62, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    for (const s of v) { const x = cx + s.x * sc, y = cy + s.y * sc, r = 3 + s.ov * 16; const col = s.tick ? "#ffb454" : p.glow; if (s.on) dot(ctx, x, y, r, col, 14); else if (s.ov >= 0.001) { ctx.strokeStyle = "rgba(200,210,230,0.45)"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); } else dot(ctx, x, y, 1.5, "rgba(200,210,230,0.25)"); }
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - 8, cy); ctx.lineTo(cx + 8, cy); ctx.moveTo(cx, cy - 8); ctx.lineTo(cx, cy + 8); ctx.stroke();
    vignette(g, 0.25); tag(g, "Virtual voices: 60 playing, the loudest 12 mixed", 16, 18, { maxW: 440, color: p.glow }); tag(g, "filled = mixed, ring = virtual", 624, 344, { align: "right", size: 10 }); tag(g, "must tick", 16, 344, { size: 10, color: "#ffb454" }); } });
