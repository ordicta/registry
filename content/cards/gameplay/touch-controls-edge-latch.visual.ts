import { define, backdrop, vignette, tag, pal, css, rrect, dot, line, arrow, INK, MUTED, rng } from "../../../packages/visuals/src/kit.ts";
// Timeline of fixed steps vs a short tap: without latch missed, with latch held until next step.
export default define<null>({ domain: "gameplay", seed: 41, params: { stepMs: 16 }, illustrative: true, animated: true, seconds: 8, stillAt: 5,
  alt: "On the left, a phone-style control pad with a D-pad and two buttons, a finger tapping the A button briefly. On the right, two timelines with vertical lines for fixed game steps. A short tap that begins and ends between two steps is missed when input is read only at steps; with latching the press stays held until the next step reads it, shown as an extended bar.",
  setup: () => null,
  draw(g) { backdrop(g, "gameplay", false); const { ctx } = g; const T = g.t % 8;
    // pad
    const cx = 110, cy = 190, a = 30; ctx.fillStyle = "#2a2640";
    ctx.fillRect(cx - a / 2, cy - a * 1.5, a, a * 3); ctx.fillRect(cx - a * 1.5, cy - a / 2, a * 3, a);
    ctx.fillStyle = "#4a4468"; ctx.fillRect(cx - a / 2 + 2, cy - a * 1.5 + 2, a - 4, a - 4);
    const tapPhase = (T % 2) / 2; const tapping = tapPhase > 0.3 && tapPhase < 0.42;
    dot(ctx, 200, 160, 20, tapping ? "#ffd25a" : "#3a6fb0"); ctx.fillStyle = "#fff"; ctx.font = "bold 14px sans-serif"; ctx.textAlign = "center"; ctx.fillText("A", 200, 165);
    dot(ctx, 232, 205, 20, "#a0464f"); ctx.fillStyle = "#fff"; ctx.fillText("B", 232, 210);
    if (tapping) { ctx.strokeStyle = "rgba(255,255,255,0.6)"; ctx.beginPath(); ctx.arc(200, 160, 28, 0, 7); ctx.stroke(); }
    tag(g, "touch pad", cx - 30, 290, { size: 9, color: MUTED });
    // timelines
    const x0 = 300, x1 = 620, span = 2; const sx = (t: number) => x0 + ((t % span) / span) * (x1 - x0);
    const rows = [{ y: 130, label: "read at each step only", latch: false }, { y: 240, label: "latched until the next step", latch: true }];
    const stepT = 0.5; const tapS = 0.62, tapE = 0.78;
    for (const r of rows) { tag(g, r.label, x0, r.y - 36, { size: 10, color: MUTED });
      ctx.strokeStyle = "rgba(255,255,255,0.25)"; ctx.beginPath(); ctx.moveTo(x0, r.y + 14); ctx.lineTo(x1, r.y + 14); ctx.stroke();
      for (let s = 0; s <= span + 0.01; s += stepT) { const x = x0 + (s / span) * (x1 - x0); ctx.strokeStyle = "rgba(127,212,255,0.7)"; ctx.beginPath(); ctx.moveTo(x, r.y - 22); ctx.lineTo(x, r.y + 20); ctx.stroke(); }
      const tNow = T % span;
      const xs = x0 + (tapS / span) * (x1 - x0), xe = x0 + (tapE / span) * (x1 - x0); const nextStep = x0 + (1.0 / span) * (x1 - x0);
      ctx.fillStyle = "#ffd25a"; ctx.fillRect(xs, r.y - 6, xe - xs, 16);
      if (r.latch) { ctx.fillStyle = "rgba(255,210,90,0.35)"; ctx.fillRect(xe, r.y - 6, nextStep - xe + 4, 16); }
      const seen = r.latch; const passed = tNow > 1.0 && tNow < 1.9 && Math.floor(T / 2) >= 0;
      if (passed) tag(g, seen ? "seen by the step" : "missed: never sampled", x0 + 150, r.y + 40, { size: 10, color: seen ? "#b6f27c" : "#ff7a70" });
      tag(g, "tap", xs - 4, r.y - 14, { size: 8, color: "#ffd25a" }); }
    tag(g, "blue lines: fixed steps", x0, 320, { size: 9, color: "#7fd4ff" });
    vignette(g, 0.25); tag(g, "Touch controls: quick taps latched to the next step", 16, 24, { maxW: 610, color: INK }); } });
