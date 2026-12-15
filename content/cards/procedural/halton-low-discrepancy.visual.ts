import { define, backdrop, tag, vignette, pal, rng } from "../../../packages/visuals/src/kit.ts";
// 256 Halton points in bases 2 and 3 with pbrt-v4's radical inverse (src/pbrt/util/lowdiscrepancy.h, Apache-2.0) beside 256
// seeded random points (mulberry32, seed 7), each in a square split into 8 x 8 cells.
const radicalInverse = (b: number, a: number) => { let inv = 1 / b, m = 1, rev = 0; while (a) { const nx = Math.floor(a / b); rev = rev * b + (a - nx * b); m *= inv; a = nx; } return Math.min(rev * m, 1 - 2 ** -53); };
type S = { R: [number, number][]; Hp: [number, number][] };
export default define<S>({ domain: "procedural", seed: 7, params: { points: 256, bases: "2,3" }, illustrative: false, animated: false,
  alt: "Two squares of 256 dots each over a faint 8 by 8 grid. The left square, labelled random, has orange dots that bunch into clumps in places and leave empty patches elsewhere. The right square, labelled Halton bases 2 and 3, has blue dots spread almost evenly, every grid cell holding a similar number with no clumps or holes.",
  setup: () => { const r = rng(7); const R: [number, number][] = [], Hp: [number, number][] = []; for (let i = 1; i <= 256; i++) { R.push([r(), r()]); Hp.push([radicalInverse(2, i), radicalInverse(3, i)]); } return { R, Hp }; },
  draw(g, s) { backdrop(g, "procedural", false); const p = pal("procedural"); const { ctx } = g; const S = 270, y0 = 52;
    const panel = (x0: number, pts: [number, number][], col: string) => { ctx.strokeStyle = "rgba(255,255,255,0.25)"; ctx.lineWidth = 1; ctx.strokeRect(x0, y0, S, S); ctx.strokeStyle = "rgba(255,255,255,0.07)"; ctx.beginPath(); for (let i = 1; i < 8; i++) { ctx.moveTo(x0 + (i * S) / 8, y0); ctx.lineTo(x0 + (i * S) / 8, y0 + S); ctx.moveTo(x0, y0 + (i * S) / 8); ctx.lineTo(x0 + S, y0 + (i * S) / 8); } ctx.stroke();
      ctx.fillStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 4; for (const [u, v] of pts) { ctx.beginPath(); ctx.arc(x0 + u * S, y0 + (1 - v) * S, 2.6, 0, Math.PI * 2); ctx.fill(); } ctx.shadowBlur = 0; };
    panel(36, s.R, "#ffb454"); panel(334, s.Hp, "#7cd0ff");
    vignette(g, 0.2); tag(g, "256 random points vs 256 Halton points", 16, 22, { maxW: 400, color: p.glow }); tag(g, "random", 171, 336, { align: "center", size: 10 }); tag(g, "Halton, bases 2 and 3", 469, 336, { align: "center", size: 10, color: "#7cd0ff" }); } });
