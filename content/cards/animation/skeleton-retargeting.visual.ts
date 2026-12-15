import { define, backdrop, tag, vignette, pal } from "../../../packages/visuals/src/kit.ts";
// Retargeting following three.js SkeletonUtils.retarget (examples/jsm/utils/SkeletonUtils.js, MIT), in 2D: a short source walker drives a target with
// legs 1.5 times longer. Middle: copying world joint positions drags the target's joints onto the source's, so its bones shrink. Right: copying world
// rotations, keeping the target's bone lengths and scaling only the hip translation by 1.5 keeps proportions and planted feet. Each rig is drawn as
// an onion-skin strip over one stride, with foot contacts marked on the ground.
type V = [number, number]; type S = { hip: V[]; poses: { a: number[]; k: number[] }[] };
const foot = (a: number, kn: number, L: number): V => [0.5 * L * (Math.sin(a) + Math.sin(a + kn)), -0.5 * L * (Math.cos(a) + Math.cos(a + kn))];
const knee = (a: number, L: number): V => [0.5 * L * Math.sin(a), -0.5 * L * Math.cos(a)];
const F = 7;
export default define<S>({ domain: "animation", seed: 2, params: { frames: F, legRatio: 1.5, hipScale: 1.5 }, illustrative: true, animated: false,
  alt: "Three walking stick figures, each drawn as a faded strip of seven poses across one stride over a ground line. Left, the short purple source walker. Middle, a taller blue target made by copying the source's joint positions: its legs shrink to the source's length and its body sits at the source's height, so its proportions are lost. Right, the same tall target retargeted by copying bone rotations and scaling only the hip movement: it keeps its long legs, takes longer steps, and the orange marks under its feet show they stay in place while planted.",
  setup: () => { const hip: V[] = [], poses: { a: number[]; k: number[] }[] = []; let x = 0; const SUB = 40;
    for (let i = 0; i <= F * SUB; i++) { const t = i / (F * SUB) / 2, t2 = (i + 1) / (F * SUB) / 2; const P = (tt: number) => { const ph = tt * Math.PI * 4; const a = 0.42 * Math.sin(ph); return { a: [a, -a], k: [-0.8 * Math.max(0, Math.cos(ph)), -0.8 * Math.max(0, -Math.cos(ph))] }; };
      const p = P(t), q = P(t2); const fl = p.a.map((a, j) => foot(a, p.k[j], 1)); if (i % SUB === 0) { hip.push([x, -Math.min(fl[0][1], fl[1][1])]); poses.push(p); }
      const st = fl[0][1] < fl[1][1] ? 0 : 1; x -= foot(q.a[st], q.k[st], 1)[0] - fl[st][0]; } return { hip, poses }; },
  draw(g, s) { backdrop(g, "animation", false); const p = pal("animation"); const { ctx } = g; const gy = 300, U = 70;
    const strip = (x0: number, col: string, mode: "src" | "pos" | "rot") => { ctx.strokeStyle = "rgba(255,255,255,0.2)"; ctx.beginPath(); ctx.moveTo(x0 - 20, gy); ctx.lineTo(x0 + 190, gy); ctx.stroke();
      s.poses.forEach((ps, f) => { const L = mode === "src" ? 1 : 1.5, sc = mode === "rot" ? 1.5 : 1; const h = s.hip[f]; const hip: V = [h[0] * sc, h[1] * sc]; const S2 = (v: V): V => [x0 + v[0] * U, gy - v[1] * U];
        ctx.globalAlpha = 0.25 + 0.75 * (f / (F - 1)); ctx.strokeStyle = col; ctx.lineWidth = 2.4; ctx.lineCap = "round";
        for (let j = 0; j < 2; j++) { let kn: V, ft: V; if (mode === "pos") { const k1 = knee(ps.a[j], 1), f1 = foot(ps.a[j], ps.k[j], 1); kn = [h[0] + k1[0], h[1] + k1[1]]; ft = [h[0] + f1[0], h[1] + f1[1]]; }
          else { const k1 = knee(ps.a[j], L), f1 = foot(ps.a[j], ps.k[j], L); kn = [hip[0] + k1[0], hip[1] + k1[1]]; ft = [hip[0] + f1[0], hip[1] + f1[1]]; }
          const base = mode === "pos" ? h : hip; const A = S2(base), B = S2(kn), C2 = S2(ft); ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.lineTo(C2[0], C2[1]); ctx.stroke();
          if (ft[1] < 0.02) { ctx.fillStyle = "#ffb454"; ctx.fillRect(C2[0] - 2, gy + 2, 4, 3); } }
        const base = mode === "pos" ? h : hip; const top = S2([base[0], base[1] + (mode === "src" || mode === "pos" ? 0.55 : 0.82)]), A = S2(base); ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(top[0], top[1]); ctx.stroke(); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(top[0], top[1] - 7, 6, 0, Math.PI * 2); ctx.fill(); });
      ctx.globalAlpha = 1; };
    strip(28, "#b39cff", "src"); strip(236, "rgba(92,200,255,0.8)", "pos"); strip(436, p.glow, "rot");
    tag(g, "source (legs 1.0)", 90, 326, { align: "center", size: 10 }); tag(g, "copy joint positions", 300, 326, { align: "center", size: 10 }); tag(g, "copy rotations, hip x 1.5", 520, 326, { align: "center", size: 10 });
    vignette(g, 0.12); tag(g, "Skeleton retargeting: rotations transfer, proportions stay", 16, 18, { maxW: 600, color: p.glow }); } });
