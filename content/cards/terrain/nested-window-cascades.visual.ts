import { define, backdrop, tag, pal, glowLine, dot } from "../../../packages/visuals/src/kit.ts";
// Three nested data windows follow a moving aircraft. Window sizes, forward biases, recentre thresholds and snap steps are
// tailfin's constants; the flight (220 m/s, a turn of about 110 degrees) is this card's own. Left: a top-down map of the last frame, the
// three window squares, the aircraft track and a dot wherever a window was recentred. Right: one strip per window along the
// flight time, with a tick for every recentre.
interface W { name: string; size: number; cells: number; bias: number; thr: number; snap: number; col: string }
const WS: W[] = [
  { name: "far", size: 220000, cells: 1024, bias: 0, thr: 24000, snap: 6000, col: "#7fb6ff" },
  { name: "mid", size: 64000, cells: 1024, bias: 9000, thr: 6000, snap: 1500, col: "#6fd3a0" },
  { name: "detail", size: 28000, cells: 1536, bias: 11000, thr: 3500, snap: 500, col: "#ffd36b" },
];
const SPEED = 220, DT = 0.5, T = 600;
interface R { track: [number, number][]; centres: { x: number; z: number }[][]; events: number[][]; margin: number[]; end: { x: number; z: number; hx: number; hz: number }; centre: { x: number; z: number }[] }
const snap = (v: number, s: number) => Math.round(v / s) * s;
export default define<R>({ domain: "terrain", seed: 6, params: { speedMs: SPEED, seconds: T, windowsKm: "220 / 64 / 28" }, illustrative: false, animated: false, seconds: 8, stillAt: 0.5,
  alt: "Left, a top-down map. A long square for the far window, a medium square for the mid window and a small square for the detail window sit around the end of a curved aircraft track that runs from the lower left to the upper right. Dots along the track mark where each window was recentred: a few for the far window, more for the mid window and many for the detail window. Right, three horizontal strips, one per window, with a tick for every recentre along ten minutes of flight, showing the number of builds, the metres per elevation cell and the closest the aircraft came to a window edge.",
  setup() {
    let x = 0, z = 0, hdg = 30 * Math.PI / 180; const track: [number, number][] = [[0, 0]]; const targets = WS.map(() => ({ x: NaN, z: NaN })); const centres: R["centres"] = WS.map(() => []); const events: number[][] = WS.map(() => []); const margin = [1e9, 1e9, 1e9]; let hx = 0, hz = 0;
    for (let t = 0; t <= T; t += DT) {
      if (t > 240 && t < 300) hdg += (3 * Math.PI / 180) * DT * (1 / 1) * 0.6; // a turn of about 110 degrees
      hx = Math.sin(hdg); hz = -Math.cos(hdg); x += hx * SPEED * DT; z += hz * SPEED * DT; if ((t * 2) % 20 === 0) track.push([x, z]);
      WS.forEach((w, i) => { const fx = x + hx * w.bias, fz = z + hz * w.bias; const tg = targets[i];
        if (Number.isNaN(tg.x) || Math.hypot(fx - tg.x, fz - tg.z) > w.thr) { tg.x = snap(fx, w.snap); tg.z = snap(fz, w.snap); if (t > 0) events[i].push(t); centres[i].push({ x: tg.x, z: tg.z }); }
        const m = w.size / 2 - Math.max(Math.abs(x - tg.x), Math.abs(z - tg.z)); if (m < margin[i]) margin[i] = m; });
    }
    return { track, centres, events, margin, end: { x, z, hx, hz }, centre: targets.map(t => ({ x: t.x, z: t.z })) };
  },
  draw(g, S) {
    backdrop(g, "terrain", false); const { ctx } = g; const p = pal("terrain");
    const PX = 16, PY = 36, PS = 300, SPAN = 300000; const sc = PS / SPAN; const mcx = (S.end.x + S.centre[0].x) / 2, mcz = (S.end.z + S.centre[0].z) / 2;
    const X = (v: number) => PX + PS / 2 + (v - mcx) * sc, Z = (v: number) => PY + PS / 2 + (v - mcz) * sc;
    ctx.fillStyle = "#ffffff08"; ctx.fillRect(PX, PY, PS, PS); ctx.save(); ctx.beginPath(); ctx.rect(PX, PY, PS, PS); ctx.clip();
    WS.forEach((w, i) => { const c = S.centre[i]; ctx.strokeStyle = w.col; ctx.lineWidth = 1.6; ctx.fillStyle = w.col + "14"; const s = w.size * sc; ctx.fillRect(X(c.x) - s / 2, Z(c.z) - s / 2, s, s); ctx.strokeRect(X(c.x) - s / 2, Z(c.z) - s / 2, s, s); });
    glowLine(ctx, S.track.map(([a, b]) => [X(a), Z(b)] as [number, number]), "#ffffff", 1.6, 4);
    WS.forEach((w, i) => { for (const c of S.centres[i]) dot(ctx, X(c.x), Z(c.z), i === 0 ? 3.2 : i === 1 ? 2.2 : 1.4, w.col, 3); });
    dot(ctx, X(S.end.x), Z(S.end.z), 4.5, "#9cf0a8", 8); ctx.restore();
    tag(g, "window centres at each recentre, last frame squares", PX, PY - 14, { size: 10, maxW: 310 });
    const CX = 372, CW = 244, CY = 70, RH = 80; tag(g, "recentres, 10 minutes at 220 m/s, time left to right", CX, CY - 28, { size: 10, maxW: 260 });
    WS.forEach((w, i) => { const y = CY + i * (RH + 14); ctx.fillStyle = "#ffffff0a"; ctx.fillRect(CX, y, CW, RH); ctx.strokeStyle = w.col; ctx.lineWidth = 1.5;
      for (const t of S.events[i]) { const xx = CX + (t / T) * CW; ctx.beginPath(); ctx.moveTo(xx, y + 26); ctx.lineTo(xx, y + RH - 26); ctx.stroke(); }
      tag(g, w.name + " " + (w.size / 1000) + " km, " + (w.size / w.cells).toFixed(1) + " m cells", CX + 6, y + 12, { size: 9.5, maxW: 230, color: w.col });
      tag(g, (S.events[i].length + 1) + " builds, nearest edge " + (S.margin[i] / 1000).toFixed(1) + " km", CX + CW - 6, y + RH - 11, { size: 8.5, align: "right", maxW: 230 }); });
  } });
