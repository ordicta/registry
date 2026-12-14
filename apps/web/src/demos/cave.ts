import { run, C, text, slider, btn, rng, type Demo } from "./kit.ts";
// Cellular automata caves. The grid starts as seeded random rock. Each pass applies the 4-5 rule with the eight
// neighbours (rot.js's default born 5-8, survive 4-8): a rock cell stays rock with 4 or more rock neighbours, an empty
// cell turns to rock with 5 or more. After five passes, separate open regions are found by flood fill and coloured,
// then joined one at a time to the main region by digging an L-shaped tunnel between their closest cells, as rot.js's
// connect() does. "Edges" switches between counting cells beyond the border as rock and skipping them (rot.js skips
// them, which leaves the border open).
const GW = 64, GH = 40, PASSES = 5, PER = 26;
type Frame = { g: Uint8Array; label: string; region?: Int32Array; tunnels?: number[] };
export default (el: HTMLElement, animated: boolean) => {
  let seed = 11, fill = 0.5, edgeRock = true; let eb: HTMLButtonElement | null = null; let frames: Frame[] = [];
  const build = () => { const R = rng(seed); let g = new Uint8Array(GW * GH); for (let i = 0; i < g.length; i++) g[i] = R() < fill ? 1 : 0; frames = [{ g: g.slice(), label: "random fill, " + Math.round(fill * 100) + "% rock" }];
    for (let p = 1; p <= PASSES; p++) { const n = new Uint8Array(GW * GH); for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { let c = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= GW || Y >= GH) { if (edgeRock) c++; } else c += g[Y * GW + X]; }
        const cur = g[y * GW + x]; n[y * GW + x] = cur ? (c >= 4 ? 1 : 0) : (c >= 5 ? 1 : 0); } g = n; frames.push({ g: g.slice(), label: "after pass " + p + " of the 4-5 rule" }); }
    const region = new Int32Array(GW * GH).fill(-1); const sizes: number[] = []; let nr = 0;
    for (let i = 0; i < g.length; i++) if (!g[i] && region[i] < 0) { const st = [i]; region[i] = nr; let sz = 0; while (st.length) { const q = st.pop()!; sz++; const x = q % GW, y = (q / GW) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= GW || Y >= GH) continue; const j = Y * GW + X; if (!g[j] && region[j] < 0) { region[j] = nr; st.push(j); } } } sizes.push(sz); nr++; }
    frames.push({ g: g.slice(), region: region.slice(), label: nr + (nr === 1 ? " open region" : " open regions, each its own colour") });
    if (nr > 1) { const main = sizes.indexOf(Math.max(...sizes)); const joined = new Set([main]); const tunnels: number[] = []; const gg = g.slice();
      const J = rng(seed * 7 + 1); const closest = (from: number, wantJoined: boolean) => { let bd = 1e9, bj = -1; const fx = from % GW, fy = (from / GW) | 0; for (let j = 0; j < gg.length; j++) { if (gg[j] || region[j] < 0 || joined.has(region[j]) !== wantJoined) continue; const dd = (fx - (j % GW)) ** 2 + (fy - ((j / GW) | 0)) ** 2; if (dd < bd) { bd = dd; bj = j; } } return [bj, bd]; };
      while (joined.size < nr) { // as rot.js _getFromTo: pick a random cell on the smaller side, take the closest cell on the other side; up to 5 tries for a short gap
        let ba = 0, bb = 0; const inJ: number[] = [], outJ: number[] = []; for (let i = 0; i < gg.length; i++) if (!gg[i] && region[i] >= 0) (joined.has(region[i]) ? inJ : outJ).push(i);
        for (let t = 0; t < 5; t++) { let dd: number; if (inJ.length < outJ.length) { bb = inJ[Math.floor(J() * inJ.length)]; [ba, dd] = closest(bb, false); } else { ba = outJ[Math.floor(J() * outJ.length)]; [bb, dd] = closest(ba, true); } if (dd < 64) break; }
        const r = region[ba]; let x = ba % GW, y = (ba / GW) | 0; const tx = bb % GW, ty = (bb / GW) | 0; while (x !== tx) { x += Math.sign(tx - x); const k = y * GW + x; if (gg[k]) { gg[k] = 0; tunnels.push(k); } } while (y !== ty) { y += Math.sign(ty - y); const k = y * GW + x; if (gg[k]) { gg[k] = 0; tunnels.push(k); } }
        for (let i = 0; i < region.length; i++) if (region[i] === r) region[i] = main; joined.add(r); }
      tunnels.forEach((q) => { region[q] = main; }); frames.push({ g: gg, region, tunnels, label: tunnels.length + " cells dug to join every region" }); } };
  build();
  const d: Demo = { frames: PER * 9, fps: 30, aspect: 0.78, caption: "Random rock is smoothed by a neighbour-count rule into caves, then cut-off pockets are found and joined by short tunnels", render(ctx, w, h, k) {
    const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const fi = Math.min(frames.length - 1, Math.floor(k / PER)); const F = frames[fi]; const cs = Math.min((w - 20) / GW, (h - 60) / GH), x0 = (w - cs * GW) / 2, y0 = 26;
    const hues = [c.a1, c.a2, c.a3, "#6fd36a", "#ff6fa8", "#facc15", "#38bdf8", "#f97316"]; const rs = F.region ? Array.from(new Set(Array.from(F.region).filter((v) => v >= 0))) : [];
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const i = y * GW + x; if (F.g[i]) { ctx.fillStyle = c.line; ctx.globalAlpha = 1; } else if (F.region) { ctx.fillStyle = hues[rs.indexOf(F.region[i]) % hues.length]; ctx.globalAlpha = 0.55; } else { ctx.fillStyle = c.a1; ctx.globalAlpha = 0.18; } ctx.fillRect(x0 + x * cs, y0 + y * cs, cs + 0.3, cs + 0.3); }
    ctx.globalAlpha = 1; if (F.tunnels) { ctx.fillStyle = c.ink; F.tunnels.forEach((i) => ctx.fillRect(x0 + (i % GW) * cs, y0 + ((i / GW) | 0) * cs, cs, cs)); }
    let rock = 0; for (let i = 0; i < F.g.length; i++) rock += F.g[i];
    text(ctx, F.label, x0, 16, c.ink, 11); text(ctx, "rock " + Math.round((100 * rock) / F.g.length) + "%; rock stays with 4+ rock neighbours, empty fills with 5+", x0, y0 + GH * cs + 16, c.mut, 10);
    text(ctx, "edges count as " + (edgeRock ? "rock" : "nothing (rot.js)") + "; white: dug tunnel cells", x0, y0 + GH * cs + 30, c.mut, 10); },
    extra(bar, refresh) { btn(bar, "New seed", () => { seed++; build(); refresh(); }); eb = btn(bar, "Edges: rock", () => { edgeRock = !edgeRock; if (eb) eb.textContent = edgeRock ? "Edges: rock" : "Edges: open"; build(); refresh(); }); slider(bar, "fill %", 40, 60, 1, 50, (v) => { fill = v / 100; build(); refresh(); }); } };
  return run(el, d, animated);
};
