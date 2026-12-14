import { run, C, text, type Demo } from "./kit.ts";
// Generational slot map, following orlp/slotmap (Zlib) src/basic.rs: slots hold a value or the next free index plus
// a 32-bit version (odd = occupied, even = vacant). Slot 0 is a sentinel and the free list starts at 1. Insert pops
// the free-list head and sets version |= 1 (or appends a slot with version 1); remove pushes the slot on the free list
// and adds 1 to the version; get accepts a key only when its version equals the slot's.
export interface Slot { v: string | null; ver: number; next: number }
export interface Map { slots: Slot[]; free: number; len: number }
export type Key = [number, number];
export const create = (): Map => ({ slots: [{ v: null, ver: 0, next: 0 }], free: 1, len: 0 });
export function insert(m: Map, v: string): Key {
  const s = m.slots[m.free];
  if (s) { const ver = s.ver | 1, idx = m.free; m.free = s.next; s.v = v; s.ver = ver; m.len++; return [idx, ver]; }
  const idx = m.slots.length; m.slots.push({ v, ver: 1, next: 0 }); m.free = idx + 1; m.len++; return [idx, 1];
}
export const get = (m: Map, k: Key) => { const s = m.slots[k[0]]; return s && s.ver === k[1] ? s.v : null; };
export function remove(m: Map, k: Key) { if (get(m, k) === null) return null; const s = m.slots[k[0]]; const v = s.v; s.v = null; s.next = m.free; m.free = k[0]; m.len--; s.ver = (s.ver + 1) >>> 0; return v; }
type Op = ["ins", string] | ["del", string] | ["get", string];
const OPS: Op[] = [["ins", "ship"], ["ins", "rock"], ["ins", "ufo"], ["get", "rock"], ["del", "rock"], ["get", "rock"], ["ins", "laser"], ["get", "rock"], ["get", "laser"], ["del", "ship"], ["ins", "coin"], ["get", "ship"], ["ins", "star"], ["del", "laser"], ["ins", "bomb"], ["get", "laser"]];
export interface Frame { slots: Slot[]; free: number; msg: string; ok: boolean | null; key: Key | null; keys: [string, Key, boolean][] }
export function script(): Frame[] {
  const m = create(); const keys: Record<string, Key> = {}; const out: Frame[] = [];
  const snap = (msg: string, ok: boolean | null, key: Key | null): Frame => ({ slots: m.slots.map((s) => ({ ...s })), free: m.free, msg, ok, key, keys: Object.entries(keys).map(([n, k]) => [n, k, get(m, k) !== null] as [string, Key, boolean]) });
  out.push(snap("empty map: slot 0 is a sentinel, free list starts at 1", null, null));
  for (const [op, name] of OPS) {
    if (op === "ins") { const k = insert(m, name); keys[name] = k; out.push(snap("insert " + name + " -> key (" + k[0] + ", v" + k[1] + ")", true, k)); }
    else if (op === "del") { const k = keys[name]; remove(m, k); out.push(snap("remove (" + k[0] + ", v" + k[1] + "): version +1, slot joins free list", true, k)); }
    else { const k = keys[name], v = get(m, k); out.push(snap("get (" + k[0] + ", v" + k[1] + ") -> " + (v === null ? "rejected: slot version is now v" + m.slots[k[0]].ver : v), v !== null, k)); }
  }
  return out;
}
export default (el: HTMLElement, animated: boolean) => {
  const fr = script(), PER = 36, F = fr.length * PER;
  const d: Demo = { frames: F, fps: 30, aspect: 0.78, caption: "A slot map of game objects. Each step inserts, removes or looks up an object. Removing bumps the slot's version, so an old key to that slot is rejected even after the slot is reused", render(ctx, w, h, k) {
      const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const f = fr[Math.min(fr.length - 1, Math.floor(k / PER))]; const n = 6, gap = 6, sw = Math.min(70, (w - 20 - gap * (n - 1)) / n), x0 = (w - (sw * n + gap * (n - 1))) / 2, y0 = 52, sh = sw * 1.05;
      text(ctx, f.msg, 10, 20, f.ok === false ? c.a2 : c.ink, 12);
      text(ctx, "odd version = occupied   even = free   free_head = " + f.free, 10, 38, c.mut, 10);
      for (let i = 0; i < n; i++) { const s = f.slots[i], x = x0 + i * (sw + gap); const occ = !!s && s.ver % 2 === 1; const hit = f.key && f.key[0] === i;
        ctx.fillStyle = !s ? "transparent" : i === 0 ? c.line : occ ? c.a1 + "33" : c.bg; ctx.fillRect(x, y0, sw, sh); ctx.strokeStyle = hit ? (f.ok === false ? c.a2 : c.a1) : c.line; ctx.lineWidth = hit ? 2.5 : 1; ctx.strokeRect(x, y0, sw, sh);
        text(ctx, "slot " + i, x + sw / 2, y0 - 6, c.mut, 10, "center");
        if (s) { text(ctx, i === 0 ? "sentinel" : occ ? String(s.v) : "free", x + sw / 2, y0 + sh * 0.42, occ ? c.ink : c.mut, 11, "center"); text(ctx, "v" + s.ver, x + sw / 2, y0 + sh * 0.75, i === 0 ? c.mut : occ ? c.a1 : c.a3, 12, "center"); }
        if (s && i > 0 && !occ && s.next < n && s.next > 0) { const tx = x0 + s.next * (sw + gap) + sw / 2; ctx.strokeStyle = c.a3; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x + sw / 2, y0 + sh + 4); ctx.quadraticCurveTo((x + sw / 2 + tx) / 2, y0 + sh + 26, tx, y0 + sh + 4); ctx.stroke(); } }
      if (f.free < n) { const x = x0 + f.free * (sw + gap) + sw / 2; text(ctx, "free_head", x, y0 + sh + 40, c.a3, 10, "center"); }
      const ky = y0 + sh + 62; text(ctx, "keys held by other systems:", 10, ky, c.mut, 10);
      f.keys.forEach(([nm, kk, live], i) => { const col = i % 2, row = Math.floor(i / 2), x = 10 + col * (w / 2), y = ky + 18 + row * 17; text(ctx, nm + " (" + kk[0] + ", v" + kk[1] + ")", x, y, live ? c.ink : c.mut, 11); text(ctx, live ? "valid" : "stale", x + Math.min(120, w / 2 - 50), y, live ? c.a1 : c.a2, 11); });
    } };
  return run(el, d, animated);
};
