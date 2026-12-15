import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
export default define<null>({ domain: "networking", seed: 46, params: {}, illustrative: true, animated: true, seconds: 12, stillAt: 0.5,
  alt: "A server holding room state as a grid of fields, some of which light up when they change. Three clients sit on the right. A newly joined client receives a large full-state message from the cached encoding, while joined clients receive small patch messages carrying only the changed fields on each tick. A tick with no changes sends nothing.",
  setup: () => null,
  draw(g) { backdrop(g, "networking", false); const { ctx } = g; const T = g.t * 12; const u = T % 12;
    ctx.fillStyle = "#1f2740"; rrect(ctx, 30, 70, 200, 230, 8); ctx.fill(); tag(g, "room state", 90, 60, { size: 12, color: INK });
    const tick = Math.floor(u / 1.5); const changed = tick % 3 === 2 ? [] : [(tick * 3) % 12, (tick * 5 + 1) % 12];
    for (let i = 0; i < 12; i++) { const x = 50 + (i % 3) * 56, y = 90 + Math.floor(i / 3) * 50; ctx.fillStyle = changed.includes(i) ? "#f2c14e" : "#33406a"; rrect(ctx, x, y, 46, 40, 4); ctx.fill(); }
    const clients = [110, 190, 270]; const joined = u > 6;
    clients.forEach((y, i) => { const isNew = i === 2; const on = !isNew || joined; ctx.fillStyle = on ? "#2a3350" : "#1a1e2c"; rrect(ctx, 500, y - 25, 110, 50, 6); ctx.fill(); tag(g, isNew ? (joined ? "client C (new)" : "client C") : "client " + "AB"[i], 512, y + 5, { size: 12, color: on ? "#fff" : MUTED }); });
    const p = (u % 1.5) / 1.5;
    clients.forEach((y, i) => { if (i === 2 && !joined) return; const full = i === 2 && u < 7.5; if (!full && changed.length === 0) return;
      const x = mix(230, 500, p); ctx.fillStyle = full ? "#5fb3e0" : "#7fcf7a"; const w = full ? 60 : 22; rrect(ctx, x, y - 8, w, 16, 4); ctx.fill(); });
    tag(g, changed.length ? "changed fields highlighted" : "no changes: no patch", 40, 325, { size: 12, color: INK });
    tag(g, "blue: full state   green: patch", 360, 330, { size: 11, color: MUTED });
    vignette(g, 0.2); tag(g, "Cached full state for joiners, patches for joined clients", 16, 24, { maxW: 610, color: INK }); } });
