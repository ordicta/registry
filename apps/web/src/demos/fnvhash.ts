import { run, C, text, slider, type Demo } from "./kit.ts";
// 32-bit FNV-1a as in EnTT's hashed_string (MIT): start at 2166136261, then for each byte XOR it in and multiply by
// 16777619, keeping the low 32 bits. Top: one name hashed a character per beat. Bottom: N generated asset names hashed
// and plotted by their high and low 16 bits, with the birthday estimate of any collision for 32 and 64 bits.
export function fnv1a32(s: string) { let h = 2166136261 >>> 0; for (const b of new TextEncoder().encode(s)) { h ^= b; h = Math.imul(h, 16777619) >>> 0; } return h; }
const hx = (n: number) => "0x" + n.toString(16).padStart(8, "0");
const WORDS = ["gui/background", "costarring", "liquid", "player/jump", "declinate", "macallums"];
export default (el: HTMLElement, animated: boolean) => {
  let names = 2000; let pts: number[] = []; const build = () => { pts = []; for (let i = 0; i < names; i++) pts.push(fnv1a32("asset/item_" + i)); }; build();
  const per = 20, N = WORDS.length * per;
  const d: Demo = { frames: N, fps: 8, aspect: 0.8, caption: "Hashed string IDs with 32-bit FNV-1a. Top: a name is hashed one character at a time; each step XORs the character's byte into the hash and multiplies by the FNV prime, keeping 32 bits. The list includes two known collisions: costarring and liquid both give 0x5e4daa9d, and declinate and macallums both give 0xe20e47d2. Bottom: generated asset names hashed and plotted by the top and bottom halves of their hash; they spread evenly. The line under the plot gives the birthday estimate of any collision among that many names. The slider sets the number of names.",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const wi = Math.floor(k / per), word = WORDS[wi], upto = Math.min(word.length, k % per);
      text(ctx, "\"" + word + "\"", 10, 20, c.ink, 13); let hh = 2166136261 >>> 0; text(ctx, "start " + hx(hh), 10, 38, c.mut, 11);
      const show = Math.min(upto, 6), first = Math.max(0, upto - show); for (let i = 0; i < upto; i++) { hh ^= word.charCodeAt(i); hh = Math.imul(hh, 16777619) >>> 0; if (i >= first) text(ctx, "'" + word[i] + "'  -> " + hx(hh), 10, 54 + (i - first) * 15, i === word.length - 1 ? c.a1 : c.ink, 11); }
      if (upto === word.length) text(ctx, "id = " + hx(fnv1a32(word)), w - 10, 20, c.a1, 13, "right");
      const done = WORDS.slice(0, wi + (upto === word.length ? 1 : 0)); done.forEach((wd, i) => text(ctx, wd + "  " + hx(fnv1a32(wd)), w - 10, 40 + i * 15, wd === "costarring" || wd === "liquid" ? c.a2 : wd === "declinate" || wd === "macallums" ? c.a3 : c.mut, 11, "right"));
      const py = h * 0.5, ps = Math.min(w - 20, h * 0.4), px = (w - ps) / 2; ctx.strokeStyle = c.line; ctx.strokeRect(px, py, ps, ps); ctx.fillStyle = c.a1;
      for (const v of pts) ctx.fillRect(px + ((v >>> 16) / 65536) * ps, py + ((v & 65535) / 65536) * ps, 1.5, 1.5);
      const p32 = 1 - Math.exp((-names * (names - 1)) / 2 / 2 ** 32), p64 = (names * (names - 1)) / 2 / 2 ** 64;
      text(ctx, names + " names: chance of any collision " + (p32 * 100).toFixed(3) + "% (32-bit), " + p64.toExponential(1) + " (64-bit)", w / 2, py - 6, c.mut, 11, "center"); },
    extra(bar, refresh) { slider(bar, "names", 100, 20000, 100, names, (v) => { names = v; build(); refresh(); }); } };
  return run(el, d, animated);
};
