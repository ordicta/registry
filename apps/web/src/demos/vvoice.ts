import { run, C, text, slider, rng, type Demo } from "./kit.ts";
// Virtual voices following SoLoud's rules (src/core/soloud.cpp, soloud_core_getters.cpp, soloud_core_3d.cpp; Zlib). Sound
// sources move around a listener; overall volume = set volume x a linear distance fall-off. Below 0.001 a voice is flagged
// inaudible (one-shots are killed then). Each frame the active list is rebuilt: must-tick voices first, then the loudest up
// to the budget. One-shot shots start every few frames; when all virtual slots are full, the unprotected voice with the
// lowest play index (the oldest) is stopped and its slot reused. The whole run is simulated up front so scrubbing is exact.
const N = 300, SLOTS = 24, MAXD = 1.15;
type V = { x: number; y: number; vx: number; vy: number; vol: number; idx: number; shot: boolean; prot: boolean; tick: boolean; life: number };
type F = { v: (V & { ov: number })[]; active: Set<number>; stolen: number; killed: number };
function simulate(budget: number) { const r = rng(9); const slots: (V | null)[] = new Array(SLOTS).fill(null); let play = 0, stolen = 0, killed = 0; const out: F[] = [];
  const start = (v: Omit<V, "idx">) => { let s = slots.indexOf(null); if (s < 0) { let lo = Infinity; for (let i = 0; i < SLOTS; i++) { const q = slots[i]!; if (!q.prot && q.idx < lo) { lo = q.idx; s = i; } } if (s < 0) return; stolen++; } slots[s] = { ...v, idx: play++ }; };
  start({ x: 0.15, y: -0.1, vx: 0, vy: 0, vol: 0.5, shot: false, prot: true, tick: true, life: 1e9 }); // music: protected and must tick
  for (let i = 0; i < 12; i++) { const a = r() * 6.283, s = 0.003 + r() * 0.004; start({ x: (r() * 2 - 1) * 0.9, y: (r() * 2 - 1) * 0.9, vx: Math.cos(a) * s, vy: Math.sin(a) * s, vol: 0.3 + r() * 0.6, shot: false, prot: false, tick: false, life: 1e9 }); }
  for (let k = 0; k < N; k++) {
    if (k % 4 === 0) start({ x: (r() * 2 - 1) * 1.1, y: (r() * 2 - 1) * 1.1, vx: 0, vy: 0, vol: 0.4 + r() * 0.6, shot: true, prot: false, tick: false, life: 30 + Math.floor(r() * 40) });
    for (let i = 0; i < SLOTS; i++) { const v = slots[i]; if (!v) continue; v.x += v.vx; v.y += v.vy; if (Math.abs(v.x) > 1.1) v.vx *= -1; if (Math.abs(v.y) > 1.1) v.vy *= -1; if (--v.life <= 0) slots[i] = null; }
    const fr: F = { v: [], active: new Set(), stolen, killed };
    const cand: number[] = []; const ov = new Array(SLOTS).fill(0);
    for (let i = 0; i < SLOTS; i++) { const v = slots[i]; if (!v) continue; const dist = Math.hypot(v.x, v.y); ov[i] = v.vol * Math.max(0, 1 - dist / MAXD); if (ov[i] < 0.001 && v.shot) { slots[i] = null; killed++; continue; } if (ov[i] >= 0.001 || v.tick) cand.push(i); }
    const must = cand.filter((i) => slots[i]!.tick), rest = cand.filter((i) => !slots[i]!.tick).sort((a, b) => ov[b] - ov[a]);
    for (const i of [...must, ...rest].slice(0, budget)) fr.active.add(i);
    for (let i = 0; i < SLOTS; i++) { const v = slots[i]; fr.v.push(v ? { ...v, ov: ov[i] } : (null as any)); }
    fr.stolen = stolen; fr.killed = killed; out.push(fr); }
  return out; }
export default (el: HTMLElement, animated: boolean) => {
  let budget = 6, S = simulate(budget);
  const d: Demo = { frames: N, fps: 30, aspect: 0.86, caption: "Virtual voices around a listener (the cross). Every circle is a playing sound with a slot in a table of 24 virtual voices; its size is its volume after distance. Filled circles are the ones actually mixed this frame: the must-tick music voice first, then the loudest others up to the budget. Hollow circles are playing but not mixed. Short gunshots start every few frames; when the table is full the oldest unprotected voice is stolen, and shots that fall silent are killed. The strip below shows each slot: bright when mixed. Change the budget to see how many sounds get mixed.",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const F = S[k]; const fh = h - 46, cx = w / 2, cy = 20 + fh / 2, sc = Math.min(w, fh) / 2.4;
      ctx.strokeStyle = c.line; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, MAXD * sc, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.moveTo(cx - 7, cy); ctx.lineTo(cx + 7, cy); ctx.moveTo(cx, cy - 7); ctx.lineTo(cx, cy + 7); ctx.strokeStyle = c.ink; ctx.stroke();
      let na = 0, nv = 0; F.v.forEach((v, i) => { if (!v) return; nv++; const on = F.active.has(i); if (on) na++; const rad = 3 + v.ov * 12; const col = v.tick ? c.a2 : v.shot ? c.a3 : c.a1; ctx.beginPath(); ctx.arc(cx + v.x * sc, cy + v.y * sc, rad, 0, Math.PI * 2); if (on) { ctx.fillStyle = col; ctx.fill(); } else { ctx.strokeStyle = col; ctx.lineWidth = 1.2; ctx.stroke(); } });
      text(ctx, "playing " + nv + " / " + SLOTS + " slots, mixed " + na + " (budget " + budget + "), stolen " + F.stolen + ", killed " + F.killed, 8, 14, c.ink, 11);
      const sw = (w - 16) / SLOTS; F.v.forEach((v, i) => { ctx.fillStyle = !v ? c.line : F.active.has(i) ? (v.tick ? c.a2 : v.shot ? c.a3 : c.a1) : c.mut; ctx.globalAlpha = !v ? 0.5 : F.active.has(i) ? 1 : 0.35; ctx.fillRect(8 + i * sw + 1, h - 22, sw - 2, 12); }); ctx.globalAlpha = 1;
      text(ctx, "slots (bright = mixed; orange music, purple shots, blue loops)", 8, h - 27, c.mut, 10); },
    extra(bar, refresh) { slider(bar, "budget", 2, 16, 1, budget, (v) => { budget = v; S = simulate(budget); refresh(); }); } };
  return run(el, d, animated);
};
