import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
const prog = ["PUSH 0", "JUMP_IF 6", "RUN_LINE L1", "ADD_OPTION O1", "ADD_OPTION O2", "SHOW_OPTIONS", "RUN_LINE L2", "STOP"];
export default define<null>({ domain: "gameplay", seed: 47, params: {}, illustrative: true, animated: true, seconds: 12, stillAt: 0.4,
  alt: "On the left, a list of compiled dialogue instructions with a program counter arrow moving down them and jumping ahead on a conditional jump. In the middle, a small value stack that pushes and pops. On the right, the game's dialogue box shows the delivered line, then two options, then the line from the chosen branch.",
  setup: () => null,
  draw(g) { backdrop(g, "gameplay", false); const { ctx } = g; const T = g.t * 12; const u = T % 12;
    const pcSeq = [0, 1, 2, 3, 4, 5, 6, 7]; const k = Math.min(7, Math.floor(u / 1.4)); const pc = pcSeq[k];
    ctx.fillStyle = "#1f2433"; rrect(ctx, 20, 50, 230, 280, 8); ctx.fill();
    prog.forEach((s, i) => { ctx.fillStyle = i === pc ? "#f2c14e" : "#cfd6e6"; ctx.font = "13px monospace"; ctx.fillText(i + "  " + s, 50, 85 + i * 30); if (i === pc) ctx.fillText(">", 32, 85 + i * 30); });
    ctx.fillStyle = "#1f2433"; rrect(ctx, 270, 50, 90, 280, 8); ctx.fill(); tag(g, "stack", 290, 44, { size: 11, color: MUTED });
    const depth = k === 0 ? 1 : k === 1 ? 0 : 0; for (let i = 0; i < depth; i++) { ctx.fillStyle = "#5fb3e0"; ctx.fillRect(282, 300 - i * 30, 66, 24); }
    ctx.fillStyle = "#f4f0e0"; rrect(ctx, 380, 170, 240, 150, 8); ctx.fill(); ctx.fillStyle = "#222"; ctx.font = "14px sans-serif";
    if (k >= 2 && k < 5) ctx.fillText("Welcome, traveller.", 396, 205);
    if (k >= 3 && k < 6) { ctx.fillText("> Ask about the road", 396, 245); } if (k >= 4 && k < 6) ctx.fillText("  Say goodbye", 396, 275);
    if (k >= 6) ctx.fillText("The road leads north.", 396, 205);
    tag(g, "game shows lines and options", 390, 150, { size: 11, color: MUTED });
    vignette(g, 0.2); tag(g, "Dialogue bytecode: program counter, stack, delivered lines", 16, 24, { maxW: 610, color: INK }); } });
