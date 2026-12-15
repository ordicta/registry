import { define, backdrop, tag, vignette, pal } from "../../../packages/visuals/src/kit.ts";
// Deferred command queues in the layout of Bevy's CommandQueue (MIT OR Apache-2.0), simulated for 6 frames: four systems
// each append commands (spawn 16 bytes with the reserved id, despawn 8, insert 12, a zero-sized marker 0) after an 8-byte
// function-pointer header, packed. Each column is one frame: the four queues' bytes stacked, then the world's entity count
// after the sync point applies them in order. Seeded so it is repeatable.
type Cmd = { k: number; size: number }; type S = { frames: { queues: Cmd[][]; alive: number }[] };
const SIZES = [16, 8, 12, 0], COLS = ["#5cc8ff", "#ffb454", "#c79bff", "#8be0a4"], NAMES = ["spawn (16 B)", "despawn (8 B)", "insert (12 B)", "marker (0 B)"];
export default define<S>({ domain: "ecs", seed: 9, params: { frames: 6, systems: 4, headerBytes: 8 }, illustrative: true, animated: false,
  alt: "Six columns, one per frame, each showing four stacked byte strips, one per system's command queue. Every command is a grey 8-byte header block followed by a coloured block sized to its data: blue spawns, orange despawns, purple inserts and zero-sized markers that are a header only, underlined in green. Under each column, a bar shows how many entities exist after that frame's sync point applies the queues in order, rising and falling as spawns and despawns land.",
  setup: (rand) => { let alive = 40; const frames: S["frames"] = [];
    for (let f = 0; f < 6; f++) { const queues: Cmd[][] = []; for (let s = 0; s < 4; s++) { const q: Cmd[] = []; const n = 1 + Math.floor(rand() * 4); for (let i = 0; i < n; i++) { const k = Math.floor(rand() * 4); q.push({ k, size: SIZES[k] }); } queues.push(q); }
      for (const q of queues) for (const c of q) { if (c.k === 0) alive++; if (c.k === 1 && alive > 0) alive--; } frames.push({ queues, alive }); }
    return { frames }; },
  draw(g, s) { backdrop(g, "ecs", true); const p = pal("ecs"); const { ctx } = g; const cw = 96, x0 = 24, u = 1.15;
    s.frames.forEach((fr, f) => { const x = x0 + f * (cw + 6); tag(g, "frame " + (f + 1), x + cw / 2, 52, { align: "center", size: 10 });
      fr.queues.forEach((q, si) => { let y = 70 + si * 52, bx = x; for (const c of q) { const hw = 8 * u * 2.2, dw = c.size * u * 2.2; if (bx + hw + dw > x + cw) { bx = x; y += 13; } ctx.fillStyle = "rgba(200,210,225,0.35)"; ctx.fillRect(bx, y, hw - 1, 11); ctx.fillStyle = COLS[c.k]; if (dw) ctx.fillRect(bx + hw, y, dw - 1, 11); else ctx.fillRect(bx, y + 11, hw - 1, 2.5); bx += hw + dw; } });
      const bh = fr.alive * 0.5; ctx.fillStyle = p.glow; ctx.globalAlpha = 0.85; ctx.fillRect(x + 20, 330 - bh + 0, cw - 40, bh - 0); ctx.globalAlpha = 1; tag(g, fr.alive + " entities", x + cw / 2, 340, { align: "center", size: 9, maxW: cw }); });
    NAMES.forEach((n, i) => tag(g, n, 24 + i * 150, 282, { size: 9, color: COLS[i], maxW: 146 }));
    vignette(g, 0.12); tag(g, "Deferred command queues: [8-byte fn header | command bytes], applied at the sync point", 16, 18, { maxW: 610, color: p.glow }); } });
