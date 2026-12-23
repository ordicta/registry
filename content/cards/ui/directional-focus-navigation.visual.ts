import { define, backdrop, tag, pal, rrect, ease, clamp, type G } from "../../../packages/visuals/src/kit.ts";
// Directional focus runs for real on ten irregular buttons. Each press measures every button with the balloon rule: the smallest circle that
// touches the middle of the focused side and also touches the candidate. The two dashed links show what two other rules pick for the same press.
type R = [number, number, number, number]; type D = "L" | "U" | "R" | "D";
const N = ["Tent", "Map", "Bag", "Fire", "Cook", "Radio", "Dog", "Boots", "Rest", "Log"];
const I: R[] = [[34, 62, 96, 70], [176, 50, 70, 44], [300, 66, 110, 40], [150, 140, 84, 60], [286, 150, 60, 60], [376, 140, 56, 84], [40, 190, 70, 50], [150, 250, 110, 36], [300, 262, 130, 56], [36, 290, 76, 36]];
const V: Record<D, [number, number]> = { L: [-1, 0], U: [0, -1], R: [1, 0], D: [0, 1] }, WORD: Record<D, string> = { L: "Left", U: "Up", R: "Right", D: "Down" };
const PRESSES: D[] = ["R", "D", "R", "R", "D", "L", "L", "U", "U"];
const EDGE = "#fbbf24", BOX = "#7dd3fc";
const start = (o: R, [dx, dy]: [number, number]): [number, number] => [o[0] + o[2] * (0.5 + dx / 2), o[1] + o[3] * (0.5 + dy / 2)];
function balloon(o: R, c: R, d: [number, number]) { const [sx, sy] = start(o, d), P = [[c[0], c[1]], [c[0] + c[2], c[1]], [c[0] + c[2], c[1] + c[3]], [c[0], c[1] + c[3]]]; let best = 0;
  for (let i = 0; i < 4; i++) { const a = P[i], b = P[(i + 1) % 4], ex = b[0] - a[0], ey = b[1] - a[1], L = Math.hypot(ex, ey), ix = d[0] - ey / L, iy = d[1] + ex / L, den = ix * ey - iy * ex; if (Math.abs(den) < 1e-9) continue;
    const k = ((a[0] - sx) * ey - (a[1] - sy) * ex) / den; let x = sx + ix * k, y = sy + iy * k; const u = ((x - a[0]) * ex + (y - a[1]) * ey) / (L * L); if (u > 1) [x, y] = b; if (u < 0) [x, y] = a;
    const hx = x - sx, hy = y - sy, h = hx * hx + hy * hy; best = Math.max(best, h < 1e-10 ? 1 : (d[0] * hx + d[1] * hy) / h); }
  return best > 0 ? 1 / best : Infinity; }
function edge(o: R, c: R, d: [number, number]) { const cx = c[0] + c[2] / 2 - o[0] - o[2] / 2, cy = c[1] + c[3] / 2 - o[1] - o[3] / 2, f = cx * d[0] + cy * d[1]; if (f <= 0) return Infinity;
  const g = Math.hypot(Math.max(c[0] - o[0] - o[2], o[0] - c[0] - c[2], 0), Math.max(c[1] - o[1] - o[3], o[1] - c[1] - c[3], 0)); return g + (1 - f / Math.hypot(cx, cy)) * g * 2; }
const gap = (a: number, b: number, c: number, d: number) => (b < c ? b - c : d < a ? a - d : 0);
function box(o: R, c: R, dn: D): number { let x0 = o[0], x1 = x0 + o[2], y0 = o[1], y1 = y0 + o[3]; if (dn === "U" || dn === "D") x0 = x1 = x0 + 1; else y0 = y1 = (y0 + y1) / 2; const h = y1 - y0;
  let bx = gap(c[0], c[0] + c[2], x0, x1); const by = gap(c[1] + c[3] * 0.2, c[1] + c[3] * 0.8, y0 + h * 0.2, y0 + h * 0.8); if (bx && by) bx = bx / 1000 + Math.sign(bx);
  const q = Math.abs(bx) > Math.abs(by) ? (bx > 0 ? "R" : "L") : by > 0 ? "D" : "U"; return q === dn ? Math.abs(bx) + Math.abs(by) : Infinity; }
