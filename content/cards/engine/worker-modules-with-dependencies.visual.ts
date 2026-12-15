import { define, backdrop, vignette, tag, rrect, INK, MUTED } from "../../../packages/visuals/src/kit.ts";
export default define<null>({ domain: "engine", seed: 82, params: {}, illustrative: true, animated: true, seconds: 10, stillAt: 0.55,
  alt: "Two columns, the main thread on the left and a web worker on the right. A module box with two dependency boxes, a helper function and another module, moves across from the main thread into the worker on the first call. Then arguments travel to the worker, the module runs there with its dependencies, and the result travels back to the main thread as a resolved promise.",
  setup: () => null,
  draw(g) { backdrop(g, "engine", false); const { ctx } = g; const u = (g.t * 10) % 10;
    ctx.fillStyle = "#1f2433"; rrect(ctx, 24, 50, 250, 280, 8); ctx.fill(); rrect(ctx, 370, 50, 250, 280, 8); ctx.fill();
    tag(g, "main thread", 36, 72, { size: 13, color: INK }); tag(g, "web worker", 382, 72, { size: 13, color: INK });
    const reg = Math.min(1, Math.max(0, (u - 1) / 2.5)); const mx = 50 + reg * 350;
    const box = (x: number, y: number, w: number, t: string, c: string) => { ctx.fillStyle = c; rrect(ctx, x, y, w, 30, 5); ctx.fill(); ctx.fillStyle = "#10131c"; ctx.font = "12px monospace"; ctx.fillText(t, x + 8, y + 19); };
    box(mx, 100, 170, "module: init()", "#7fcf7a"); box(mx + 10, 140, 150, "dep: helper fn", "#5fa8d3"); box(mx + 10, 180, 150, "dep: other module", "#5fa8d3");
    tag(g, reg < 1 ? "registering once" : "registered", 40, 240, { size: 12, color: MUTED });
    if (u > 4 && u < 6) { const k = (u - 4) / 2; ctx.fillStyle = "#f2c14e"; ctx.beginPath(); ctx.arc(274 + k * 96, 270, 8, 0, 7); ctx.fill(); tag(g, "arguments", 280, 300, { size: 11, color: "#f2c14e" }); }
    if (u >= 6 && u < 7.5) tag(g, "running with deps", 420, 270, { size: 12, color: "#f2c14e" });
    if (u >= 7.5) { const k = Math.min(1, (u - 7.5) / 1.5); ctx.fillStyle = "#d96fd9"; ctx.beginPath(); ctx.arc(370 - k * 96, 270, 8, 0, 7); ctx.fill(); tag(g, k >= 1 ? "promise resolved" : "result", 60, 300, { size: 11, color: "#d96fd9" }); }
    vignette(g, 0.2); tag(g, "Worker modules with dependencies", 16, 24, { maxW: 610, color: INK }); } });
