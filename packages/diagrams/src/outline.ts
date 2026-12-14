// Outline diagrams for cards imported from Blueprintbin until a hand-drawn diagram replaces them: the implementation
// sequence in order on the left, the implementations the card compares on the right, the main cost note at the bottom.
import { svg, rect, line, circle, text, title, W } from "./lib.ts";
function wrap(s: string, max: number, lines: number) {
  const out: string[] = []; let cur = "";
  for (const w of s.replace(/\s+/g, " ").trim().split(" ")) { if ((cur + " " + w).trim().length <= max) cur = (cur + " " + w).trim(); else { out.push(cur); cur = w; if (out.length === lines) break; } }
  if (out.length < lines && cur) out.push(cur);
  const used = out.join(" ").length; if (used < s.replace(/\s+/g, " ").trim().length - 1) { const l = out[out.length - 1] ?? ""; out[out.length - 1] = (l.length > max - 2 ? l.slice(0, l.lastIndexOf(" ") > 0 ? l.lastIndexOf(" ") : max - 2) : l).replace(/[,;:.]$/, "") + " …"; }
  return out;
}
const first = (s: string) => (s ?? "").replace(/\s+/g, " ").trim().split(/(?<=[.;:])\s+/)[0].replace(/[.;:]$/, "");
export function outline(card: any) {
  const steps = String(card.sections?.["Implementation sequence"] ?? "").split("\n").filter((l) => /^\d+\.\s/.test(l)).map((l) => first(l.replace(/^\d+\.\s*/, ""))).slice(0, 6);
  const impls: any[] = card.implementations ?? [];
  const H = 380; let o = title(card.title.length > 60 ? card.title.slice(0, card.title.lastIndexOf(" ", 60)) + " …" : card.title, wrap(card.summary, 98, 1)[0]);
  const top = 74, bottom = H - 50, n = Math.max(1, steps.length), rowH = (bottom - top) / n;
  o += text(24, top - 4, "IMPLEMENTATION SEQUENCE", "mut s");
  steps.forEach((s, i) => {
    const y = top + 6 + i * rowH; const bh = Math.min(rowH - 8, 46);
    o += rect(58, y, 336, bh, i % 2 ? "sl" : "fl", 8) + rect(58, y, 336, bh, "ln", 8, ' stroke-width="1"');
    o += circle(38, y + bh / 2, 11, "fa1") + text(38, y + bh / 2 + 4, String(i + 1), "s", "middle").replace('class="s"', 'class="s" fill="#0e1318" font-weight="700"');
    const ls = wrap(s, 54, bh > 34 ? 2 : 1); ls.forEach((l, k) => { o += text(68, y + bh / 2 + 4 - (ls.length - 1) * 7 + k * 14, l, "ink s"); });
    if (i < n - 1) o += line(38, y + bh / 2 + 13, 38, y + rowH + bh / 2 - 13, "a1", 1.5, "ah1");
  });
  const rx = 412, rw = W - rx - 24; o += text(rx, top - 4, impls.length > 1 ? "IMPLEMENTATIONS COMPARED (" + impls.length + ")" : "IMPLEMENTATION", "mut s");
  const shown = impls.slice(0, 4); const ih = Math.min(66, (bottom - top - (impls.length > 4 ? 22 : 0)) / Math.max(1, shown.length) - 8);
  shown.forEach((im, i) => { const y = top + 6 + i * (ih + 8); o += rect(rx, y, rw, ih, i === 0 ? "sl3" : "fl", 8) + rect(rx, y, rw, ih, "ln", 8, ' stroke-width="1"'); const vl = wrap(im.variant, 30, ih > 50 ? 2 : 1); vl.forEach((l, k) => { o += text(rx + 10, y + 18 + k * 14, l, "ink s").replace('class="ink s"', 'class="ink s" font-weight="600"'); }); o += text(rx + 10, y + 18 + vl.length * 14, wrap(im.repo, 32, 1)[0], "mut s"); if (ih > 50 + (vl.length - 1) * 14) o += text(rx + 10, y + 32 + vl.length * 14, wrap(im.tech + " · " + im.licence, 32, 1)[0], "mut s"); });
  if (impls.length > 4) o += text(rx + rw / 2, bottom - 4, "+ " + (impls.length - 4) + " more on the compare page", "mut s", "middle");
  const cost = first(card.sections?.["Performance notes"] ?? ""); if (cost) { o += rect(24, H - 40, W - 48, 28, "fl", 8) + text(36, H - 22, wrap("Cost: " + cost, 100, 1)[0], "mut s"); }
  const alt = ("Outline of " + card.title + ". Left: the " + steps.length + " steps of the implementation sequence in order" + (steps.length ? ", from \"" + steps[0] + "\" to \"" + steps[steps.length - 1] + "\"" : "") + ". Right: " + (impls.length > 1 ? "the " + impls.length + " implementations the card compares: " + impls.map((i) => i.variant + " (" + i.repo + ")").join(", ") : "the implementation it describes: " + (impls[0] ? impls[0].variant + " (" + impls[0].repo + ")" : "")) + "." + (cost ? " Bottom: the main cost note." : "")).slice(0, 600);
  return { alt: alt.length >= 40 ? alt : alt + " Outline diagram drawn by the registry.", svg: () => svg(card.title, "Outline: implementation steps in order and the implementations compared.", o, H) };
}
