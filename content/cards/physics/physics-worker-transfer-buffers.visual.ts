import { define, backdrop, tag, hex, css, clamp, glowLine } from "../../../packages/visuals/src/kit.ts";
// A physics "worker" run for real. Twelve balls bounce in a box, stepped at a fixed 1/60 s with the accumulator loop: add the frame time, cap the
// total at ten steps, run whole steps. Results are written into a flat Float32Array at the slot offsets (8 floats per body) and the "main thread"
// draws from the newest array. Around 6.0 s the worker is blocked for half a second; when it wakes, the capped accumulator runs exactly ten catch-up
// steps and the simulation clock falls behind real time by the rest.
const DT = 1 / 60, CAP = 10 * DT, LOOP = 12, NB = 12, STALL0 = 6.0, STALL1 = 6.5;
type Rec = { t: number; n: number; acc: number; sim: number };
export default define<any>({ domain: "physics", seed: 4, params: { fixedStep: DT, accumulatorCapSteps: 10, bodies: NB, floatsPerBody: 8, stallSeconds: 0.5 }, illustrative: true, animated: true, seconds: LOOP, stillAt: 6.62 / LOOP,
  alt: "A box with twelve bouncing balls drawn from a flat array of numbers, above a scrolling timeline. A row of ticks marks the worker's fixed steps: they are evenly spaced, then a half-second gap appears where the worker was blocked, followed by a burst of ten steps at once. Below, a plot of the accumulator climbs during the gap and is clipped at a cap line labelled ten steps. Captions give how many steps ran in the burst and how far simulated time now lags real time.",
  setup() { // run the worker loop in 1 ms ticks over the loop
    const Ar = new Float32Array(NB * 8); const px = new Float64Array(NB), py = new Float64Array(NB), vx = new Float64Array(NB), vy = new Float64Array(NB); let s = 7; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let i = 0; i < NB; i++) { px[i] = 0.08 + 0.84 * rnd(); py[i] = 0.2 + 0.7 * rnd(); vx[i] = (rnd() - 0.5) * 0.9; vy[i] = (rnd() - 0.5) * 0.4; }
    const steps: { t: number; sim: number; snap: Float32Array }[] = []; const recs: Rec[] = []; let acc = 0, last = 0, sim = 0, nsteps = 0;
    const stepWorld = () => { for (let i = 0; i < NB; i++) { vy[i] -= 1.6 * DT; px[i] += vx[i] * DT; py[i] += vy[i] * DT; if (py[i] < 0.04) { py[i] = 0.04; vy[i] = -vy[i] * 0.9; } if (px[i] < 0.04) { px[i] = 0.04; vx[i] = -vx[i]; } if (px[i] > 0.96) { px[i] = 0.96; vx[i] = -vx[i]; } if (py[i] > 0.96) { py[i] = 0.96; vy[i] = -Math.abs(vy[i]); } Ar[i * 8] = px[i]; Ar[i * 8 + 1] = py[i]; Ar[i * 8 + 2] = vx[i]; Ar[i * 8 + 3] = vy[i]; } sim += DT; };
    for (let ms = 0; ms <= LOOP * 1000; ms += 2) { const now = ms / 1000; if (now >= STALL0 && now < STALL1) { recs.push({ t: now, n: 0, acc: Math.min(acc + (now - last), 99), sim }); continue; }
      acc += now - last; last = now; const raw = acc; if (acc > CAP) acc = CAP; let n = 0; while (acc >= DT - 1e-9) { stepWorld(); steps.push({ t: now, sim, snap: Float32Array.from(Ar) }); acc -= DT; n++; nsteps++; } recs.push({ t: now, n, acc: raw, sim }); }
    return { steps, recs }; },
  draw(g, S) { backdrop(g, "physics", false); const { ctx } = g; const T = g.still ? 6.62 : g.t * LOOP; const steps = S.steps as { t: number; sim: number; snap: Float32Array }[]; const recs = S.recs as Rec[];
    let k = 0; { let lo = 0, hi = steps.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (steps[m].t <= T) lo = m; else hi = m - 1; } k = lo; }
    const cur = steps[k]; const bx = 24, by = 18, bw = 250, bh = 170;
    ctx.fillStyle = "rgba(255,255,255,0.04)"; ctx.fillRect(bx, by, bw, bh); ctx.strokeStyle = "rgba(255,255,255,0.18)"; ctx.strokeRect(bx + 0.5, by + 0.5, bw, bh);
    for (let i = 0; i < NB; i++) { const x = bx + cur.snap[i * 8] * bw, y = by + bh - cur.snap[i * 8 + 1] * bh; ctx.fillStyle = css(hex(["#6ee7b7", "#60a5fa", "#fbbf24", "#f472b6"][i % 4]), 0.9); ctx.beginPath(); ctx.arc(x, y, 7, 0, 6.3); ctx.fill(); }
    // array strip
    const ax = 296, ay = 18; tag(g, "Float32Array (transferred each step)", ax + 150, ay + 6, { size: 9, align: "center", maxW: 300 });
    for (let i = 0; i < NB; i++) { const cx = ax + (i % 6) * 52, cy = ay + 30 + Math.floor(i / 6) * 54; for (let j = 0; j < 4; j++) { const v = cur.snap[i * 8 + j]; ctx.fillStyle = "rgba(110,231,183," + (0.15 + 0.5 * clamp(Math.abs(v))) + ")"; ctx.fillRect(cx + j * 11, cy, 10, 10); } ctx.fillStyle = "rgba(139,155,176,0.9)"; ctx.font = "600 8px ui-sans-serif, system-ui, sans-serif"; ctx.textAlign = "left"; ctx.fillText("body " + i, cx, cy + 22); ctx.fillText("@" + i * 8, cx, cy + 32); }
    tag(g, "slot offset = body index x 8 floats", ax + 150, ay + 142, { size: 9, align: "center", maxW: 300, color: "#8b9bb0" });
    // timeline
    const tx0 = 24, tx1 = 616, W = 2.0, t0 = T - 1.5; const X = (t: number) => tx0 + ((t - t0) / W) * (tx1 - tx0);
    const row = (y: number, label: string) => { ctx.fillStyle = "rgba(255,255,255,0.035)"; ctx.fillRect(tx0, y, tx1 - tx0, 38); ctx.fillStyle = "rgba(139,155,176,0.95)"; ctx.font = "600 9px ui-sans-serif, system-ui, sans-serif"; ctx.textAlign = "left"; ctx.fillText(label, tx0 + 4, y + 10); };
    row(204, "worker: fixed steps"); row(248, "main thread: frames (60 Hz)"); row(292, "accumulator (cap line = 10 steps)");
    ctx.save(); ctx.beginPath(); ctx.rect(tx0, 196, tx1 - tx0, 150); ctx.clip();
    for (const st of steps) { if (st.t < t0 - 0.05 || st.t > T + 0.5) continue; const x = X(st.sim); ctx.fillStyle = st.t >= STALL1 && st.t < STALL1 + 0.02 ? "#fbbf24" : "#6ee7b7"; if (st.t > T) ctx.fillStyle = "rgba(110,231,183,0.15)"; ctx.fillRect(X(st.t) - 0.5, 218, 1.6, 20); void x; }
    for (let f = Math.ceil(t0 * 60); f / 60 < T + 0.5; f++) { const x = X(f / 60); ctx.fillStyle = f / 60 <= T ? "rgba(96,165,250,0.8)" : "rgba(96,165,250,0.15)"; ctx.fillRect(x - 0.5, 264, 1.2, 14); }
    // stall band
    ctx.fillStyle = "rgba(255,107,107,0.12)"; ctx.fillRect(X(STALL0), 196, X(STALL1) - X(STALL0), 150); ctx.fillStyle = "#ff9a9a"; ctx.font = "600 9px ui-sans-serif, system-ui, sans-serif"; ctx.textAlign = "center"; ctx.fillText("worker blocked 0.5 s", (X(STALL0) + X(STALL1)) / 2, 348 - 4);
    // accumulator plot
    const capY = 296 + 6, baseY = 296 + 36, hh = baseY - capY - 4; ctx.strokeStyle = "rgba(255,200,87,0.8)"; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(tx0, capY + 4); ctx.lineTo(tx1, capY + 4); ctx.stroke(); ctx.setLineDash([]);
    ctx.beginPath(); let first = true; for (const r of recs) { if (r.t < t0 - 0.02 || r.t > T) continue; const v = Math.min(r.acc / CAP, 1.0); const y = baseY - v * (baseY - capY - 4); const x = X(r.t); if (first) { ctx.moveTo(x, y); first = false; } else ctx.lineTo(x, y); } ctx.strokeStyle = "#60a5fa"; ctx.lineWidth = 1.5; ctx.stroke(); void hh;
    ctx.restore(); ctx.strokeStyle = "rgba(255,255,255,0.75)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(T) + 0.5, 196); ctx.lineTo(X(T) + 0.5, 336); ctx.stroke();
    const lag = T - cur.sim; const burst = recs.filter((r) => r.t <= T && r.t > T - 0.6).reduce((m, r) => Math.max(m, r.n), 0);
    tag(g, "sim clock " + cur.sim.toFixed(2) + " s   real clock " + T.toFixed(2) + " s   behind by " + Math.max(0, lag).toFixed(2) + " s", 24 + 230, 193, { size: 9, align: "center", maxW: 440 });
    if (burst > 1) tag(g, burst + " steps in one go, then capped", X(STALL1) + 8, 213, { size: 9, align: "left", maxW: 190, color: "#ffd98a" }); } });