type Step = { from: number; dn: D; rank: { i: number; d: number }[]; to: number; e: number; b: number };
const least = (from: number, f: (c: R) => number) => { let j = -1, m = Infinity; I.forEach((c, i) => { if (i === from) return; const s = f(c); if (s < m) { m = s; j = i; } }); return j; };
const font = (ctx: G["ctx"], w: number, s: number) => { ctx.font = w + " " + s + "px ui-sans-serif, system-ui, sans-serif"; };
export default define<Step[]>({ domain: "ui", seed: 1, params: { buttons: N.length, presses: PRESSES.length }, illustrative: true, animated: true, seconds: 14, stillAt: 0.066,
  alt: "Ten buttons of different sizes scattered over a dark menu screen. The Tent button has focus and Right has been pressed. A pink circle has grown from the middle of its right side until it touches the Map button, which becomes the target. Two dashed lines lead from the same point to other buttons, Fire and Bag, which two different scoring rules would have chosen. A side panel lists the circle's diameter for the three nearest candidates and the choice each rule makes.",
  setup: () => { const out: Step[] = []; let from = 0; for (const dn of PRESSES) { const o = I[from], rank = I.map((c, i) => ({ i, d: i === from ? Infinity : balloon(o, c, V[dn]) })).filter((r) => isFinite(r.d)).sort((a, b) => a.d - b.d); const to = rank[0].i; out.push({ from, dn, rank, to, e: least(from, (c) => edge(o, c, V[dn])), b: least(from, (c) => box(o, c, dn)) }); from = to; } return out; },
  draw(g, steps) { backdrop(g, "ui"); const { ctx } = g, p = pal("ui"), n = steps.length, q = (g.t % 1) * n, k = Math.floor(q) % n, f = q - Math.floor(q), s = steps[k], o = I[s.from], d = V[s.dn], grow = ease(clamp((f - 0.08) / 0.4)), done = f > 0.48, moved = f > 0.86;
    ctx.fillStyle = "rgba(255,255,255,0.03)"; rrect(ctx, 14, 36, 434, 308, 10); ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,0.14)"; ctx.lineWidth = 1; ctx.stroke();
    I.forEach((c, i) => { const foc = moved ? i === s.to : i === s.from, tgt = done && i === s.to; rrect(ctx, c[0], c[1], c[2], c[3], 7); ctx.fillStyle = foc ? p.a : tgt ? "rgba(244,114,182,0.30)" : "rgba(38,46,64,0.95)"; ctx.fill(); ctx.strokeStyle = foc ? "#fff" : tgt ? p.glow : "rgba(255,255,255,0.22)"; ctx.lineWidth = foc || tgt ? 2.2 : 1; ctx.stroke();
      font(ctx, 600, 12); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = foc ? "#14060f" : "#eaf1f8"; ctx.fillText(N[i], c[0] + c[2] / 2, c[1] + c[3] / 2); });
    const [sx, sy] = start(o, d);
    if (!moved) { const rad = (s.rank[0].d / 2) * grow, a = clamp((0.86 - f) / 0.06);
      if (done) for (const [j, col] of [[s.e, EDGE], [s.b, BOX]] as [number, string][]) { if (j < 0 || j === s.to) continue; const c = I[j], tx = clamp(sx, c[0] + 6, c[0] + c[2] - 6), ty = clamp(sy, c[1] + 6, c[1] + c[3] - 6); ctx.save(); ctx.globalAlpha = a; ctx.setLineDash([5, 4]); ctx.strokeStyle = col; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(tx, ty); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(tx, ty, 3.6, 0, 7); ctx.fill(); ctx.restore(); }
      ctx.save(); ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(sx + d[0] * rad, sy + d[1] * rad, rad, 0, Math.PI * 2); ctx.fillStyle = "rgba(244,114,182,0.26)"; ctx.fill(); ctx.strokeStyle = p.glow; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(sx, sy, 3.4, 0, 7); ctx.fill(); ctx.restore(); }
    // side panel
    const X = 464, line = (t: string, y: number, col = "#eaf1f8", w = 600, size = 11, x = X) => { font(ctx, w, size); ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillStyle = col; ctx.fillText(t, x, y); };
    line("Press " + WORD[s.dn], 52, p.glow, 700, 15); line("from " + N[s.from], 71, "#c3cedb");
    line("Circle diameter", 102, "#c3cedb"); const top = s.rank.slice(0, 3), mx = top[top.length - 1].d;
    top.forEach((r, i) => { const y = 121 + i * 22, w = 74 * (r.d / mx); line(N[r.i], y, i === 0 && done ? p.glow : "#eaf1f8"); ctx.fillStyle = i === 0 && done ? p.a : "rgba(255,255,255,0.28)"; rrect(ctx, 506, y - 5, Math.max(w, 8), 10, 4); ctx.fill(); ctx.textAlign = "right"; font(ctx, 600, 11); ctx.fillStyle = "#eaf1f8"; ctx.fillText(r.d.toFixed(0), 624, y); });
    line("Same press, three rules", 208, "#c3cedb");
    ([["Balloon", s.to, p.glow], ["Edge distance", s.e, EDGE], ["Box distance", s.b, BOX]] as [string, number, string][]).forEach(([t, j, col], i) => { const y = 230 + i * 24; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(X + 4, y, 4, 0, 7); ctx.fill(); line(t, y, "#eaf1f8", 600, 11, X + 14); ctx.textAlign = "right"; font(ctx, 700, 11); ctx.fillStyle = j === s.to ? "#eaf1f8" : col; ctx.fillText(done ? (j < 0 ? "none" : N[j]) : "...", 624, y); });
    line("Nothing found means", 318, "#9fb0c3", 500, 10); line("focus stays where it is", 332, "#9fb0c3", 500, 10);
    ctx.textAlign = "left"; ctx.textBaseline = "alphabetic"; tag(g, "Directional focus navigation", 14, 18, { maxW: 420, color: p.glow }); } });
