import { run, C, text, slider, rng, type Demo } from "./kit.ts";
// Bit packing in the style of the serialize library (mas-bandwidth/serialize, BSD-3-Clause): integers in a known range
// take bits_required(min, max) bits, floats are quantised to a resolution over a known range and sent as integers, and
// every field is read back with the same ranges. Bits are kept as a plain array here so the demo can draw them; the
// library itself keeps a 64-bit scratch and flushes 32-bit words. Eight players change every tick; the sliders set the
// health range and the position resolution and the bar compares the packed size with plain 32-bit fields.
export const bitsRequired = (min: number, max: number) => (max <= min ? 0 : 32 - Math.clz32(max - min));
export class Bits { b: number[] = []; tags: number[] = []; write(v: number, n: number, tag: number) { for (let i = 0; i < n; i++) { this.b.push((v >>> i) & 1); this.tags.push(tag); } } }
export class Reader { p = 0; constructor(public b: number[]) {} read(n: number) { let v = 0; for (let i = 0; i < n; i++) v |= this.b[this.p++] << i; return v >>> 0; } }
export function packFloat(w: Bits, x: number, min: number, max: number, res: number, tag: number) { const steps = Math.ceil((max - min) / res), n = bitsRequired(0, steps); const q = Math.round(((Math.min(max, Math.max(min, x)) - min) / (max - min)) * steps); w.write(q, n, tag); return min + (q / steps) * (max - min); }
export function unpackFloat(r: Reader, min: number, max: number, res: number) { const steps = Math.ceil((max - min) / res), n = bitsRequired(0, steps); return min + (r.read(n) / steps) * (max - min); }
type Pl = { alive: number; weapon: number; health: number; x: number; y: number };
export default (el: HTMLElement, animated: boolean) => {
  let hmax = 100, res = 0.1; const N = 8;
  const d: Demo = { frames: 240, fps: 10, aspect: 0.78, caption: "Bit packing: eight players' alive flag, weapon, health and position written in only the bits their ranges need, then read back",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const r = rng(1000 + k); const pl: Pl[] = Array.from({ length: N }, (_, i) => ({ alive: r() < 0.85 ? 1 : 0, weapon: Math.floor(r() * 6), health: Math.floor(r() * (hmax + 1)), x: -50 + 100 * ((i * 0.13 + k * 0.004 + r() * 0.02) % 1), y: -50 + 100 * r() }));
      const W = new Bits(); const sent: Pl[] = [];
      for (const p of pl) { W.write(p.alive, 1, 0); if (!p.alive) { sent.push({ ...p, weapon: 0, health: 0, x: 0, y: 0 }); continue; } W.write(p.weapon, bitsRequired(0, 5), 1); W.write(p.health, bitsRequired(0, hmax), 2); const x = packFloat(W, p.x, -50, 50, res, 3), y = packFloat(W, p.y, -50, 50, res, 3); sent.push({ ...p, x, y }); }
      const R = new Reader(W.b); let ok = true, err = 0; for (const s of sent) { const alive = R.read(1); if (alive !== s.alive) ok = false; if (!alive) continue; if (R.read(bitsRequired(0, 5)) !== s.weapon) ok = false; if (R.read(bitsRequired(0, hmax)) !== s.health) ok = false; const x = unpackFloat(R, -50, 50, res), y = unpackFloat(R, -50, 50, res); if (Math.abs(x - s.x) > 1e-9 || Math.abs(y - s.y) > 1e-9) ok = false; const o = pl[sent.indexOf(s)]; err = Math.max(err, Math.abs(x - o.x), Math.abs(y - o.y)); }
      const naive = N * (32 + 8 + 32 + 32 + 32 + 32); const cols = [c.ink, c.a2, c.a1, c.a3];
      const per = 32, cs = Math.min((w - 16) / per, 14), x0 = (w - per * cs) / 2, y0 = 40; W.b.forEach((bit, i) => { const row = Math.floor(i / per), col = i % per; ctx.globalAlpha = bit ? 1 : 0.3; ctx.fillStyle = cols[W.tags[i]]; ctx.fillRect(x0 + col * cs + 1, y0 + row * cs + 1, cs - 2, cs - 2); }); ctx.globalAlpha = 1;
      const rows = Math.ceil(W.b.length / per), yb = y0 + rows * cs + 12, bw = w - 2 * x0; ctx.fillStyle = c.line; ctx.fillRect(x0, yb, bw, 10); ctx.fillStyle = c.a1; ctx.fillRect(x0, yb + 16, bw * (W.b.length / naive), 10);
      text(ctx, "each row is one 32-bit word, bright = 1", x0, 14, c.mut, 11); [["alive", 0], ["weapon", 1], ["health", 2], ["x, y", 3]].forEach(([n, i], q) => text(ctx, n as string, x0 + q * Math.min(80, (w - 2 * x0) / 4), 30, cols[i as number], 11));
      text(ctx, "plain " + naive + " bits, packed " + W.b.length + " bits (" + Math.ceil(W.b.length / 32) + " words)", x0, yb + 42, c.ink, 11);
      text(ctx, "health " + bitsRequired(0, hmax) + " bits, x and y " + bitsRequired(0, Math.ceil(100 / res)) + " bits each", x0, yb + 58, c.mut, 11); text(ctx, "worst position error " + err.toFixed(3) + (ok ? ", read back matches" : ", read back MISMATCH"), x0, yb + 74, ok ? c.mut : c.a2, 11); },
    extra(bar, refresh) { slider(bar, "health max", 1, 1000, 1, hmax, (x) => { hmax = x; refresh(); }); slider(bar, "position step", 0.01, 1, 0.01, res, (x) => { res = x; refresh(); }); } };
  return run(el, d, animated);
};
