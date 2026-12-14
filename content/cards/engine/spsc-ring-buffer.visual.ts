import { define, backdrop, tag, vignette, pal, glowLine } from "../../../packages/visuals/src/kit.ts";
// A single-producer single-consumer ring (rigtorp/SPSCQueue rules: capacity + 1 slots, cached peer indices reloaded
// only when the cache says full or empty) stepped for 600 ticks: a bursty producer and a steady consumer. The ring
// shows the state at tick 470 (marked); the timeline below traces how many items were queued each tick, with ticks where the
// producer reloaded the read index (amber) and the consumer reloaded the write index (violet) marked underneath.
interface S { occ: number[]; rp: number[]; rc: number[]; slots: (number | null)[]; w: number; r: number; cap: number; pushes: number; pops: number; reloads: number; drops: number }
const CAP = 15, T = 600, SNAP = 470;
export default define<S>({ domain: "engine", seed: 4, params: { capacity: CAP, ticks: T }, illustrative: true, animated: false,
  alt: "Left, a ring of 16 slots as it stood at tick 470, with lit indigo slots holding numbered items between an amber write arrow and a violet read arrow, and one slot always empty. Right, a timeline over 600 ticks, with that tick marked, of how many items were waiting: sawtooth peaks when the producer pushes a burst, falling as the consumer drains them, flattening at the full capacity of 15 during the biggest bursts. Thin amber and violet ticks beneath mark the ticks when either side had to reload the other's index; a label compares those reloads with the total pushes and pops.",
  setup: (rand) => { const cap = CAP + 1; let w = 0, r = 0, wc = 0, rc = 0, id = 0, pushes = 0, pops = 0, drops = 0; const slots: (number | null)[] = new Array(cap).fill(null); const occ: number[] = [], RP: number[] = [], RC: number[] = []; let snap = { slots: slots.slice(), w, r };
    for (let t = 0; t < T; t++) { let rpT = 0, rcT = 0; const burst = t % 150 < 40 ? (rand() < 0.8 ? 1 : 0) : rand() < 0.12 ? 1 : 0;
      for (let b = 0; b < burst; b++) { let n = w + 1; if (n === cap) n = 0; let full = false; if (n === rc) { rc = r; rpT = 1; if (n === rc) full = true; } if (full) { drops++; continue; } slots[w] = ++id; w = n; pushes++; }
      if (t % 3 === 0) { let empty = false; if (r === wc) { wc = w; rcT = 1; if (wc === r) empty = true; } if (!empty) { slots[r] = null; r = r + 1 === cap ? 0 : r + 1; pops++; } }
      occ.push((w - r + cap) % cap); RP.push(rpT); RC.push(rcT); if (t === SNAP) snap = { slots: slots.slice(), w, r }; }
    return { occ, rp: RP, rc: RC, slots: snap.slots, w: snap.w, r: snap.r, cap, pushes, pops, reloads: RP.reduce((a, b) => a + b, 0) + RC.reduce((a, b) => a + b, 0), drops }; },
  draw(g, s) { backdrop(g, "engine"); const { ctx } = g; const p = pal("engine"); const cx = 128, cy = 190, R = 92;
    for (let i = 0; i < s.cap; i++) { const a0 = (i / s.cap) * Math.PI * 2 - Math.PI / 2, a1 = ((i + 1) / s.cap) * Math.PI * 2 - Math.PI / 2; ctx.beginPath(); ctx.arc(cx, cy, R, a0 + 0.03, a1 - 0.03); ctx.arc(cx, cy, R * 0.6, a1 - 0.03, a0 + 0.03, true); ctx.closePath(); ctx.fillStyle = s.slots[i] !== null ? "rgba(129,140,248,0.55)" : "rgba(17,20,58,0.85)"; ctx.fill(); ctx.strokeStyle = "rgba(211,215,255,0.35)"; ctx.lineWidth = 1; ctx.stroke(); const am = (a0 + a1) / 2; if (s.slots[i] !== null) { ctx.fillStyle = "#eef0ff"; ctx.font = "600 10px ui-sans-serif, system-ui"; ctx.textAlign = "center"; ctx.fillText(String(s.slots[i]), cx + Math.cos(am) * R * 0.8, cy + Math.sin(am) * R * 0.8 + 4); ctx.textAlign = "left"; } }
    const arrow = (i: number, col: string, out: boolean) => { const a = (i / s.cap) * Math.PI * 2 - Math.PI / 2, r0 = out ? R + 3 : R * 0.6 - 3, r1 = out ? R + 22 : R * 0.6 - 22; glowLine(ctx, [[cx + Math.cos(a) * r1, cy + Math.sin(a) * r1], [cx + Math.cos(a) * r0, cy + Math.sin(a) * r0]], col, 3, 8); };
    arrow(s.w, "#fbbf24", true); arrow(s.r, "#c4b5fd", false);
    const gx = 262, gw = 356, gy = 80, gh = 180; ctx.strokeStyle = "rgba(255,255,255,0.14)"; ctx.strokeRect(gx, gy, gw, gh); ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(gx, gy + 8); ctx.lineTo(gx + gw, gy + 8); ctx.stroke(); ctx.setLineDash([]);
    { const sx = gx + (SNAP / (T - 1)) * gw; ctx.strokeStyle = "rgba(255,255,255,0.25)"; ctx.beginPath(); ctx.moveTo(sx, gy); ctx.lineTo(sx, gy + gh); ctx.stroke(); }
    glowLine(ctx, s.occ.map((o, t) => [gx + (t / (T - 1)) * gw, gy + gh - (o / CAP) * (gh - 8)] as [number, number]), p.a, 1.6, 6);
    for (let t = 0; t < T; t++) { const x = gx + (t / (T - 1)) * gw; if (s.rp[t]) { ctx.fillStyle = "#fbbf24"; ctx.fillRect(x, gy + gh + 8, 1, 10); } if (s.rc[t]) { ctx.fillStyle = "#c4b5fd"; ctx.fillRect(x, gy + gh + 22, 1, 10); } }
    vignette(g, 0.25); tag(g, "SPSC ring: one writer, one reader, no locks, one slot always empty", 16, 26, { maxW: 600 });
    tag(g, "items waiting over 600 ticks (dashed line = full)", gx + gw / 2, gy - 12, { align: "center", size: 10, maxW: 340 });
    tag(g, s.pushes + " pushes, " + s.pops + " pops, " + s.reloads + " reloads of the other side's index, " + s.drops + " dropped when full", 320, 334, { align: "center", size: 10, maxW: 600 }); } });
