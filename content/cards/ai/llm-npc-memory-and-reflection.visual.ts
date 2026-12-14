import { define, backdrop, tag, hex, css, clamp, rrect, rng, ease } from "../../../packages/visuals/src/kit.ts";
// Scored memory recall and the reflection trigger, both simulated.
// Left: 36 memories (topic, importance 0..9, age). Every 1.17 s the character recalls for a query topic: take the 30 most relevant candidates (10x the 3 wanted),
// rescale relevance, importance and recency (0.99^whole hours since last use) to 0..1 across those candidates, add them, keep the top 3 and reset their last-use clock.
// Right: a time-lapse of new memories adding their importance until the sum passes 500, which triggers a reflection that stores three linked insights.
const TOPICS = ["farm", "market", "river"], N = 36, EV = 12, LOOP = 14, WANT = 3, OVER = 10;
type Mem = { id: number; topic: number; imp: number; born: number; last: number };
type Row = { m: Mem; rel: number; imp: number; rec: number; score: number; hours: number };
const nr = (v: number, a: number[]) => { const mn = Math.min(...a), mx = Math.max(...a); return mx === mn ? 0 : (v - mn) / (mx - mn); };
export default define<any>({ domain: "ai", seed: 21, params: { memories: N, candidates: WANT * OVER, keep: WANT, recencyBase: 0.99, reflectAbove: 500 }, illustrative: true, animated: true, seconds: LOOP, stillAt: 0.88,
  alt: "Two panels. On the left, six ranked memories for a recall query are drawn as stacked bars of relevance, importance and recency, with the top three marked as used; the query topic changes every few seconds and recalled memories get fresher so they tend to be picked again. On the right, a gauge fills as new memories add their importance until it passes a threshold line, then three insight boxes appear linked back to the memories they came from.",
  setup() { const r = rng(5); const mems: Mem[] = []; for (let i = 0; i < N; i++) { const born = -Math.floor(r() * 240); mems.push({ id: i + 1, topic: Math.floor(r() * 3), imp: Math.floor(r() * 10), born, last: born }); }
    const relNoise = mems.map(() => [r(), r(), r()]);
    const events: { q: number; now: number; rows: Row[]; top: number[] }[] = [];
    for (let e = 0; e < EV; e++) { const q = Math.floor(e / 4); const now = e * 6; const cands = mems.map((m) => ({ m, rel: (m.topic === q ? 0.72 + 0.26 * relNoise[m.id - 1][q] : 0.18 + 0.4 * relNoise[m.id - 1][q]) })).sort((a, b) => b.rel - a.rel).slice(0, WANT * OVER);
      const rec = cands.map((c) => Math.pow(0.99, Math.floor(now - c.m.last))); const rels = cands.map((c) => c.rel), imps = cands.map((c) => c.m.imp);
      const rows: Row[] = cands.map((c, i) => ({ m: { ...c.m }, rel: nr(c.rel, rels), imp: nr(c.m.imp, imps), rec: nr(rec[i], rec), score: 0, hours: now - c.m.last }));
      rows.forEach((x) => { x.score = x.rel + x.imp + x.rec; }); rows.sort((a, b) => b.score - a.score); const top = rows.slice(0, WANT).map((x) => x.m.id);
      for (const t of top) mems[t - 1].last = now; events.push({ q, now, rows: rows.slice(0, 6), top }); }
    const imps: number[] = []; let sum = 0, trig = -1; const r2 = rng(9); for (let i = 0; i < 140; i++) { const v = r2() < 0.5 ? Math.floor(r2() * 4) : 3 + Math.floor(r2() * 7); imps.push(v); sum += v; if (trig < 0 && sum > 500) trig = i; }
    const src = [0, 1, 2].map(() => [0, 1, 2].map(() => 1 + Math.floor(r2() * (trig))));
    return { events, imps, trig, src }; },
  draw(g, S) { backdrop(g, "ai", false); const { ctx } = g; const T = g.still ? LOOP * 0.88 : g.t * LOOP; const ev = S.events as { q: number; now: number; rows: Row[]; top: number[] }[];
    const e = Math.min(EV - 1, Math.floor(T / (LOOP / EV))); const ph = (T / (LOOP / EV)) - e; const E = ev[e];
    const C = { rel: "#60a5fa", imp: "#fbbf24", rec: "#6ee7b7" };
    ctx.fillStyle = "rgba(255,255,255,0.035)"; rrect(ctx, 12, 14, 392, 334, 8); ctx.fill(); rrect(ctx, 414, 14, 214, 334, 8); ctx.fill();
    tag(g, "recall: query topic is " + TOPICS[E.q], 22, 32, { size: 11, align: "left", maxW: 250 });
    tag(g, "36 memories, 30 candidates, top 3 used", 394, 32, { size: 9, align: "right", maxW: 200, color: "#8b9bb0" });
    const x0 = 118, unit = 66;
    E.rows.forEach((row, i) => { const y = 52 + i * 38; const used = i < WANT; ctx.globalAlpha = used ? 1 : 0.5;
      ctx.fillStyle = used ? "#eaf1f8" : "#8b9bb0"; ctx.font = "700 10px ui-sans-serif, system-ui, sans-serif"; ctx.textAlign = "left"; ctx.fillText("#" + row.m.id + " " + TOPICS[row.m.topic], 22, y + 12);
      ctx.fillStyle = "#8b9bb0"; ctx.font = "600 8px ui-sans-serif, system-ui, sans-serif"; ctx.fillText("imp " + row.m.imp + ", " + row.hours + " h since use", 22, y + 25);
      let x = x0; const grow = i === 0 ? 1 : 1; for (const [k, c] of [["rel", C.rel], ["imp", C.imp], ["rec", C.rec]] as [keyof Row, string][]) { const w = (row[k] as number) * unit * grow; ctx.fillStyle = css(hex(c), used ? 0.9 : 0.6); ctx.fillRect(x, y + 6, Math.max(0, w), 18); x += w; }
      ctx.strokeStyle = "rgba(255,255,255,0.12)"; ctx.strokeRect(x0 + 0.5, y + 6.5, unit * 3, 17);
      ctx.fillStyle = used ? "#eaf1f8" : "#8b9bb0"; ctx.font = "700 10px ui-sans-serif, system-ui, sans-serif"; ctx.fillText(row.score.toFixed(2), x0 + unit * 3 + 8, y + 19);
      if (used) { ctx.fillStyle = "#6ee7b7"; ctx.font = "700 9px ui-sans-serif, system-ui, sans-serif"; ctx.fillText("used", x0 + unit * 3 + 44, y + 19); } ctx.globalAlpha = 1; });
    const lx = 22, ly = 292; for (const [n, c] of [["relevance", C.rel], ["importance", C.imp], ["recency", C.rec]] as [string, string][]) { ctx.fillStyle = c; ctx.fillRect(lx + (n === "relevance" ? 0 : n === "importance" ? 78 : 164), ly, 10, 10); ctx.fillStyle = "#c8d4e3"; ctx.font = "600 9px ui-sans-serif, system-ui, sans-serif"; ctx.textAlign = "left"; ctx.fillText(n, lx + (n === "relevance" ? 15 : n === "importance" ? 93 : 179), ly + 9); }
    tag(g, "each part rescaled 0..1 over the candidates; recency = 0.99 ^ hours since last use", 22, 320, { size: 9, align: "left", maxW: 372, color: "#8b9bb0" });
    tag(g, "used memories get their clock reset, so they are favoured next time", 22, 336, { size: 9, align: "left", maxW: 372, color: "#8b9bb0" });
    // right panel
    const imps = S.imps as number[]; const trig = S.trig as number; const rate = trig / 11; const nMade = Math.min(trig + 1, Math.floor(T * rate) + 1); const reflected = T >= 11.4; const raw = imps.slice(0, nMade).reduce((a, b) => a + b, 0); const sum = reflected ? Math.round(raw * (1 - clamp((T - 11.5) / 1.5))) : raw;
    tag(g, "reflection trigger", 424, 32, { size: 11, align: "left", maxW: 180 }); tag(g, "time-lapse", 618, 32, { size: 9, align: "right", maxW: 80, color: "#8b9bb0" });
    const gx = 432, gy = 64, gh = 214, gw = 34, MAXV = 600; const Y = (v: number) => gy + gh - (v / MAXV) * gh;
    ctx.fillStyle = "rgba(255,255,255,0.06)"; ctx.fillRect(gx, gy, gw, gh); const fill = sum;
    ctx.fillStyle = css(hex(fill > 500 ? "#f472b6" : "#fbbf24"), 0.85); ctx.fillRect(gx, Y(fill), gw, gy + gh - Y(fill));
    ctx.strokeStyle = "#f472b6"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(gx - 6, Y(500)); ctx.lineTo(gx + gw + 6, Y(500)); ctx.stroke(); ctx.lineWidth = 1;
    ctx.fillStyle = "#f9a8d4"; ctx.font = "700 9px ui-sans-serif, system-ui, sans-serif"; ctx.textAlign = "left"; ctx.fillText("500", gx + gw + 9, Y(500) + 3); ctx.fillStyle = "#8b9bb0"; ctx.fillText("0", gx + gw + 9, gy + gh);
    tag(g, "sum " + sum, gx + gw / 2, gy + gh + 16, { size: 10, align: "center", maxW: 70 }); tag(g, "memories since last: " + (T >= 12.9 ? 0 : nMade), gx + 60, gy + gh + 32, { size: 9, align: "center", maxW: 150, color: "#8b9bb0" });
    const src = S.src as number[][]; for (let k = 0; k < 3; k++) { const at = 11.5 + k * 0.35; if (T < at) continue; const u = ease(clamp((T - at) / 0.4)); const fade = T > 13.5 ? clamp(1 - (T - 13.5) / 0.5) : 1; const by = 72 + k * 70; const bx = 498; ctx.globalAlpha = u * fade;
      ctx.strokeStyle = "rgba(244,114,182,0.5)"; ctx.beginPath(); ctx.moveTo(gx + gw, Y(500)); ctx.lineTo(bx, by + 22); ctx.stroke();
      ctx.fillStyle = "rgba(244,114,182,0.14)"; rrect(ctx, bx, by, 120, 54, 6); ctx.fill(); ctx.strokeStyle = "rgba(244,114,182,0.7)"; rrect(ctx, bx, by, 120, 54, 6); ctx.stroke();
      ctx.fillStyle = "#eaf1f8"; ctx.font = "700 10px ui-sans-serif, system-ui, sans-serif"; ctx.textAlign = "left"; ctx.fillText("insight " + (k + 1), bx + 8, by + 16); ctx.fillStyle = "#c8d4e3"; ctx.font = "600 9px ui-sans-serif, system-ui, sans-serif"; ctx.fillText("from memories", bx + 8, by + 31); ctx.fillText(src[k].join(", "), bx + 8, by + 45); ctx.globalAlpha = 1; }
    tag(g, "above 500: ask for 3 insights, store each with links", 424, 336, { size: 9, align: "left", maxW: 196, color: "#8b9bb0" }); } });
