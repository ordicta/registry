// Live technique previews: each card's generator runs in the page. One shared offscreen 2D canvas renders every
// visible tile; frames are handed to the tile through an ImageBitmapRenderingContext. Off-screen tiles pause,
// reduced motion keeps the still, DPR is capped at 1.5 and the render width at 560 px; generators too slow for the
// live budget (recorded in visual.json) stay as stills.
import { drawInto } from "../../../packages/visuals/src/render.ts";
const mods = import.meta.glob("../../../content/cards/*/*.visual.ts");
const pathOf = (id: string) => { const i = id.indexOf("."); return "../../../content/cards/" + id.slice(0, i) + "/" + id.slice(i + 1) + ".visual.ts"; };
export function live(hosts: HTMLElement[]) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || typeof OffscreenCanvas === "undefined") return () => {};
  const shared = new OffscreenCanvas(16, 9); const sctx = shared.getContext("2d")!;
  type T = { el: HTMLElement; cv?: HTMLCanvasElement; bm?: ImageBitmapRenderingContext; v?: any; vis: boolean; loading: boolean };
  const ts: T[] = hosts.filter((h) => h.dataset.live).map((el) => ({ el, vis: false, loading: false }));
  const io = new IntersectionObserver((es) => { for (const e of es) { const t = ts.find((q) => q.el === e.target); if (!t) continue; t.vis = e.isIntersecting; if (t.vis && !t.v && !t.loading) { t.loading = true; const load = mods[pathOf(t.el.dataset.live!)]; load?.().then((m: any) => { t.v = m.default; t.cv = document.createElement("canvas"); t.cv.className = "tv-live"; t.cv.setAttribute("aria-hidden", "true"); t.bm = t.cv.getContext("bitmaprenderer")!; t.el.append(t.cv); }); } } }, { rootMargin: "100px" });
  ts.forEach((t) => io.observe(t.el)); let raf = 0, rr = 0, last = 0;
  const tick = (now: number) => { raf = requestAnimationFrame(tick); if (now - last < 33) return; last = now; const act = ts.filter((t) => t.vis && t.v && t.bm); for (let k = 0; k < Math.min(3, act.length); k++) { const t = act[(rr++) % act.length]; const dpr = Math.min(devicePixelRatio || 1, 1.5); const w = Math.min(560, Math.round(t.el.clientWidth * dpr)), h = Math.round(w * 9 / 16); if (w < 8) continue; shared.width = w; shared.height = h; const sec = t.v.seconds ?? 8; drawInto(sctx, w, h, t.v, (now / 1000 / sec) % 1, false); t.bm!.transferFromImageBitmap(shared.transferToImageBitmap()); t.cv!.classList.add("on"); } };
  raf = requestAnimationFrame(tick);
  return () => { cancelAnimationFrame(raf); io.disconnect(); };
}
