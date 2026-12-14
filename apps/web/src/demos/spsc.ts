import { run, C, text, type Demo } from "./kit.ts";
// Single-producer single-consumer ring, as in rigtorp/SPSCQueue (MIT): capacity + 1 slots so read == write means
// empty; the producer keeps a cached copy of the read index and reloads the shared one (an acquire load) only when the
// cache says full; the consumer does the same with the write index when its cache says empty. The demo steps a bursty
// producer (a game thread posting sound events) and a steady consumer (the audio callback) and counts those reloads.
export interface Q { cap: number; w: number; r: number; wc: number; rc: number; slots: (number | null)[]; reloadsP: number; reloadsC: number; pushes: number; pops: number; fails: number }
export const make = (capacity: number): Q => ({ cap: capacity + 1, w: 0, r: 0, wc: 0, rc: 0, slots: new Array(capacity + 1).fill(null), reloadsP: 0, reloadsC: 0, pushes: 0, pops: 0, fails: 0 });
export function tryPush(q: Q, v: number) { let n = q.w + 1; if (n === q.cap) n = 0; if (n === q.rc) { q.rc = q.r; q.reloadsP++; if (n === q.rc) { q.fails++; return false; } } q.slots[q.w] = v; q.w = n; q.pushes++; return true; }
export function tryPop(q: Q) { if (q.r === q.wc) { q.wc = q.w; q.reloadsC++; if (q.wc === q.r) return null; } const v = q.slots[q.r]; q.slots[q.r] = null; let n = q.r + 1; if (n === q.cap) n = 0; q.r = n; q.pops++; return v; }
export default (el: HTMLElement, animated: boolean) => {
  const F = 480, CAP = 11; const states: { q: Q; ev: string }[] = [];
  { const q = make(CAP); let id = 0; for (let k = 0; k < F; k++) { let ev = ""; const burst = (k % 120) < 24 && k % 2 === 0; if (burst || k % 9 === 0) { const ok = tryPush(q, ++id); ev = ok ? "push #" + id : "full: push #" + id + " dropped"; if (!ok) id--; } if (k % 4 === 1) { const v = tryPop(q); ev += (ev ? "   " : "") + (v === null ? "empty" : "pop #" + v); } states.push({ q: JSON.parse(JSON.stringify(q)), ev }); } }
  const d: Demo = { frames: F, fps: 30, aspect: 0.82, caption: "A game thread pushes sound events in bursts; the audio thread pops one every few ticks. One slot always stays empty so full and empty differ. Each side re-reads the other's index only when its cached copy says full or empty", render(ctx, w, h, k) {
      const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const { q, ev } = states[k]; const n = q.cap, cx = w / 2, cy = h * 0.42, R = Math.min(w * 0.32, h * 0.3);
      text(ctx, ev || "idle", 10, 18, ev.includes("full") ? c.a2 : c.ink, 12);
      for (let i = 0; i < n; i++) { const a0 = (i / n) * 6.283 - 1.571, a1 = ((i + 1) / n) * 6.283 - 1.571; ctx.beginPath(); ctx.arc(cx, cy, R, a0 + 0.03, a1 - 0.03); ctx.arc(cx, cy, R * 0.62, a1 - 0.03, a0 + 0.03, true); ctx.closePath(); ctx.fillStyle = q.slots[i] !== null ? c.a1 + "66" : c.bg; ctx.fill(); ctx.strokeStyle = c.line; ctx.lineWidth = 1; ctx.stroke();
        const am = (a0 + a1) / 2; if (q.slots[i] !== null) text(ctx, String(q.slots[i]), cx + Math.cos(am) * R * 0.81, cy + Math.sin(am) * R * 0.81 + 4, c.ink, 10, "center"); }
      const arrow = (i: number, col: string, label: string, out: boolean) => { const a = (i / n) * 6.283 - 1.571, r0 = out ? R + 4 : R * 0.6 - 2, r1 = out ? R + 22 : R * 0.6 - 20; ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); ctx.lineTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); ctx.stroke(); text(ctx, label, cx + Math.cos(a) * (r1 + (out ? 12 : -12)), cy + Math.sin(a) * (r1 + (out ? 12 : -12)) + 4, col, 10, "center"); };
      arrow(q.w, c.a2, "write", true); arrow(q.r, c.a3, "read", false);
      const y = cy + R + 40, used = (q.w - q.r + n) % n; text(ctx, "in queue " + used + " of " + (n - 1) + "  (" + n + " slots, one kept empty)", 10, y, c.ink, 11);
      text(ctx, "producer: " + q.pushes + " pushes, " + q.reloadsP + " reloads of read index, " + q.fails + " dropped", 10, y + 18, c.a2, 11);
      text(ctx, "consumer: " + q.pops + " pops, " + q.reloadsC + " reloads of write index", 10, y + 36, c.a3, 11);
      text(ctx, "cached copies: producer sees read = " + q.rc + ", consumer sees write = " + q.wc, 10, y + 54, c.mut, 10);
    } };
  return run(el, d, animated);
};
