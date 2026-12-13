// Hero art: particles drifting through a slow flow field, drawn in the domain colours. Static frame under reduced motion; pauses offscreen.
import { DOMAIN_COLORS } from "../../../packages/diagrams/src/palette.ts";
export function hero(cv: HTMLCanvasElement) {
  const ctx = cv.getContext("2d")!; const cols = Object.values(DOMAIN_COLORS).map((c) => c.hue);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches; let w = 0, h = 0, raf = 0, t = 0, visible = true;
  let seed = 7; const R = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const P = Array.from({ length: 420 }, () => ({ x: R(), y: R(), c: cols[(R() * cols.length) | 0], life: R() * 200 }));
  const size = () => { const dpr = Math.min(devicePixelRatio || 1, 2); w = cv.clientWidth; h = cv.clientHeight; cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = "#0b0f14"; ctx.fillRect(0, 0, w, h); };
  const field = (x: number, y: number) => Math.sin(x * 3.1 + t * 0.0004) * 1.3 + Math.cos(y * 4.3 - t * 0.0003) * 1.1 + Math.sin((x + y) * 2.2);
  const step = (n: number) => { for (let s = 0; s < n; s++) { ctx.fillStyle = "rgba(11,15,20,0.06)"; ctx.fillRect(0, 0, w, h); for (const p of P) { const a = field(p.x, p.y); const nx = p.x + Math.cos(a) * 0.0016 * (h / w), ny = p.y + Math.sin(a) * 0.0016; ctx.strokeStyle = p.c; ctx.globalAlpha = 0.55; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(p.x * w, p.y * h); ctx.lineTo(nx * w, ny * h); ctx.stroke(); p.x = nx; p.y = ny; if (--p.life < 0 || p.x < 0 || p.x > 1 || p.y < 0 || p.y > 1) { p.x = R(); p.y = R(); p.life = 120 + R() * 200; } } ctx.globalAlpha = 1; t += 16; } };
  const loop = () => { if (visible) step(1); raf = requestAnimationFrame(loop); };
  size(); step(reduced ? 160 : 40);
  const ro = new ResizeObserver(() => { size(); step(reduced ? 160 : 40); }); ro.observe(cv);
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }); io.observe(cv);
  const vis = () => { visible = document.visibilityState === "visible"; }; document.addEventListener("visibilitychange", vis);
  if (!reduced) raf = requestAnimationFrame(loop);
  return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); document.removeEventListener("visibilitychange", vis); };
}
