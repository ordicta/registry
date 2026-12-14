import { define, backdrop, tag, vignette, pal, glowLine, dot, W, H } from "../../../packages/visuals/src/kit.ts";
// A guard run by a finite state machine with Yuka's structure: enter, execute and exit per state, changeTo remembers
// the previous state, revert goes back, and a global state runs before the current one. Idle waits, Patrol walks four
// waypoints, Chase follows an intruder in sight, and Flinch (entered from the global state when a stone hits) reverts
// to whatever the guard was doing. 40 simulated seconds: the path is coloured by state, and the strip at the bottom
// is the state over time with the change points the machine recorded.
type St = "Idle" | "Patrol" | "Chase" | "Flinch";
const WP: [number, number][] = [[0.12, 0.18], [0.88, 0.22], [0.82, 0.82], [0.18, 0.78]];
function simulate(steps: number, sight: number) { const DT = 1 / 30; let x = WP[0][0], y = WP[0][1], wp = 1, t = 0; let cur: St = "Idle", prev: St | null = null; const out: { x: number; y: number; s: St }[] = []; const changes: { k: number; to: St }[] = [];
  const change = (s: St, k: number) => { prev = cur; cur = s; t = 0; changes.push({ k, to: s }); };
  const move = (tx: number, ty: number, sp: number) => { const dx = tx - x, dy = ty - y, d = Math.hypot(dx, dy); if (d > 1e-6) { const s = Math.min(d, sp * DT); x += (dx / d) * s; y += (dy / d) * s; } return d; };
  for (let k = 0; k < steps; k++) { const a = k * DT * 0.35, ix = 0.5 + 0.42 * Math.cos(a) * Math.sin(a * 0.7 + 1), iy = 0.5 + 0.36 * Math.sin(a * 1.3), see = Math.hypot(ix - x, iy - y);
    if (k > 0 && k % 170 === 0 && cur !== "Flinch") change("Flinch", k); // global state: a stone hit
    else if (cur === "Idle") { t += DT; if (see < sight) change("Chase", k); else if (t > 1.2) change("Patrol", k); }
    else if (cur === "Patrol") { if (see < sight) change("Chase", k); else if (move(WP[wp][0], WP[wp][1], 0.22) < 0.01) { wp = (wp + 1) % 4; if (wp === 0) change("Idle", k); } }
    else if (cur === "Chase") { if (move(ix, iy, 0.31) > sight * 1.5) change("Patrol", k); }
    else { t += DT; if (t > 0.6 && prev) change(prev, k); } // revert
    out.push({ x, y, s: cur }); }
  return { out, changes }; }
export default define<null>({ domain: "ai", seed: 31, params: { seconds: 40, sight: 0.22, stoneEverySteps: 170 }, illustrative: true, animated: false,
  alt: "A top-down field with four waypoints joined by a dashed loop. A guard's path over 40 simulated seconds is drawn as a glowing line whose colour shows its state: blue while patrolling the loop, orange where it breaks off to chase an intruder, violet loops where it flinched after a stone hit and then went back to what it was doing, and grey dots where it idled. A strip along the bottom shows the state over time as coloured bands.",
  setup: () => null,
  draw(g) { backdrop(g, "ai"); const { ctx } = g; const p = pal("ai"); const col: Record<St, string> = { Idle: "#9aa6b4", Patrol: p.a, Chase: "#ffb454", Flinch: "#c79bff" };
    const { out, changes } = simulate(1200, 0.22); const fx = 40, fy = 40, fw = W - 80, fh = H - 110, X = (u: number) => fx + u * fw, Y = (v: number) => fy + v * fh;
    ctx.strokeStyle = "rgba(255,255,255,0.18)"; ctx.setLineDash([5, 5]); ctx.beginPath(); WP.forEach(([a, b], i) => (i ? ctx.lineTo(X(a), Y(b)) : ctx.moveTo(X(a), Y(b)))); ctx.closePath(); ctx.stroke(); ctx.setLineDash([]);
    WP.forEach(([a, b]) => dot(ctx, X(a), Y(b), 4, "rgba(255,255,255,0.5)"));
    let run: [number, number][] = [], rs: St = out[0].s; const flush = () => { if (run.length > 1) glowLine(ctx, run, col[rs], 2.2, 6); };
    for (const q of out) { if (q.s !== rs) { flush(); run = run.slice(-1); rs = q.s; } run.push([X(q.x), Y(q.y)]); } flush();
    out.forEach((q, i) => { if (q.s === "Idle" && i % 12 === 0) dot(ctx, X(q.x), Y(q.y), 2.5, col.Idle); });
    const sy = H - 52, sw = W - 80; out.forEach((q, i) => { ctx.fillStyle = col[q.s]; ctx.fillRect(40 + (i / out.length) * sw, sy, sw / out.length + 0.6, 14); });
    changes.forEach((c) => { ctx.fillStyle = "rgba(255,255,255,0.6)"; ctx.fillRect(40 + (c.k / out.length) * sw, sy - 3, 1, 20); });
    (["Idle", "Patrol", "Chase", "Flinch"] as St[]).forEach((s, i) => tag(g, s, 40 + i * 92, H - 18, { color: col[s], size: 10 }));
    tag(g, changes.length + " state changes in 40 s", W - 40, H - 18, { align: "right", size: 10 });
    vignette(g, 0.2); tag(g, "Finite state machine: a guard's path coloured by its current state", 16, 16, { maxW: 600, color: p.glow }); } });
