import { run, C, text, slider, type Demo } from "./kit.ts";
// GOAP: facts as bits, actions with preconditions, effects and costs, A* over world states with "goal facts still wrong" as the heuristic (as in GPGOAP). The animation reveals the search, then the cheapest plan. The melee cost slider changes which plan wins.
type A = { n: string; pre: Record<string, boolean>; eff: Record<string, boolean>; c: number };
export default (el: HTMLElement, animated: boolean) => {
  let melee = 5; const F = ["armed", "loaded", "near", "enemyDead"];
  const acts = (): A[] => [{ n: "draw weapon", pre: { armed: false }, eff: { armed: true }, c: 1 }, { n: "load", pre: { armed: true, loaded: false }, eff: { loaded: true }, c: 1 }, { n: "shoot", pre: { loaded: true }, eff: { enemyDead: true, loaded: false }, c: 1 }, { n: "approach", pre: { near: false }, eff: { near: true }, c: 2 }, { n: "melee", pre: { near: true }, eff: { enemyDead: true }, c: melee }];
  const plan = () => { const key = (s: Record<string, boolean>) => F.map((f) => (s[f] ? 1 : 0)).join(""); const start = { armed: false, loaded: false, near: false, enemyDead: false };
    const open: { s: Record<string, boolean>; g: number; p: string[] }[] = [{ s: start, g: 0, p: [] }]; const seen = new Map<string, number>(); const order: string[] = [];
    while (open.length) { open.sort((a, b) => a.g + (a.s.enemyDead ? 0 : 1) - (b.g + (b.s.enemyDead ? 0 : 1))); const cur = open.shift()!; order.push(cur.p.join(" > ") || "start"); if (cur.s.enemyDead) return { order, best: cur };
      for (const a of acts()) { if (!Object.entries(a.pre).every(([f, v]) => !!cur.s[f] === v)) continue; const s = { ...cur.s, ...a.eff }, g = cur.g + a.c, kk = key(s); if ((seen.get(kk) ?? 1e9) <= g) continue; seen.set(kk, g); open.push({ s, g, p: [...cur.p, a.n] }); } }
    return { order, best: null }; };
  const d: Demo = { frames: 240, fps: 30, aspect: 0.7, caption: "The planner searches from 'enemy alive' to 'enemy dead' and keeps the cheapest chain of actions", render(ctx, w, h, k) {
    const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const { order, best } = plan(); const shown = Math.min(order.length, 1 + Math.floor((k / 160) * order.length));
    text(ctx, "goal: enemyDead = true; heuristic: goal facts still wrong", 10, 20, c.mut, 12);
    const room = Math.max(1, Math.floor((h - 120) / 18)), first = Math.max(0, shown - room); for (let i = first; i < shown; i++) text(ctx, (i + 1) + ". expand: " + order[i], 14, 44 + (i - first) * 18, i === order.length - 1 ? c.a1 : c.ink, 12);
    if (k >= 170 && best) { const y = h - 64; text(ctx, "plan (cost " + best.g + "):", 10, y, c.a2, 13); best.p.forEach((n, i) => { const bw = Math.min(130, (w - 20) / best.p.length - 8), x = 10 + i * (bw + 8); ctx.fillStyle = c.line; ctx.fillRect(x, y + 10, bw, 28); text(ctx, n, x + bw / 2, y + 29, c.ink, 12, "center"); }); }
    text(ctx, "melee cost " + melee + " (shoot chain costs 3, approach + melee costs " + (2 + melee) + ")", 10, h - 8, c.mut, 12); },
    extra(bar, refresh) { slider(bar, "melee cost", 0, 8, 1, melee, (v) => { melee = v; refresh(); }); } };
  return run(el, d, animated);
};
