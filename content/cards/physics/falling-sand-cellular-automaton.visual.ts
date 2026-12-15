import { define, backdrop, tag, vignette, pal, rng } from "../../../packages/visuals/src/kit.ts";
// Falling-sand rules after Sandspiel (crate/src/lib.rs and species.rs, MIT), run for 900 steps on a 160 x 90 grid: sand and water
// pour from two spouts onto stone ledges; sand slides off and piles on the floor, water runs off and spreads flat into a basin.
type S = Record<string, never>;
const GW = 160, GH = 90, E = 0, SA = 1, WA = 2, ST = 3;
export default define<S>({ domain: "physics", seed: 4, params: { grid: "160x90", steps: 900 }, illustrative: true, animated: false,
  alt: "A pixel-grid scene on a dark background after sand and water have poured from two spouts at the top. On the left, yellow sand has slid down a sloped grey stone ledge, leaving a few grains on it, and built a tall heap with straight slopes on the floor against a stone wall. On the right, blue water has run off the other ledge and spread into a flat, level pool that fills the basin between two walls, with a thin trickle across the middle floor. A label gives the grid size and the number of steps simulated.",
  setup: () => ({}),
  draw(g) { backdrop(g, "physics", false); const p = pal("physics"); const { ctx } = g; const r = rng(4); const sp = new Uint8Array(GW * GH), ra = new Uint8Array(GW * GH), ck = new Uint8Array(GW * GH); let gen = 0;
    const I = (x: number, y: number) => y * GW + x; const get = (x: number, y: number) => (x < 0 || y < 0 || x >= GW || y >= GH ? ST : sp[I(x, y)]);
    const put = (x: number, y: number, s: number, a: number) => { if (x < 0 || y < 0 || x >= GW || y >= GH) return; const i = I(x, y); sp[i] = s; ra[i] = a; ck[i] = (gen + 1) & 255; };
    for (let x = 18; x < 62; x++) sp[I(x, 44 + Math.floor((x - 18) / 4))] = ST; for (let x = 92; x < 140; x++) sp[I(x, 50 - Math.floor((x - 92) / 6))] = ST; for (let y = 66; y < GH; y++) { sp[I(52, y)] = ST; sp[I(110, y)] = ST; }
    for (let st = 0; st < 900; st++) { gen = (gen + 1) & 255; const flip = st % 2 === 1;
      for (let xx = 0; xx < GW; xx++) { const x = flip ? GW - 1 - xx : xx; for (let y = 0; y < GH; y++) { const i = I(x, y), s = sp[i]; if (s === E || s === ST || ((ck[i] - gen) & 255) === 1) continue; const a = ra[i], dx = r() < 0.5 ? -1 : 1;
        if (s === SA) { const b = get(x, y + 1); if (b === E) { put(x, y, E, 0); put(x, y + 1, SA, a); } else if (get(x + dx, y + 1) === E) { put(x, y, E, 0); put(x + dx, y + 1, SA, a); } else if (b === WA) { put(x, y, WA, ra[I(x, y + 1)]); put(x, y + 1, SA, a); } }
        else { if (get(x, y + 1) === E) { put(x, y, E, 0); put(x, y + 1, WA, a); } else if (get(x + dx, y + 1) === E) { put(x, y, E, 0); put(x + dx, y + 1, WA, a); } else if (get(x - dx, y + 1) === E) { put(x, y, E, 0); put(x - dx, y + 1, WA, a); }
          else { const sd = a % 2 === 0 ? 1 : -1; if (get(x + sd, y) === E && get(x + 2 * sd, y) === E) { put(x, y, E, 0); put(x + 2 * sd, y, WA, a); } else if (get(x + sd, y) === E) { put(x, y, E, 0); put(x + sd, y, WA, a); } else put(x, y, WA, a + 1); } } } }
      if (st < 700) { const x = 30 + Math.floor(r() * 6); if (get(x, 0) === E) put(x, 0, SA, Math.floor(r() * 60)); const x2 = 118 + Math.floor(r() * 5); if (get(x2, 0) === E) put(x2, 0, WA, Math.floor(r() * 60)); } }
    const cs = 4, ox = 0, oy = 0; for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const s = sp[I(x, y)]; if (s === E) continue; const v = ra[I(x, y)] % 30; ctx.fillStyle = s === SA ? "rgb(" + (215 + (v >> 1)) + "," + (178 + v) + ",92)" : s === WA ? "rgb(48," + (118 + v) + ",228)" : "rgb(112,118,130)"; ctx.fillRect(ox + x * cs, oy + y * cs, cs, cs); }
    vignette(g, 0.2); tag(g, "Falling sand: 160 x 90 cells after 900 steps", 16, 18, { maxW: 440, color: p.glow }); } });
