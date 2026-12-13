// Tiny SVG builder for card diagrams. Output is themeable through CSS custom properties:
// --d-bg, --d-ink, --d-muted, --d-line, --d-accent, --d-accent2, --d-accent3, --d-fill, --d-font.
export const W = 640, H = 360;
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
export const f = (n: number) => String(Math.round(n * 10) / 10);
export function svg(title: string, desc: string, body: string, h = H) {
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + " " + h + '" role="img" aria-labelledby="dt dd" class="sr-diagram">' +
    '<title id="dt">' + esc(title) + '</title><desc id="dd">' + esc(desc) + "</desc>" +
    "<style>.sr-diagram{font-family:var(--d-font,ui-sans-serif,system-ui,sans-serif)}" +
    ".bg{fill:var(--d-bg,#0e1318)}.ink{fill:var(--d-ink,#e6edf3)}.mut{fill:var(--d-muted,#8b98a5)}" +
    ".ln{stroke:var(--d-line,#334150);fill:none}.sk{stroke:var(--d-ink,#e6edf3);fill:none}" +
    ".a1{stroke:var(--d-accent,#5cc8ff);fill:none}.a2{stroke:var(--d-accent2,#ffb454);fill:none}.a3{stroke:var(--d-accent3,#9a7cff);fill:none}" +
    ".fa1{fill:var(--d-accent,#5cc8ff)}.fa2{fill:var(--d-accent2,#ffb454)}.fa3{fill:var(--d-accent3,#9a7cff)}" +
    ".fl{fill:var(--d-fill,#18212a)}.sl{fill:var(--d-accent,#5cc8ff);fill-opacity:.18}.sl2{fill:var(--d-accent2,#ffb454);fill-opacity:.2}.sl3{fill:var(--d-accent3,#9a7cff);fill-opacity:.2}" +
    "text{font-size:13px}.t{font-size:15px;font-weight:600}.s{font-size:11px}.m{font-family:ui-monospace,Menlo,monospace;font-size:12px}" +
    "</style>" +
    '<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--d-ink,#e6edf3)"/></marker>' +
    '<marker id="ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--d-accent,#5cc8ff)"/></marker>' +
    '<marker id="ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--d-accent2,#ffb454)"/></marker></defs>' +
    '<rect class="bg" width="' + W + '" height="' + h + '" rx="14"/>' + body + "</svg>";
}
export const rect = (x: number, y: number, w: number, h: number, cls = "fl", rx = 0, extra = "") => '<rect x="' + f(x) + '" y="' + f(y) + '" width="' + f(w) + '" height="' + f(h) + '" class="' + cls + '"' + (rx ? ' rx="' + rx + '"' : "") + extra + "/>";
export const line = (x1: number, y1: number, x2: number, y2: number, cls = "sk", w = 1.5, arrow = "", dash = "") => '<line x1="' + f(x1) + '" y1="' + f(y1) + '" x2="' + f(x2) + '" y2="' + f(y2) + '" class="' + cls + '" stroke-width="' + w + '"' + (arrow ? ' marker-end="url(#' + arrow + ')"' : "") + (dash ? ' stroke-dasharray="' + dash + '"' : "") + "/>";
export const path = (d: string, cls = "sk", w = 1.5, extra = "") => '<path d="' + d + '" class="' + cls + '" stroke-width="' + w + '"' + extra + "/>";
export const circle = (x: number, y: number, r: number, cls = "fa1", extra = "") => '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(r) + '" class="' + cls + '"' + extra + "/>";
export const text = (x: number, y: number, s: string, cls = "ink", anchor = "start") => '<text x="' + f(x) + '" y="' + f(y) + '" class="' + cls + '" text-anchor="' + anchor + '">' + esc(s) + "</text>";
export const poly = (pts: [number, number][], cls = "sk", w = 1.5) => '<polygon points="' + pts.map((p) => f(p[0]) + "," + f(p[1])).join(" ") + '" class="' + cls + '" stroke-width="' + w + '"/>';
export const pline = (pts: [number, number][], cls = "sk", w = 1.5, arrow = "", dash = "") => '<polyline points="' + pts.map((p) => f(p[0]) + "," + f(p[1])).join(" ") + '" class="' + cls + '" stroke-width="' + w + '" fill="none"' + (arrow ? ' marker-end="url(#' + arrow + ')"' : "") + (dash ? ' stroke-dasharray="' + dash + '"' : "") + "/>";
export function box(x: number, y: number, w: number, h: number, label: string, cls = "fl", sub = "") {
  return rect(x, y, w, h, cls, 10) + rect(x, y, w, h, "ln", 10, ' stroke-width="1"') + text(x + w / 2, y + h / 2 + (sub ? -3 : 5), label, "ink", "middle") + (sub ? text(x + w / 2, y + h / 2 + 14, sub, "mut s", "middle") : "");
}
export function flow(labels: [string, string?][], y = 150, x0 = 24, w = 592, h = 64, gap = 18) {
  const bw = (w - gap * (labels.length - 1)) / labels.length; let o = "";
  labels.forEach(([l, s], i) => { const x = x0 + i * (bw + gap); o += box(x, y, bw, h, l, i % 2 ? "sl" : "fl", s ?? ""); if (i < labels.length - 1) o += line(x + bw + 2, y + h / 2, x + bw + gap - 2, y + h / 2, "sk", 1.5, "ah"); });
  return o;
}
export const title = (s: string, sub = "") => text(24, 34, s, "ink t") + (sub ? text(24, 54, sub, "mut s") : "");
export function grid(x0: number, y0: number, cols: number, rows: number, s: number, cls = "ln") { let o = ""; for (let i = 0; i <= cols; i++) o += line(x0 + i * s, y0, x0 + i * s, y0 + rows * s, cls, 1); for (let j = 0; j <= rows; j++) o += line(x0, y0 + j * s, x0 + cols * s, y0 + j * s, cls, 1); return o; }
export function hull(pts: [number, number][]) {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o: number[], a: number[], b: number[]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: [number, number][] = [], up: [number, number][] = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
// Seeded RNG (mulberry32) so diagrams are deterministic.
export function rng(seed: number) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
