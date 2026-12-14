import { define, backdrop, tag, vignette, pal, rrect } from "../../../packages/visuals/src/kit.ts";
// A generational slot map run for real (orlp/slotmap rules: odd version = occupied, even = vacant, slot 0 sentinel,
// insert pops the free-list head with version | 1, remove adds 1 and pushes the slot). 2,000 random inserts and
// removes over 48 slots; then every key ever handed out is checked. Each cell shows its slot's version; brightness
// rises with the number of reuses. Below, the share of old keys that are correctly rejected.
interface Slot { ver: number; next: number; occ: boolean }
interface S { slots: Slot[]; issued: number; live: number; stale: number; free: number[] }
const N = 48, OPS = 2000;
export default define<S>({ domain: "engine", seed: 21, params: { slots: N, operations: OPS }, illustrative: true, animated: false,
  alt: "A grid of 48 slot cells, six rows of eight, after 2,000 random inserts and removes. Occupied cells are lit indigo with an odd version number; free cells are dark with an even version number and thin amber lines link them into the free list. Busier slots, reused more often, carry higher version numbers and glow brighter. A label reports how many keys were issued, how many are still valid and that every stale key was rejected by its version check.",
  setup: (rand) => { const slots: Slot[] = [{ ver: 0, next: 0, occ: false }]; let free = 1; const keys: [number, number][] = []; const live: [number, number][] = [];
    for (let i = 0; i < OPS; i++) { const fill = live.length / N; if (live.length < N - 1 && (rand() > fill || live.length < 4)) { let idx: number, ver: number; const s = slots[free]; if (s) { idx = free; ver = s.ver | 1; free = s.next; s.ver = ver; s.occ = true; } else { idx = slots.length; ver = 1; slots.push({ ver, next: 0, occ: true }); free = idx + 1; } keys.push([idx, ver]); live.push([idx, ver]); }
      else if (live.length) { const j = Math.floor(rand() * live.length); const [idx] = live[j]; live.splice(j, 1); const s = slots[idx]; s.occ = false; s.next = free; free = idx; s.ver += 1; } }
    let ok = 0, stale = 0; for (const [i, v] of keys) { if (slots[i] && slots[i].ver === v) ok++; else stale++; }
    const fl: number[] = []; let f = free; while (slots[f] && !slots[f].occ && fl.length < N) { fl.push(f); f = slots[f].next; }
    return { slots, issued: keys.length, live: ok, stale, free: fl }; },
  draw(g, s) { backdrop(g, "engine"); const { ctx } = g; const p = pal("engine"); const cols = 8, cw = 64, ch = 40, x0 = 320 - (cols * cw) / 2, y0 = 54; const maxV = Math.max(...s.slots.map((q) => q.ver));
    const pos = (i: number) => [x0 + ((i - 1) % cols) * cw, y0 + Math.floor((i - 1) / cols) * ch] as [number, number];
    for (let i = 1; i < s.slots.length && i <= N; i++) { const q = s.slots[i], [x, y] = pos(i); const k = 0.25 + 0.75 * (q.ver / maxV);
      rrect(ctx, x + 3, y + 3, cw - 6, ch - 6, 6); ctx.fillStyle = q.occ ? "rgba(129,140,248," + (0.15 + 0.6 * k).toFixed(3) + ")" : "rgba(17,20,58,0.85)"; ctx.fill(); ctx.strokeStyle = q.occ ? p.glow : "rgba(251,191,36,0.35)"; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = q.occ ? "#eef0ff" : "#9aa3c7"; ctx.font = "600 12px ui-monospace, Menlo, monospace"; ctx.textAlign = "center"; ctx.fillText("v" + q.ver, x + cw / 2, y + ch / 2 + 4); ctx.textAlign = "left"; }
    ctx.strokeStyle = "rgba(251,191,36,0.55)"; ctx.lineWidth = 1.2; for (let i = 0; i + 1 < s.free.length; i++) { const [ax, ay] = pos(s.free[i]), [bx, by] = pos(s.free[i + 1]); ctx.beginPath(); ctx.moveTo(ax + cw / 2, ay + ch - 6); ctx.quadraticCurveTo((ax + bx) / 2 + cw / 2, Math.max(ay, by) + ch + 6, bx + cw / 2, by + ch - 6); ctx.stroke(); }
    vignette(g, 0.25); tag(g, "Slot map after 2,000 random inserts and removes: odd version = in use, even = free", 16, 26, { maxW: 600 });
    tag(g, s.issued + " keys issued, " + s.live + " still valid, " + s.stale + " stale keys all rejected by the version check", 320, 334, { align: "center", size: 10, maxW: 600 }); } });
