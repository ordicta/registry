import { define, backdrop, tag, vignette, pal } from "../../../packages/visuals/src/kit.ts";
// Nine-slice scaling with Phaser's cut lines (src/gameobjects/nineslice/NineSlice.js, MIT): a procedurally painted 24 x 24
// pixel frame with 8-pixel borders (stored as a pixel array) is drawn three ways at 4x pixel scale: the source, plain scaling
// to 118 x 30, and nine-slice to 118 x 30 (corners kept at 8 pixels, edges and centre stretched).
type S = { px: string[] };
const N = 24, B = 8;
export default define<S>({ domain: "ui", seed: 1, params: { source: N, border: B, target: "118x30" }, illustrative: true, animated: false,
  alt: "Left, a small square pixel-art frame with a gold border and a rivet in each corner. Top right, the same frame stretched to a wide bar by plain scaling: the corners and rivets are smeared into long ovals and the border is thick on the sides and thin on top. Bottom right, the same wide bar drawn with nine-slice scaling: the corner rivets and border thickness match the small original exactly, and only the edges and the patterned centre are stretched.",
  setup: () => { const px: string[] = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const e = Math.min(x, y, N - 1 - x, N - 1 - y); let c = "#24304a"; if (e === 0) c = "#1c2433"; else if (e <= 2) c = "#e0a84a"; else if ((x + y) % 4 === 0) c = "#3a4d74";
      const cx = x < N / 2 ? 4 : N - 5, cy = y < N / 2 ? 4 : N - 5; if (Math.abs(x - cx) <= 1 && Math.abs(y - cy) <= 1) c = x === cx && y === cy ? "#8a5a1a" : "#fff1c9"; px.push(c); } return { px }; },
  draw(g, s) { backdrop(g, "ui", true); const p = pal("ui"); const { ctx } = g; const k = 4;
    const blit = (sx: number, sy: number, sw: number, sh: number, dx: number, dy: number, dw: number, dh: number) => { for (let y = 0; y < Math.round(dh); y++) for (let x = 0; x < Math.round(dw); x++) { const u = sx + Math.min(sw - 1, Math.floor((x / dw) * sw)), v = sy + Math.min(sh - 1, Math.floor((y / dh) * sh)); ctx.fillStyle = s.px[v * N + u]; ctx.fillRect(dx + x * k, dy + y * k, k, k); } };
    blit(0, 0, N, N, 24, 140, N, N);
    const W = 118, H = 30, X = 140, Y1 = 56, Y2 = 200; blit(0, 0, N, N, X, Y1, W, H);
    const xs = [0, B, W - B, W], ys = [0, B, H - B, H], us = [0, B, N - B, N]; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) blit(us[i], us[j], us[i + 1] - us[i], us[j + 1] - us[j], X + xs[i] * k, Y2 + ys[j] * k, xs[i + 1] - xs[i], ys[j + 1] - ys[j]);
    ctx.setLineDash([4, 4]); ctx.strokeStyle = "rgba(120,200,255,0.8)"; ctx.lineWidth = 1; ctx.beginPath(); for (const x of [B, W - B]) { ctx.moveTo(X + x * k, Y2 - 6); ctx.lineTo(X + x * k, Y2 + H * k + 6); } for (const y of [B, H - B]) { ctx.moveTo(X - 6, Y2 + y * k); ctx.lineTo(X + W * k + 6, Y2 + y * k); } ctx.stroke(); ctx.setLineDash([]);
    vignette(g, 0.2); tag(g, "Nine-slice: corners keep their size, edges and centre stretch", 16, 18, { maxW: 500, color: p.glow }); tag(g, "source 24 x 24", 72, 256, { align: "center", size: 10 }); tag(g, "plain scaling", 612, 186, { align: "right", size: 10 }); tag(g, "nine-slice", 612, 334, { align: "right", size: 10, color: p.glow }); } });
