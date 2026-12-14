import { define, backdrop, tag, hex, css, clamp, rrect } from "../../../packages/visuals/src/kit.ts";
// The reflex-mode tick run for real at 300 ms. One action at a time; the model is asked only when idle or after a reflex pre-empted an action.
// Script: think (3 s) -> walk to the mine; fire at 18 s -> self-preservation interrupts (action stops after 2 interrupt requests), finds water (4 s), is re-prompted (3 s) and walks again;
// the path is blocked from 34 s, the stuck timer grows while the position stays within 2 units of its last sample, unstuck fires past 20 s, moves away (3 s), re-prompt, new route.
type Bar = { lane: number; a: number; b: number; label: string; kind: string };
const DT = 0.3, SPAN = 66, STUCK_MAX = 20;
export default define<any>({ domain: "ai", seed: 22, params: { tickMs: 300, stuckSeconds: STUCK_MAX, stuckMoveUnits: 2, interruptKillSeconds: 10 }, illustrative: true, animated: true, seconds: 14, stillAt: 0.97,
  alt: "A timeline of four lanes. The language model lane shows a think bar, then re-prompt bars after each reflex. The action lane shows a walking action interrupted by a self-preservation reflex when a fire starts, then walking again, then an unstuck reflex after a stuck timer, drawn as a rising line on the bottom lane, passes twenty seconds because the path is blocked. The world lane shows the fire and the blocked path as coloured bands.",
  setup() { const bars: Bar[] = []; const stuck: [number, number][] = []; let t = 0; let pos = 0, prev: number | null = null, stuckT = 0;
    let mode: "think" | "walk" | "mode" | "reprompt" | "idle" = "think"; let until = 3; let label = ""; let walkStart = -1; let modeName = ""; let fireOn = false; let blocked = false; let interrupting = 0; let after = ""; let fireDone = false; let stuckDone = false;
    const push = (lane: number, a: number, b: number, l: string, kind: string) => bars.push({ lane, a, b, label: l, kind });
    let segStart = 0; const world: Bar[] = [];
    for (let i = 0; t < SPAN; i++, t = +(i * DT).toFixed(2)) {
      if (t >= 18 && !fireDone && !fireOn) { fireOn = true; world.push({ lane: 2, a: t, b: SPAN, label: "on fire", kind: "fire" }); }
      if (t >= 34 && !stuckDone && !blocked) { blocked = true; world.push({ lane: 2, a: t, b: SPAN, label: "path blocked", kind: "block" }); }
      if (mode === "walk") { if (!blocked) pos += DT; }
      // modes pass
      if (mode === "walk") {
        if (fireOn) { interrupting++; if (interrupting >= 2) { push(1, segStart, t, "walk to mine", "action"); mode = "mode"; modeName = "self_preservation"; segStart = t; until = t + 4; interrupting = 0; stuckT = 0; prev = null; } }
        else { if (prev !== null && Math.abs(pos - prev) < 2) stuckT += DT; else { prev = pos; stuckT = 0; }
          if (stuckT > STUCK_MAX && !stuckDone) { push(1, segStart, t, "walk", "action"); mode = "mode"; modeName = "unstuck"; segStart = t; until = t + 3; stuckDone = true; stuckT = 0; prev = null; } }
        stuck.push([t, stuckT]);
      } else { stuck.push([t, 0]); prev = null; }
      if ((mode === "think" || mode === "mode" || mode === "reprompt") && t >= until) {
        if (mode === "mode") { push(1, segStart, t, "mode:" + modeName, "mode"); if (modeName === "self_preservation") { fireOn = false; fireDone = true; world[0].b = t; } else { blocked = false; world[world.length - 1].b = t; } mode = "reprompt"; segStart = t; until = t + 3; push(0, t, t + 3, "re-prompt", "llm"); }
        else if (mode === "think") { push(0, 0, 3, "think", "llm"); mode = "walk"; segStart = t; pos = 0; }
        else { mode = "walk"; segStart = t; pos = 0; prev = null; } }
    }
    if (mode === "walk") push(1, segStart, SPAN, "walk", "action");
    return { bars, stuck, world }; },
  draw(g, S) { backdrop(g, "ai", false); const { ctx } = g; const T = g.still ? SPAN * 0.97 : g.t * SPAN; const bars = S.bars as Bar[]; const world = S.world as Bar[]; const stuck = S.stuck as [number, number][];
    const x0 = 112, x1 = 620, X = (s: number) => x0 + (s / SPAN) * (x1 - x0); const lanes = [{ y: 62, n: "language model" }, { y: 112, n: "action" }, { y: 162, n: "world" }];
    ctx.fillStyle = "rgba(255,255,255,0.035)"; rrect(ctx, 10, 14, 620, 338, 8); ctx.fill();
    tag(g, "reflexes run before the model, every 300 ms", 20, 32, { size: 11, align: "left", maxW: 330 }); tag(g, "time in seconds", 620, 32, { size: 9, align: "right", maxW: 100, color: "#8b9bb0" });
    ctx.textAlign = "left"; ctx.font = "700 10px ui-sans-serif, system-ui, sans-serif";
    for (const L of lanes) { ctx.fillStyle = "rgba(255,255,255,0.045)"; ctx.fillRect(x0, L.y, x1 - x0, 32); ctx.fillStyle = "#c8d4e3"; ctx.fillText(L.n, 22, L.y + 20); }
    ctx.strokeStyle = "rgba(255,255,255,0.08)"; ctx.fillStyle = "#8b9bb0"; ctx.font = "600 8px ui-sans-serif, system-ui, sans-serif"; ctx.textAlign = "center";
    for (let s = 0; s <= 60; s += 10) { ctx.beginPath(); ctx.moveTo(X(s) + 0.5, 56); ctx.lineTo(X(s) + 0.5, 300); ctx.stroke(); ctx.fillText(String(s), X(s), 312); }
    const col: Record<string, string> = { llm: "#a78bfa", action: "#60a5fa", mode: "#fbbf24", fire: "#f87171", block: "#8b9bb0" };
    const drawBar = (b: Bar, y: number, h: number) => { if (b.a > T) return; const bb = Math.min(b.b, T); const w = X(bb) - X(b.a); if (w <= 0) return; ctx.fillStyle = css(hex(col[b.kind]), b.kind === "block" ? 0.5 : 0.85); rrect(ctx, X(b.a), y, w, h, 4); ctx.fill(); };
    for (const b of bars) if (b.lane === 0) drawBar(b, 66, 24);
    for (const b of bars) if (b.lane === 1) drawBar(b, 116, 24);
    for (const b of world) drawBar(b, 166, 24);
    ctx.textAlign = "left"; ctx.font = "700 9px ui-sans-serif, system-ui, sans-serif";
    for (const b of bars) { if (b.a > T || X(Math.min(b.b, T)) - X(b.a) < 8) continue; const w = X(Math.min(b.b, T)) - X(b.a); const l = b.label; if (b.kind === "action" && w > 60) { ctx.fillStyle = "#06090e"; ctx.fillText(l, X(b.a) + 6, 132); } else if (b.kind === "mode") { ctx.fillStyle = "#fbbf24"; ctx.fillText(l.replace("mode:", ""), X(b.a), 108); } else if (b.kind === "llm") { ctx.fillStyle = "#c4b5fd"; ctx.fillText(l, X(b.a) - (b.a > 0 ? 0 : 0), 60); } }
    ctx.font = "700 9px ui-sans-serif, system-ui, sans-serif"; for (const b of world) if (b.a <= T) { ctx.fillStyle = b.kind === "fire" ? "#fca5a5" : "#c8d4e3"; ctx.fillText(b.label, X(b.a) + 4, 204); }
    // stuck timer
    ctx.fillStyle = "rgba(255,255,255,0.045)"; ctx.fillRect(x0, 224, x1 - x0, 70); ctx.fillStyle = "#c8d4e3"; ctx.font = "700 10px ui-sans-serif, system-ui, sans-serif"; ctx.textAlign = "left"; ctx.fillText("stuck timer", 22, 252); ctx.fillStyle = "#8b9bb0"; ctx.font = "600 8px ui-sans-serif, system-ui, sans-serif"; ctx.fillText("limit 20 s", 22, 264);
    const SY = (v: number) => 294 - (v / 24) * 70; ctx.strokeStyle = "#fbbf24"; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(x0, SY(STUCK_MAX)); ctx.lineTo(x1, SY(STUCK_MAX)); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = "#6ee7b7"; ctx.lineWidth = 1.6; ctx.beginPath(); let started = false; for (const [s, v] of stuck) { if (s > T) break; const x = X(s), y = SY(v); if (!started) { ctx.moveTo(x, y); started = true; } else ctx.lineTo(x, y); } ctx.stroke(); ctx.lineWidth = 1;
    ctx.strokeStyle = "rgba(255,255,255,0.7)"; ctx.beginPath(); ctx.moveTo(X(T) + 0.5, 56); ctx.lineTo(X(T) + 0.5, 296); ctx.stroke();
    const lg: [string, string][] = [["model call", "llm"], ["task action", "action"], ["reflex mode", "mode"]]; lg.forEach(([n, k], i) => { ctx.fillStyle = col[k]; ctx.fillRect(22 + i * 96, 326, 10, 10); ctx.fillStyle = "#c8d4e3"; ctx.font = "600 9px ui-sans-serif, system-ui, sans-serif"; ctx.textAlign = "left"; ctx.fillText(n, 37 + i * 96, 335); });
    tag(g, "after a reflex pre-empts an action the model is re-prompted", 618, 335, { size: 9, align: "right", maxW: 300, color: "#8b9bb0" }); } });
