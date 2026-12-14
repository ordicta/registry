import { define, backdrop, tag, pal, glowLine, clamp, mix, ramp, css, dot } from "../../../packages/visuals/src/kit.ts";
// Map-tile streaming for a moving viewer, worked through with the real rules. Left: a 28 km window around a point 11 km ahead of an
// aircraft heading north-east at 68 N. Tiles are Web Mercator tiles at the zoom chosen to keep about 11 tiles across the window.
// Each tile is ordered by squared distance from the window centre times (0.885 - 0.565 cos of the angle to the heading), the
// first 44 are requested, and the numbers show the request order. Right: the zoom chosen for the same window from the equator to
// 85 degrees, with the tile edge length that results.
const C = 40075016.685578, DEG = Math.PI / 180, WINDOW = 28000, ACROSS = 11, CAP = 13, LIMIT = 44, AHEAD = 11000;
const fitZoom = (latDeg: number) => Math.min(CAP, Math.floor(Math.log2(ACROSS / ((WINDOW) / (C * Math.cos(latDeg * DEG))))));
const tileEdge = (latDeg: number, z: number) => (C * Math.cos(latDeg * DEG)) / 2 ** z;
interface T { x: number; y: number; d: number; wd: number; order: number }
interface S { tiles: T[]; edge: number; z: number; cx: number; cy: number; ax: number; ay: number; fwd: [number, number]; sel: number; total: number; aheadWeighted: number; aheadPlain: number; zs: { lat: number; z: number; edge: number }[] }
export default define<S>({ domain: "terrain", seed: 6, params: { windowM: WINDOW, tilesAcross: ACROSS, maxZoom: CAP, requestsPerBatch: LIMIT, latitudeDeg: 68 }, illustrative: false, animated: false, seconds: 8, stillAt: 0.5,
  alt: "Left, a square map window of map tiles seen from above with a north-east pointing aircraft marker at its lower left and the window centre eleven kilometres ahead of it. The first forty-four tiles in request order are filled and numbered, starting near the window centre and spreading mostly ahead of the aircraft; the remaining tiles are dim. Right, a staircase chart of the tile zoom level chosen for the same window as latitude rises from the equator to eighty-five degrees: thirteen at the equator, then twelve, eleven and ten, with the tile edge length in kilometres labelled at four latitudes.",
  setup() {
    const lat = 68, z = fitZoom(lat), edge = tileEdge(lat, z); const heading = 45 * DEG; const fwd: [number, number] = [Math.sin(heading), -Math.cos(heading)]; // x east, y south
    const ax = 0, ay = 0; const cx = ax + fwd[0] * AHEAD, cy = ay + fwd[1] * AHEAD; const half = WINDOW / 2; const offX = 0.37 * edge, offY = 0.58 * edge; // tile grid is not aligned with the window
    const tx0 = Math.floor((cx - half - offX) / edge), tx1 = Math.floor((cx + half - offX) / edge), ty0 = Math.floor((cy - half - offY) / edge), ty1 = Math.floor((cy + half - offY) / edge);
    const tiles: T[] = [];
    for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) { const mx = offX + (tx + 0.5) * edge, my = offY + (ty + 0.5) * edge; const dx = mx - cx, dy = my - cy; const d = dx * dx + dy * dy, dist = Math.sqrt(d); const cos = dist < 1e-3 ? 0 : (dx * fwd[0] + dy * fwd[1]) / dist; const wd = dist < 1e-3 ? 0 : d * (0.885 - 0.565 * cos); tiles.push({ x: mx, y: my, d, wd, order: -1 }); }
    const byW = [...tiles].sort((a, b) => a.wd - b.wd), byP = [...tiles].sort((a, b) => a.d - b.d);
    byW.forEach((t, i) => (t.order = i < LIMIT ? i + 1 : -1));
    const ahead = (t: T) => (t.x - cx) * fwd[0] + (t.y - cy) * fwd[1] > 0 ? 1 : 0;
    const zs: S["zs"] = []; for (let l = 0; l <= 85; l += 1) { const zz = fitZoom(l); zs.push({ lat: l, z: zz, edge: tileEdge(l, zz) }); }
    return { tiles, edge, z, cx, cy, ax, ay, fwd, sel: Math.min(LIMIT, tiles.length), total: tiles.length, aheadWeighted: byW.slice(0, 20).reduce((s, t) => s + ahead(t), 0), aheadPlain: byP.slice(0, 20).reduce((s, t) => s + ahead(t), 0), zs };
  },
  draw(g, S) {
    backdrop(g, "terrain", false); const { ctx } = g; const p = pal("terrain");
    const PX = 16, PY = 36, PS = 300; const sc = PS / (WINDOW * 1.12); const mx = (x: number) => PX + PS / 2 + (x - S.cx) * sc, my = (y: number) => PY + PS / 2 + (y - S.cy) * sc;
    ctx.fillStyle = "#ffffff08"; ctx.fillRect(PX, PY, PS, PS);
    const col = ramp([[0, "#ffe9a8"], [0.5, "#6fd3a0"], [1, "#3b6fb0"]]); ctx.save(); ctx.beginPath(); ctx.rect(PX, PY, PS, PS); ctx.clip();
    for (const t of S.tiles) { const x = mx(t.x - S.edge / 2), y = my(t.y - S.edge / 2), w = S.edge * sc; if (t.order > 0) { ctx.fillStyle = css(col((t.order - 1) / (LIMIT - 1)), 0.55); ctx.fillRect(x + 1, y + 1, w - 2, w - 2); } else { ctx.fillStyle = "#ffffff0c"; ctx.fillRect(x + 1, y + 1, w - 2, w - 2); }
      ctx.strokeStyle = "#ffffff30"; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, w - 1); if (t.order > 0) { ctx.fillStyle = "#06090e"; ctx.font = "700 9px ui-sans-serif, system-ui"; ctx.textAlign = "center"; ctx.fillText(String(t.order), x + w / 2, y + w / 2 + 3); } }
    ctx.restore(); ctx.strokeStyle = "#ffd36b"; ctx.lineWidth = 1.5; ctx.setLineDash([5, 4]); const half = (WINDOW / 2) * sc; ctx.strokeRect(PX + PS / 2 - half, PY + PS / 2 - half, 2 * half, 2 * half); ctx.setLineDash([]);
    const ax = mx(S.ax), ay = my(S.ay); dot(ctx, ax, ay, 5, "#9cf0a8", 8); ctx.strokeStyle = "#9cf0a8"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax + S.fwd[0] * 26, ay + S.fwd[1] * 26); ctx.stroke(); dot(ctx, mx(S.cx), my(S.cy), 3, "#ffd36b", 4);
    tag(g, "window 28 km, zoom " + S.z + ", tiles " + (S.edge / 1000).toFixed(1) + " km", PX, PY - 14, { size: 10, maxW: 300 });
    tag(g, "first " + S.sel + " of " + S.total + " requested", PX, PY + PS + 16, { size: 10, maxW: 170 });
    tag(g, "of the first 20, ahead of centre: " + S.aheadWeighted + " (plain distance: " + S.aheadPlain + ")", 624, PY + PS + 16, { size: 9.5, align: "right", maxW: 300, color: "#9cf0a8" });
    // chart
    const CX = 372, CY = 56, CW = 244, CH = 250; ctx.fillStyle = "#ffffff0a"; ctx.fillRect(CX, CY, CW, CH);
    const lx = (l: number) => CX + (l / 85) * CW, lz = (z: number) => CY + CH - ((z - 8) / 6) * CH; const pts: [number, number][] = []; for (const q of S.zs) pts.push([lx(q.lat), lz(q.z)]); glowLine(ctx, pts, p.glow, 2, 6);
    ctx.strokeStyle = "#ffffff18"; ctx.lineWidth = 1; for (const z of [9, 10, 11, 12, 13]) { ctx.beginPath(); ctx.moveTo(CX, lz(z)); ctx.lineTo(CX + CW, lz(z)); ctx.stroke(); tag(g, "z" + z, CX - 4, lz(z), { size: 8.5, align: "right", maxW: 34 }); }
    for (const l of [0, 45, 68, 80]) { const q = S.zs[l]; dot(ctx, lx(l), lz(q.z), 3.5, "#ffd36b", 5); tag(g, l + " deg: " + (q.edge / 1000).toFixed(1) + " km", lx(l) + (l > 60 ? -6 : 8), lz(q.z) + (l === 0 ? -14 : 16), { size: 8.5, align: l > 60 ? "right" : "left", maxW: 110, color: "#ffd36b" }); }
    tag(g, "zoom for a 28 km window by latitude", CX, CY - 14, { size: 10, maxW: 250 }); tag(g, "latitude, 0 to 85 deg", CX + CW / 2, CY + CH + 14, { size: 9, align: "center", maxW: 160 });
  } });
