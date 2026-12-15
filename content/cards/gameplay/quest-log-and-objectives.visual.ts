import { define, backdrop, vignette, tag, pal, css, rrect, dot, line, arrow, INK, MUTED, rng } from "../../../packages/visuals/src/kit.ts";
// Quest tracker: events arrive, counters fill for current step only, steps advance.
const steps = [{ label: "Talk to the keeper", need: 1, ev: "talk" }, { label: "Collect moon herbs", need: 3, ev: "herb" }, { label: "Light the tower lantern", need: 1, ev: "light" }];
const events = ["talk", "herb", "light", "herb", "herb", "herb", "light"];
export default define<null>({ domain: "gameplay", seed: 45, params: { steps: 3 }, illustrative: true, animated: true, seconds: 12, stillAt: 6.5,
  alt: "A quest tracker panel on the right lists three ordered steps: talk to the keeper, collect three moon herbs, and light the tower lantern, each with a counter. On the left, game events appear one by one as small labelled tokens. Only events matching the current step raise its counter; an early lantern event is ignored and marked out of order. Completed steps get a tick and the next step becomes active.",
  setup: () => null,
  draw(g) { backdrop(g, "gameplay", false); const { ctx } = g; const T = g.t % 12; const n = Math.min(events.length, Math.floor(T / 1.4));
    let step = 0; const counts = [0, 0, 0]; const log: { e: string; ok: boolean }[] = [];
    for (let i = 0; i < n; i++) { const e = events[i]; if (step < 3 && steps[step].ev === e) { counts[step]++; log.push({ e, ok: true }); if (counts[step] >= steps[step].need) step++; } else log.push({ e, ok: false }); }
    // event feed
    tag(g, "game events", 40, 60, { size: 10, color: MUTED });
    log.forEach((l, i) => { const y = 84 + i * 34; ctx.fillStyle = l.ok ? "rgba(182,242,124,0.18)" : "rgba(255,90,90,0.16)"; rrect(ctx, 40, y, 190, 26, 6); ctx.fill(); ctx.strokeStyle = l.ok ? "#b6f27c" : "#ff7a70"; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = "#f1e9dc"; ctx.font = "12px sans-serif"; ctx.textAlign = "left"; ctx.fillText(l.e + " event", 52, y + 17); ctx.fillStyle = l.ok ? "#b6f27c" : "#ff7a70"; ctx.textAlign = "right"; ctx.fillText(l.ok ? "counted" : "ignored", 222, y + 17); });
    // tracker
    const px = 300, py = 64, pw = 310; ctx.fillStyle = "rgba(16,14,30,0.92)"; rrect(ctx, px, py, pw, 250, 10); ctx.fill(); ctx.strokeStyle = "#c9b68a"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "#ffd25a"; ctx.font = "bold 15px sans-serif"; ctx.textAlign = "left"; ctx.fillText("The dark lantern", px + 16, py + 28);
    steps.forEach((s, i) => { const y = py + 64 + i * 60; const done = i < step, active = i === step;
      ctx.strokeStyle = done ? "#b6f27c" : active ? "#ffd25a" : "#6b6680"; ctx.lineWidth = 2; ctx.strokeRect(px + 16, y - 10, 16, 16); if (done) { ctx.beginPath(); ctx.moveTo(px + 19, y - 2); ctx.lineTo(px + 23, y + 3); ctx.lineTo(px + 30, y - 7); ctx.stroke(); }
      ctx.fillStyle = done ? "#8a94a8" : active ? "#f1e9dc" : "#8a8698"; ctx.font = (active ? "bold " : "") + "13px sans-serif"; ctx.fillText(s.label, px + 42, y + 3);
      if (done) { ctx.strokeStyle = "#8a94a8"; ctx.beginPath(); ctx.moveTo(px + 42, y - 1); ctx.lineTo(px + 42 + ctx.measureText(s.label).width, y - 1); ctx.stroke(); }
      ctx.fillStyle = "#2a2438"; rrect(ctx, px + 42, y + 12, 180, 8, 4); ctx.fill(); ctx.fillStyle = done ? "#b6f27c" : "#7fd4ff"; const c = done ? s.need : counts[i]; rrect(ctx, px + 42, y + 12, Math.max(0, 180 * c / s.need), 8, 4); ctx.fill();
      ctx.fillStyle = MUTED; ctx.font = "11px sans-serif"; ctx.fillText(c + "/" + s.need, px + 230, y + 21); });
    if (step >= 3) tag(g, "quest complete", px + pw - 110, py + 28, { size: 10, color: "#b6f27c" });
    vignette(g, 0.25); tag(g, "Quest log: ordered steps count only matching events", 16, 24, { maxW: 610, color: INK }); } });
