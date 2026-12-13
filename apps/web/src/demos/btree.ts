import { run, C, text, btn, type Demo } from "./kit.ts";
// Behaviour tree for a guard: Fallback[ Sequence[enemy visible?, move to enemy, attack], patrol leg ].
// Memory mode follows BehaviorTree.CPP Sequence/Fallback (resume at the running child); reactive mode restarts from the left each tick.
type St = "S" | "F" | "R" | "I";
type N = { name: string; kind: "seq" | "fb" | "cond" | "act"; kids: N[]; idx: number; st: St; last: St; at: number; run?: () => St; halt?: () => void };
export default (el: HTMLElement, animated: boolean) => {
  const T = 220; let reactive = false;
  const enemyAt = (t: number) => (t >= 40 && t < 95) || (t >= 140 && t < 200) ? 50 + 28 * Math.sin(t / 9) : null;
  const sim = (upTo: number) => {
    const w = { g: 15, way: 85, seen: 50, atk: 0, t: 0, log: "" };
    const leaf = (name: string, kind: "cond" | "act", fn: () => St, halt?: () => void): N => ({ name, kind, kids: [], idx: 0, st: "I", last: "I", at: -1, run: fn, halt });
    const vis = leaf("visible?", "cond", () => { const e = enemyAt(w.t); if (e != null && Math.abs(e - w.g) < 30) { w.seen = e; return "S"; } return "F"; });
    const move = leaf("move to", "act", () => { const dx = w.seen - w.g; if (Math.abs(dx) <= 3) return "S"; w.g += Math.sign(dx) * 3; return "R"; });
    const atk = leaf("attack", "act", () => (++w.atk >= 5 ? (w.atk = 0, "S") : "R"), () => { w.atk = 0; });
    const pat = leaf("patrol", "act", () => { const dx = w.way - w.g; if (Math.abs(dx) <= 1.5) { w.way = w.way > 50 ? 15 : 85; return "S"; } w.g += Math.sign(dx) * 1.2; return "R"; });
    const seq: N = { name: "→ sequence", kind: "seq", kids: [vis, move, atk], idx: 0, st: "I", last: "I", at: -1 };
    const root: N = { name: "? fallback", kind: "fb", kids: [seq, pat], idx: 0, st: "I", last: "I", at: -1 };
    const halt = (n: N) => { if (n.st === "R") n.halt?.(); n.kids.forEach(halt); n.idx = 0; n.st = "I"; };
    const reset = (n: N) => n.kids.forEach(halt);
    const tick = (n: N): St => { n.at = w.t; let s: St;
      if (n.run) s = n.run();
      else { const stop: St = n.kind === "seq" ? "F" : "S", go: St = n.kind === "seq" ? "S" : "F"; s = go;
        if (reactive) { s = go; for (let i = 0; i < n.kids.length; i++) { const r = tick(n.kids[i]); if (r === "R") { n.kids.forEach((k, j) => { if (j !== i) halt(k); }); s = "R"; break; } if (r === stop) { reset(n); s = stop; break; } } if (s === go) reset(n); }
        else { s = go; while (n.idx < n.kids.length) { const r = tick(n.kids[n.idx]); if (r === "R") { s = "R"; break; } if (r === stop) { reset(n); n.idx = 0; s = stop; break; } n.idx++; } if (n.idx >= n.kids.length) { reset(n); n.idx = 0; } } }
      n.st = s; n.last = s; return s; };
    for (w.t = 0; w.t <= upTo; w.t++) tick(root);
    w.t = upTo; return { w, root, seq, nodes: [root, seq, pat, vis, move, atk] };
  };
  const d: Demo = { frames: T, fps: 8, aspect: 0.85, caption: "Guard behaviour tree ticking", render(ctx, w, h, k) {
    const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const s = sim(k);
    const col = (st: St) => st === "S" ? c.a1 : st === "F" ? c.a2 : st === "R" ? c.a3 : c.line;
    const pos: Record<string, [number, number]> = { "? fallback": [0.5, 0.1], "→ sequence": [0.3, 0.28], patrol: [0.76, 0.28], "visible?": [0.13, 0.46], "move to": [0.37, 0.46], attack: [0.61, 0.46] };
    const bw = Math.min(110, w * 0.23), bh = 30;
    const edge = (a: string, b: string) => { ctx.strokeStyle = c.line; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(pos[a][0] * w, pos[a][1] * h + bh / 2); ctx.lineTo(pos[b][0] * w, pos[b][1] * h - bh / 2); ctx.stroke(); };
    edge("? fallback", "→ sequence"); edge("? fallback", "patrol"); edge("→ sequence", "visible?"); edge("→ sequence", "move to"); edge("→ sequence", "attack");
    for (const n of s.nodes) { const [px, py] = pos[n.name]; const x = px * w - bw / 2, y = py * h - bh / 2; const live = n.at === k;
      ctx.globalAlpha = live ? 0.85 : 0.25; ctx.fillStyle = col(n.last); ctx.fillRect(x, y, bw, bh); ctx.globalAlpha = 1; ctx.strokeStyle = live ? c.ink : c.line; ctx.lineWidth = live ? 1.5 : 1; ctx.strokeRect(x, y, bw, bh);
      text(ctx, n.name, px * w, py * h + 4, c.ink, 11, "center"); }
    const gy = h * 0.64, x0 = 16, lw = w - 32, X = (v: number) => x0 + (v / 100) * lw;
    ctx.strokeStyle = c.line; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0, gy); ctx.lineTo(x0 + lw, gy); ctx.stroke();
    for (const wp of [15, 85]) { ctx.fillStyle = c.mut; ctx.fillRect(X(wp) - 1, gy - 8, 2, 16); }
    ctx.fillStyle = c.a1; ctx.globalAlpha = .12; ctx.fillRect(X(s.w.g - 30), gy - 16, (60 / 100) * lw, 32); ctx.globalAlpha = 1;
    ctx.fillStyle = c.a1; ctx.beginPath(); ctx.arc(X(s.w.g), gy, 8, 0, 7); ctx.fill(); text(ctx, "guard", X(s.w.g), gy + 26, c.mut, 11, "center");
    const e = enemyAt(k); if (e != null) { ctx.fillStyle = c.a2; ctx.beginPath(); ctx.moveTo(X(e), gy - 9); ctx.lineTo(X(e) + 8, gy + 7); ctx.lineTo(X(e) - 8, gy + 7); ctx.closePath(); ctx.fill(); text(ctx, "enemy", X(e), gy - 14, c.mut, 11, "center"); }
    text(ctx, "blue success, orange failure, purple running", 10, h - 46, c.mut, 11);
    text(ctx, "faded boxes were not ticked this time", 10, h - 28, c.mut, 11);
    text(ctx, "tick " + k + " · " + (reactive ? "reactive (re-checks every tick)" : "memory (resumes running child)"), 10, h - 10, c.ink, 12); },
    extra(bar, refresh) { const b = btn(bar, "Switch to reactive", () => { reactive = !reactive; b.textContent = reactive ? "Switch to memory" : "Switch to reactive"; refresh(); }); } };
  return run(el, d, animated);
};
