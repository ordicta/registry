import { run, C, text, type Demo } from "./kit.ts";
// HTN planning, run for real. A troll's domain: root BeTrunkThumper has method 0 [sees enemy] -> NavToEnemy, AttackEnemy
// and method 1 [always] -> ChooseBridge, NavToBridge, CheckBridge. AttackEnemy (compound) has method 0 [power = 3] ->
// Whirlwind, Recover and method 1 [always] -> TrunkSlam, Recover. The planner copies the world state, decomposes depth
// first, applies effects to the copy and backtracks; it keeps the method traversal record (MTR). A sensor toggles
// "sees enemy"; on a sensor change the planner replans and swaps plans only if the new MTR beats the running one.
type WS = { see: boolean; power: number; tired: boolean };
type Prim = { name: string; cond?: (w: WS) => boolean; eff?: (w: WS) => void; dur: number };
type Method = { label: string; cond: (w: WS) => boolean; sub: string[] };
const PRIM: Record<string, Prim> = {
  NavToEnemy: { name: "NavToEnemy", cond: (w) => w.see, dur: 20 },
  TrunkSlam: { name: "TrunkSlam", cond: (w) => w.see && !w.tired, eff: (w) => { w.power += 1; w.tired = true; }, dur: 14 },
  Whirlwind: { name: "Whirlwind", cond: (w) => !w.tired, eff: (w) => { w.power = 0; w.tired = true; }, dur: 18 },
  Recover: { name: "Recover", eff: (w) => { w.tired = false; }, dur: 12 },
  ChooseBridge: { name: "ChooseBridge", dur: 8 }, NavToBridge: { name: "NavToBridge", dur: 26 }, CheckBridge: { name: "CheckBridge", dur: 16 },
};
const COMP: Record<string, Method[]> = {
  Root: [{ label: "sees enemy", cond: (w) => w.see, sub: ["NavToEnemy", "AttackEnemy"] }, { label: "always", cond: () => true, sub: ["ChooseBridge", "NavToBridge", "CheckBridge"] }],
  AttackEnemy: [{ label: "power = 3", cond: (w) => w.power >= 3, sub: ["Whirlwind", "Recover"] }, { label: "always", cond: () => true, sub: ["TrunkSlam", "Recover"] }],
};
function plan(ws: WS): { plan: string[]; mtr: number[] } | null {
  const dfs = (tasks: string[], w: WS, out: string[], mtr: number[]): { plan: string[]; mtr: number[] } | null => {
    if (!tasks.length) return { plan: out, mtr };
    const [t, ...rest] = tasks;
    if (COMP[t]) { const ms = COMP[t]; for (let i = 0; i < ms.length; i++) { if (!ms[i].cond(w)) continue; const r = dfs([...ms[i].sub, ...rest], { ...w }, out, [...mtr, i]); if (r) return r; } return null; }
    const p = PRIM[t]; if (p.cond && !p.cond(w)) return null; const w2 = { ...w }; p.eff?.(w2); return dfs(rest, w2, [...out, t], mtr);
  };
  return dfs(["Root"], { ...ws }, [], []);
}
const beats = (a: number[], b: number[]) => { for (let i = 0; i < Math.min(a.length, b.length); i++) { if (a[i] < b[i]) return true; if (a[i] > b[i]) return false; } return false; };
const sees = (k: number) => (k % 300) >= 70 && (k % 300) < 230;
type St = { ws: WS; plan: string[]; mtr: number[]; idx: number; prog: number; log: string[]; plans: number };
function sim(K: number): St {
  const s: St = { ws: { see: false, power: 0, tired: false }, plan: [], mtr: [], idx: 0, prog: 0, log: [], plans: 0 };
  const replan = (why: string) => { const r = plan(s.ws); s.plans++; if (!r) { s.plan = []; return; } if (s.plan.length && s.idx < s.plan.length && !beats(r.mtr, s.mtr) && why === "sensor") { s.log.unshift("kept plan: [" + r.mtr.join(",") + "] not better"); return; } s.plan = r.plan; s.mtr = r.mtr; s.idx = 0; s.prog = 0; s.log.unshift(why + ": plan [" + r.mtr.join(",") + "]"); };
  for (let k = 0; k <= K; k++) {
    const v = sees(k); if (v !== s.ws.see) { s.ws.see = v; replan("sensor"); }
    if (s.idx >= s.plan.length) replan("done");
    const t = PRIM[s.plan[s.idx]]; if (!t) continue;
    if (s.prog === 0 && t.cond && !t.cond(s.ws)) { replan("failed"); continue; }
    s.prog++; if (s.prog >= t.dur) { t.eff?.(s.ws); s.idx++; s.prog = 0; }
  }
  s.log = s.log.slice(0, 3); return s;
}
export default (el: HTMLElement, animated: boolean) => {
  const d: Demo = { frames: 600, fps: 30, aspect: 0.95, caption: "A troll's HTN planner: a sensor sees the enemy on and off, the planner decomposes the task tree, runs the plan step by step and replans when the world changes", render(ctx, w, h, k) {
    const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const s = sim(k); const L = 10, R = w - 10;
    text(ctx, "world: sees enemy " + (s.ws.see ? "yes" : "no") + ", power " + s.ws.power + ", tired " + (s.ws.tired ? "yes" : "no"), L, 18, c.ink, 12);
    const rows: [string, number, string[], string[]][] = [["Root", 0, COMP.Root.map((m) => m.label), []], ["AttackEnemy", 1, COMP.AttackEnemy.map((m) => m.label), []]];
    let y = 40; rows.forEach(([name, depth, labels]) => { text(ctx, name, L, y + 12, c.mut, 11); labels.forEach((lab, i) => { const bw = (R - L - 84) / 2, x = L + 84 + i * bw; const on = s.mtr[depth] === i; ctx.fillStyle = on ? c.a1 : c.line; ctx.globalAlpha = on ? 0.35 : 0.6; ctx.fillRect(x, y, bw - 6, 18); ctx.globalAlpha = 1; text(ctx, "m" + i + ": " + lab, x + 4, y + 13, on ? c.ink : c.mut, 11); }); y += 26; });
    y += 6; text(ctx, "plan (MTR [" + s.mtr.join(",") + "])", L, y + 4, c.ink, 12); y += 12;
    const n = Math.max(1, s.plan.length), bw = (R - L) / n;
    s.plan.forEach((t, i) => { const x = L + i * bw; ctx.strokeStyle = c.line; ctx.lineWidth = 1; ctx.strokeRect(x + 1, y, bw - 4, 28); if (i < s.idx) { ctx.fillStyle = c.a3; ctx.globalAlpha = 0.3; ctx.fillRect(x + 1, y, bw - 4, 28); ctx.globalAlpha = 1; } if (i === s.idx) { const f = s.prog / PRIM[t].dur; ctx.fillStyle = c.a2; ctx.globalAlpha = 0.55; ctx.fillRect(x + 1, y, (bw - 4) * f, 28); ctx.globalAlpha = 1; } ctx.save(); ctx.beginPath(); ctx.rect(x + 1, y, bw - 4, 28); ctx.clip(); text(ctx, t, x + 4, y + 18, c.ink, bw < 80 ? 10 : 11); ctx.restore(); });
    y += 44; text(ctx, "planner log", L, y, c.ink, 12); s.log.forEach((m, i) => text(ctx, m, L, y + 18 + i * 16, i ? c.mut : c.a1, 11));
    const ty = h - 34, span = 300, t0 = Math.floor(k / span) * span; ctx.fillStyle = c.line; ctx.fillRect(L, ty, R - L, 8);
    for (let t = 0; t < span; t += 2) if (sees(t0 + t)) { ctx.fillStyle = c.a2; ctx.globalAlpha = 0.5; ctx.fillRect(L + (t / span) * (R - L), ty, 2 * (R - L) / span + 0.5, 8); ctx.globalAlpha = 1; }
    ctx.fillStyle = c.ink; ctx.fillRect(L + ((k - t0) / span) * (R - L) - 1, ty - 4, 2, 16);
    text(ctx, "orange: enemy in sight; " + s.plans + " plans searched so far", L, h - 8, c.mut, 11); } };
  return run(el, d, animated);
};
