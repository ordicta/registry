import { define, backdrop, tag, vignette, pal, rng } from "../../../packages/visuals/src/kit.ts";
// Hierarchical timing wheel after tokio (tokio/src/runtime/time/wheel, MIT), drawn as three concentric rings of 16 slots
// (4 bits per level). 60 seeded timers are filed with tokio's rule (highest differing bit of now XOR deadline, slot = digit),
// then the wheel is advanced to tick 37 so some timers have fired and some have cascaded to inner rings.
type S = Record<string, never>;
const BITS = 4, SL = 16, LV = 3, MAX = 1 << (BITS * LV);
const levelFor = (now: number, when: number) => { const m = (now ^ when) | (SL - 1); return m >= MAX ? LV - 1 : Math.floor(Math.floor(Math.log2(m)) / BITS); };
const slotFor = (when: number, l: number) => (when >> (l * BITS)) % SL;
export default define<S>({ domain: "engine", seed: 7, params: { levels: 3, slots: 16, timers: 60, now: 37 }, illustrative: true, animated: false,
  alt: "Three concentric rings, each split into sixteen slots, on a dark background. The inner ring is level 0 with one tick per slot, the middle ring level 1 with sixteen ticks per slot, and the outer ring level 2 with 256 ticks per slot. Glowing dots in the slots are pending timers, more of them on the outer rings. A bright hand points at the current slot of each ring. Labels give the current tick, how many timers have fired and how many have dropped to an inner ring.",
  setup: () => ({}),
  draw(g) { backdrop(g, "engine", false); const p = pal("engine"); const { ctx } = g; const r = rng(7); let now = 0, fired = 0, cas = 0; const wheel: number[][][] = Array.from({ length: LV }, () => Array.from({ length: SL }, () => [] as number[]));
    const add = (w: number) => { const l = levelFor(now, w); wheel[l][slotFor(w, l)].push(w); };
    for (let i = 0; i < 60; i++) add(1 + Math.floor(r() ** 1.5 * 1500));
    while (now < 37) { now++; for (let l = LV - 1; l >= 0; l--) { if (now % (1 << (BITS * l))) continue; const s = slotFor(now, l); const list = wheel[l][s]; wheel[l][s] = []; for (const w of list) { if (w <= now) fired++; else { add(w); cas++; } } } }
    const cx = 250, cy = 190; const R = [[52, 92], [100, 132], [140, 170]];
    for (let l = 0; l < LV; l++) { const [r0, r1] = R[l]; for (let s = 0; s < SL; s++) { const a0 = (s / SL) * Math.PI * 2 - Math.PI / 2, a1 = ((s + 1) / SL) * Math.PI * 2 - Math.PI / 2; const cur = s === slotFor(now, l);
      ctx.beginPath(); ctx.arc(cx, cy, r1, a0 + 0.01, a1 - 0.01); ctx.arc(cx, cy, r0, a1 - 0.01, a0 + 0.01, true); ctx.closePath(); ctx.fillStyle = cur ? "rgba(251,191,36,0.22)" : "rgba(129,140,248," + (0.07 + 0.05 * l) + ")"; ctx.fill(); ctx.strokeStyle = cur ? p.b : "rgba(211,215,255,0.18)"; ctx.lineWidth = cur ? 1.6 : 1; ctx.stroke();
      wheel[l][s].forEach((_, i) => { const am = a0 + ((i % 3) + 0.5) * ((a1 - a0) / 3), rr = r0 + 8 + Math.floor(i / 3) * 9; if (rr > r1 - 4) return; ctx.save(); ctx.shadowColor = p.glow; ctx.shadowBlur = 6; ctx.fillStyle = p.glow; ctx.beginPath(); ctx.arc(cx + Math.cos(am) * rr, cy + Math.sin(am) * rr, 2.6, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }); } }
    ctx.strokeStyle = p.b; ctx.lineWidth = 2; const ah = ((now % SL) + 0.5) / SL * Math.PI * 2 - Math.PI / 2; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ah) * 176, cy + Math.sin(ah) * 176); ctx.stroke();
    tag(g, "level 0: 1 tick per slot", 450, 120, { size: 11 }); tag(g, "level 1: 16 ticks per slot", 450, 150, { size: 11 }); tag(g, "level 2: 256 ticks per slot", 450, 180, { size: 11 });
    tag(g, "tick " + now + ": " + fired + " fired, " + cas + " cascaded", 450, 230, { size: 11, color: p.b });
    vignette(g, 0.2); tag(g, "Hierarchical timing wheel: 60 timers on three rings", 16, 18, { maxW: 460, color: p.glow }); } });
