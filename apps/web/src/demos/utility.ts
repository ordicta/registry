import { run, C, text, slider, type Demo } from "./kit.ts";
// Utility AI: three actions (attack, heal, flee) each scored 0..1 from response curves over health, enemy distance and potions. Every tick all are re-scored and the highest wins; the running action gets an inertia bonus so close scores do not cause flip-flopping. The story is simulated from frame 0 so scrubbing is exact.
type St = { hp: number; dist: number; pots: number; act: number; s: number[] };
export default (el: HTMLElement, animated: boolean) => {
  let bonus = 0.1; const N = ["attack", "heal", "flee"];
  const score = (hp: number, dist: number, pots: number) => { const h = hp / 100, near = 1 - Math.min(1, dist / 10); const attack = (0.25 + 0.75 * near) * (0.2 + 0.8 * h); const heal = pots > 0 ? Math.pow(1 - h, 2) : 0; const flee = 1 / (1 + Math.exp(-14 * (0.25 - h))) * (pots > 0 ? 0.5 : 1); return [attack, heal, flee]; };
  const sim = (K: number) => { const out: St[] = []; let hp = 100, dist = 10, pots = 2, act = 0, healT = 0; for (let k = 0; k <= K; k++) { const s = score(hp, dist, pots); const b = s.map((v, i) => v + (i === act ? bonus : 0)); let best = 0; for (let i = 1; i < 3; i++) if (b[i] > b[best]) best = i; if (best !== act) { act = best; healT = 0; }
      if (act === 0) { dist = Math.max(1, dist - 0.08); if (dist < 3) hp -= 0.55; } else if (act === 1) { healT++; if (healT === 20 && pots > 0) { hp = Math.min(100, hp + 45); pots--; } if (dist < 3) hp -= 0.3; } else { dist = Math.min(12, dist + 0.12); hp = Math.min(100, hp + 0.05); }
      hp = Math.max(1, hp); out.push({ hp, dist, pots, act, s }); } return out; };
  const d: Demo = { frames: 420, fps: 30, aspect: 0.72, caption: "A fighter re-scores attack, heal and flee every tick from its health, the enemy's distance and its potions, and does the best one", render(ctx, w, h, k) {
    const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const H = sim(k), cur = H[H.length - 1], cols = [c.a1, c.a2, c.a3];
    const gx = 10, gy = 26, gw = w - 20, gh = h * 0.48; ctx.strokeStyle = c.line; ctx.strokeRect(gx, gy, gw, gh);
    for (let a = 0; a < 3; a++) { ctx.strokeStyle = cols[a]; ctx.lineWidth = 2; ctx.beginPath(); H.forEach((st, i) => { const x = gx + (i / 419) * gw, y = gy + gh - Math.min(1, st.s[a]) * gh; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); }
    H.forEach((st, i) => { ctx.fillStyle = cols[st.act]; ctx.fillRect(gx + (i / 419) * gw, gy + gh + 4, Math.max(1, gw / 419 + 0.5), 6); });
    text(ctx, "scores over time (bar below: chosen action)", gx, 18, c.mut, 12);
    const by = gy + gh + 30; N.forEach((n, a) => { const y = by + a * 24, bw = Math.min(1, cur.s[a]) * (w * 0.45); ctx.fillStyle = c.line; ctx.fillRect(90, y - 12, w * 0.45, 16); ctx.fillStyle = cols[a]; ctx.fillRect(90, y - 12, bw, 16); text(ctx, n, 10, y, a === cur.act ? c.ink : c.mut, 13); text(ctx, cur.s[a].toFixed(2) + (a === cur.act && bonus > 0 ? " +" + bonus.toFixed(2) : ""), 96 + w * 0.45, y, a === cur.act ? c.ink : c.mut, 12); });
    text(ctx, "health " + cur.hp.toFixed(0) + "  distance " + cur.dist.toFixed(1) + "  potions " + cur.pots, 10, by + 76, c.mut, 12); },
    extra(bar, refresh) { slider(bar, "inertia bonus", 0, 0.3, 0.05, bonus, (v) => { bonus = v; refresh(); }); } };
  return run(el, d, animated);
};
