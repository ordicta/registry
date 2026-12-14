import { define, backdrop, tag, hex, css, clamp } from "../../../packages/visuals/src/kit.ts";
// The ticket matchmaker run for real. Tickets (solo players and pairs) carry a skill and a query range. Every second a pass visits the active tickets, oldest first:
// it searches the whole pool, keeps mutual matches, packs combos up to the maximum, and on a ticket's last pass accepts any size in range. Group size must be a
// multiple of two, so a surplus ticket is trimmed (newest first). Matched tickets leave the pool and slide into the matches strip.
type T = { id: number; skill: number; range: number; count: number; created: number; passes: number; active: boolean; taken: boolean; matchT: number; match: number };
const MIN = 2, MAX = 4, MULT = 2, MAXPASS = 3, LOOP = 14;
export default define<any>({ domain: "networking", seed: 14, params: { min: MIN, max: MAX, multiple: MULT, maxPasses: MAXPASS, passSeconds: 1 }, illustrative: true, animated: true, seconds: LOOP, stillAt: 0.62,
  alt: "A horizontal skill axis with waiting tickets drawn as dots, each with a horizontal bar showing the skill range it will accept; pairs are drawn as double dots. Once a second a pass line sweeps the pool. Tickets that accept each other both ways and fit the size limits are joined, coloured the same, and slide down into a strip of formed matches, each listing its players and skill spread. Tickets that have waited three passes are matched in smaller groups or pairs.",
  setup() { let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const tickets: T[] = []; for (let i = 0; i < 20; i++) tickets.push({ id: i, skill: Math.round(1000 + (rnd() + rnd() + rnd() - 1.5) * 400), range: [100, 150, 250, 400][Math.floor(rnd() * 4)], count: rnd() < 0.25 ? 2 : 1, created: 0.2 + i * 0.62 + rnd() * 0.3, passes: 0, active: true, taken: false, matchT: -1, match: -1 });
    const matches: { t: number; ids: number[] }[] = [];
    const accepts = (a: T, b: T) => Math.abs(a.skill - b.skill) <= a.range; const mutual = (a: T, b: T) => accepts(a, b) && accepts(b, a);
    for (let pass = 1; pass <= LOOP; pass++) { const now = pass; const live = tickets.filter((t) => t.created <= now && !t.taken); const act = live.filter((t) => t.active).sort((a, b) => a.created - b.created);
      for (const t of act) { if (t.taken) continue; t.passes++; const last = t.passes >= MAXPASS; if (last) t.active = false;
        const hits = live.filter((h) => h !== t && !h.taken && accepts(t, h)).sort((a, b) => Math.abs(a.skill - t.skill) - Math.abs(b.skill - t.skill) || a.created - b.created);
        const combos: T[][] = []; const size = (c: T[]) => c.reduce((s, x) => s + x.count, 0);
        for (let hi = 0; hi < hits.length; hi++) { const h = hits[hi]; if (!mutual(t, h)) continue; let ci = combos.findIndex((c) => size(c) + h.count + t.count <= MAX && c.every((e) => mutual(e, h))); if (ci < 0) { combos.push([]); ci = combos.length - 1; } combos[ci].push(h);
          let c = combos[ci]; let l = size(c) + t.count;
          if (l === MAX || (last && l >= MIN && l <= MAX && hi === hits.length - 1)) {
            if (l % MULT !== 0) { const rem = l % MULT; let best: T[] | null = null, bestSum = -1; const n = c.length; for (let m = 1; m < 1 << n; m++) { const sub = c.filter((_, k) => (m >> k) & 1); if (size(sub) !== rem) continue; const sum = sub.reduce((s, x) => s + x.created, 0) / sub.length; if (sum > bestSum) { bestSum = sum; best = sub; } }
              if (!best) continue; c = c.filter((x) => !best!.includes(x)); l = size(c) + t.count; if (l % MULT !== 0) continue; }
            if (c.length === 0 && t.count < MIN) continue;
            const group = [...c, t]; if (group.some((x) => size(group) < MIN || size(group) > MAX)) continue; matches.push({ t: now, ids: group.map((x) => x.id) }); group.forEach((x) => { x.taken = true; x.matchT = now; x.match = matches.length - 1; }); break; } } } }
    return { tickets, matches }; },
  draw(g, S) { backdrop(g, "networking", false); const { ctx } = g; const T = g.still ? 8.6 : g.t * LOOP; const tickets = S.tickets as T[]; const matches = S.matches as { t: number; ids: number[] }[];
    const ax0 = 40, ax1 = 600, X = (s: number) => ax0 + ((s - 400) / 1200) * (ax1 - ax0); const py = 52, ph = 188;
    ctx.fillStyle = "rgba(255,255,255,0.035)"; ctx.fillRect(ax0 - 10, py - 8, ax1 - ax0 + 20, ph + 16); ctx.strokeStyle = "rgba(255,255,255,0.08)"; ctx.fillStyle = "#8b9bb0"; ctx.font = "600 9px ui-sans-serif, system-ui, sans-serif"; ctx.textAlign = "center";
    for (let s = 400; s <= 1600; s += 200) { ctx.beginPath(); ctx.moveTo(X(s) + 0.5, py - 8); ctx.lineTo(X(s) + 0.5, py + ph + 8); ctx.stroke(); ctx.fillText(String(s), X(s), py + ph + 20); }
    const pass = Math.floor(T); const ph2 = T - pass; if (ph2 < 0.35) { ctx.fillStyle = "rgba(96,165,250," + (0.18 * (1 - ph2 / 0.35)) + ")"; ctx.fillRect(ax0 - 10, py - 8, ax1 - ax0 + 20, ph + 16); }
    tag(g, "pass " + pass + "  (every second)", 90, 26, { size: 10, align: "center", maxW: 150 }); const palette = ["#6ee7b7", "#fbbf24", "#60a5fa", "#f472b6", "#a78bfa", "#fb923c", "#34d399", "#f87171"];
    ctx.save(); ctx.beginPath(); ctx.rect(ax0 - 10, py - 8, ax1 - ax0 + 20, ph + 16); ctx.clip(); let waiting = 0; for (const t of tickets) { if (t.created > T) continue; const matched = t.matchT >= 0 && t.matchT <= T; const y = py + 8 + (t.id % 9) * (ph - 16) / 8; const col = matched ? palette[t.match % palette.length] : "#e5edf7";
      if (matched) { const u = clamp((T - t.matchT) / 0.7); if (u >= 1) continue; ctx.globalAlpha = 1 - u; } else waiting++;
      const yy = matched ? y + (clamp((T - t.matchT) / 0.7)) * 6 : y;
      ctx.strokeStyle = css(hex(matched ? col : "#8b9bb0"), matched ? 0.8 : 0.45); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(t.skill - t.range), yy); ctx.lineTo(X(t.skill + t.range), yy); ctx.stroke(); ctx.beginPath(); ctx.moveTo(X(t.skill - t.range), yy - 3); ctx.lineTo(X(t.skill - t.range), yy + 3); ctx.moveTo(X(t.skill + t.range), yy - 3); ctx.lineTo(X(t.skill + t.range), yy + 3); ctx.stroke();
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(X(t.skill), yy, 4.2, 0, 6.3); ctx.fill(); if (t.count === 2) { ctx.beginPath(); ctx.arc(X(t.skill) + 7, yy, 4.2, 0, 6.3); ctx.fill(); }
      if (!matched) { ctx.fillStyle = "#8b9bb0"; ctx.font = "600 8px ui-sans-serif, system-ui, sans-serif"; ctx.textAlign = "left"; ctx.fillText("pass " + Math.min(MAXPASS, Math.max(0, pass - Math.ceil(t.created) + 1)), X(t.skill) - 8, yy + 12); } ctx.globalAlpha = 1; }
    ctx.restore();
    // matches strip
    const done = matches.filter((m) => m.t <= T).slice(-4); const my = 276; ctx.fillStyle = "rgba(255,255,255,0.035)"; ctx.fillRect(ax0 - 10, my - 14, ax1 - ax0 + 20, 70);
    done.forEach((m, i) => { const idx = matches.indexOf(m); const x0 = ax0 + i * 142; const ids = m.ids.map((id) => tickets[id]); const players = ids.reduce((s, x) => s + x.count, 0); const sk = ids.map((x) => x.skill); const spread = Math.max(...sk) - Math.min(...sk);
      ctx.fillStyle = palette[idx % palette.length]; ctx.beginPath(); ctx.arc(x0 + 6, my + 2, 5, 0, 6.3); ctx.fill(); ctx.fillStyle = "#eaf1f8"; ctx.font = "700 10px ui-sans-serif, system-ui, sans-serif"; ctx.textAlign = "left"; ctx.fillText("match " + (idx + 1), x0 + 16, my + 5); ctx.fillStyle = "#c8d4e3"; ctx.font = "600 9px ui-sans-serif, system-ui, sans-serif"; ctx.fillText(players + " players, spread " + spread, x0 + 2, my + 22); ctx.fillStyle = "#8b9bb0"; ctx.fillText("tickets " + ids.map((x) => "#" + x.id).join(" "), x0 + 2, my + 36); });
    tag(g, waiting + " waiting   " + matches.filter((m) => m.t <= T).length + " matches   size " + MIN + " to " + MAX + ", multiple of " + MULT, 470, 26, { size: 10, align: "center", maxW: 250 }); tag(g, "bars = skill range each ticket accepts; double dot = party of two", 320, 345, { size: 9, align: "center", maxW: 420, color: "#8b9bb0" }); } });
