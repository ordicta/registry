import { svg, rect, line, circle, text, pline, box, title, grid, poly } from "./lib.ts";
import type { Diagram } from "./d1.ts";
export const D: Record<string, Diagram> = {};

D["animation.dual-quaternion-skinning"] = { alt: "Two drawings of a forearm tube twisted half a turn between an elbow bone and a wrist bone. Left, linear blend skinning averages the bone matrices and the middle of the tube pinches to a thin neck, the candy-wrapper artifact. Right, dual quaternion skinning keeps the full width while twisting. Below, three steps: weight and add each bone's dual quaternion after a sign check, divide by the length of the rotation part, then rotate the vertex and add the translation.", svg: () => {
  let o = title("Dual quaternion skinning", "Blend rigid transforms, not matrices, so twisted joints keep their volume");
  const tube = (x0: number, label: string, sub: string, pinch: boolean) => {
    o += rect(x0, 72, 280, 168, "fl", 10) + text(x0 + 140, 94, label, "ink", "middle") + text(x0 + 140, 110, sub, "mut s", "middle");
    const top: [number, number][] = [], bot: [number, number][] = [];
    for (let i = 0; i <= 24; i++) { const u = i / 24, x = x0 + 30 + u * 220; const tw = Math.sin(u * Math.PI); const r = pinch ? 34 * Math.max(0.12, Math.abs(Math.cos(u * Math.PI))) : 34; top.push([x, 175 - r]); bot.push([x, 175 + r]); void tw; }
    o += pline(top, "a1", 2.5) + pline(bot, "a1", 2.5);
    for (let k = 0; k < 6; k++) { const u = (k + 0.5) / 6, x = x0 + 30 + u * 220, r = pinch ? 34 * Math.max(0.12, Math.abs(Math.cos(u * Math.PI))) : 34, a = u * Math.PI; o += line(x - Math.sin(a) * 8, 175 - r * Math.cos(a), x + Math.sin(a) * 8, 175 + r * Math.cos(a), "ln", 1.2); }
    o += circle(x0 + 30, 175, 6, "fa3") + circle(x0 + 250, 175, 6, "fa2") + text(x0 + 30, 226, "elbow", "mut s", "middle") + text(x0 + 250, 226, "wrist (half turn)", "mut s", "middle");
  };
  tube(24, "linear blend", "average matrices: middle collapses", true);
  tube(336, "dual quaternion blend", "sum, normalise: width kept", false);
  o += box(24, 258, 188, 52, "sum w x dq", "sl", "flip sign if dot < 0") + box(226, 258, 188, 52, "divide by |real|", "sl2", "stays a rigid transform") + box(428, 258, 188, 52, "rotate + translate", "sl3", "normals: rotate only");
  o += text(24, 334, "dq = (rotation q, 0.5 x translation x q): 8 numbers per bone instead of a 3x4 matrix's 12", "mut s");
  return svg("Dual quaternion skinning", "A twisted forearm skinned with linear blending pinches in the middle; dual quaternion blending keeps its width. Steps: weighted sum with sign fix, normalise, apply.", o);
} };

D["animation.motion-matching"] = { alt: "A timeline of motion capture frames split into takes, each frame a small dot. Above it, the query lists what is compared: foot positions and velocities, hip velocity, and the future path 20, 40 and 60 frames ahead; the cost is the sum of squared differences. A shaded box over a run of frames is skipped by the bounding-box test, a window around the playing frame is excluded, and an arrow jumps from the playing frame to the best match, ringed in orange. A note says the search runs every 0.1 s or when input settles.", svg: () => {
  let o = title("Motion matching", "Search the whole capture for the frame that best fits pose and plan");
  o += rect(24, 70, 300, 92, "sl", 10) + text(40, 98, "query (27 numbers)", "ink") + text(40, 124, "feet: position + velocity, hips: velocity", "mut s") + text(40, 142, "future path at +20, +40, +60 frames", "mut s");
  o += rect(340, 70, 276, 92, "sl2", 10) + text(356, 98, "cost = sum (query - frame)^2", "ink") + text(356, 124, "stop summing once over the best", "mut s") + text(356, 142, "skip whole runs via 16 / 64-frame boxes", "mut s");
  const y = 230, x0 = 34, W = 572, N = 72; o += line(x0, y, x0 + W, y, "ln", 1);
  const takes = [0, 22, 47, 72]; takes.slice(1, -1).forEach((t) => { const x = x0 + (t / N) * W; o += line(x, y - 26, x, y + 26, "sk", 1.2, "", "3 3"); });
  for (let b = 0; b < 4; b++) { const xa = x0 + (b * 18 / N) * W, xb = x0 + (((b + 1) * 18) / N) * W; if (b === 1) o += rect(xa, y - 20, xb - xa, 40, "sl3", 4); }
  const cur = 9, best = 55;
  o += rect(x0 + ((cur - 3) / N) * W, y - 16, (6 / N) * W, 32, "fl", 4);
  for (let i = 0; i < N; i++) { const x = x0 + (i / N) * W + 4, c = Math.abs(i - best) < 2 ? "fa2" : Math.abs(i - cur) < 3 ? "fa3" : "fa1"; o += circle(x, y, i === best ? 5 : 3, c); }
  o += circle(x0 + (best / N) * W + 4, y, 10, "a2") + text(x0 + (cur / N) * W + 4, y + 44, "playing (window skipped)", "mut s", "middle") + text(x0 + (best / N) * W + 4, y + 44, "best match", "ink s", "middle");
  o += text(x0 + (27 / N) * W, y - 28, "box test fails: run skipped", "mut s", "middle");
  o += '<path d="M ' + (x0 + (cur / N) * W + 4) + " " + (y - 18) + " Q " + (x0 + (32 / N) * W) + " " + (y - 70) + " " + (x0 + (best / N) * W + 4) + " " + (y - 16) + '" class="a2" stroke-width="2" marker-end="url(#ah2)"/>';
  o += text(24, 336, "search every 0.1 s or when input settles; jump hidden by an inertialized blend", "mut s");
  return svg("Motion matching", "A query of foot, hip and future-path features is compared with every frame of the capture; bounding boxes skip runs, frames near the current one are excluded, and playback jumps to the best match.", o);
} };

D["terrain.geometry-clipmaps"] = { alt: "A top-down view of nested square grids centred on a camera dot. The innermost level is a dense square; around it are three rings, each with cells twice as large as the ring inside. A thin L-shaped strip sits on two sides of each inner boundary because the finer level is never exactly centred, and a shaded band along each outer edge marks where heights blend to the coarser level. Notes give the GPU Gems 2 numbers: n = 255, 12 blocks of 64 by 64 vertices per ring, about 4 of 12 drawn after frustum culling.", svg: () => {
  let o = title("Geometry clipmaps", "Nested grids around the camera, each twice as coarse as the one inside");
  const cx = 200, cy = 212; const levels = 4;
  for (let l = levels - 1; l >= 0; l--) { const s = 4.375 * Math.pow(2, l), half = s * 4; const x = cx - half, y = cy - half;
    o += rect(x, y, half * 2, half * 2, l % 2 ? "fl" : "sl", 0);
    if (l > 0) { const band = s * 0.8; o += rect(x, y, half * 2, band, "sl2", 0) + rect(x, y + half * 2 - band, half * 2, band, "sl2", 0) + rect(x, y, band, half * 2, "sl2", 0) + rect(x + half * 2 - band, y, band, half * 2, "sl2", 0); }
    for (let i = 0; i <= 8; i++) { o += line(x + i * s, y, x + i * s, y + half * 2, "ln", 0.7) + line(x, y + i * s, x + half * 2, y + i * s, "ln", 0.7); }
    if (l > 0) { const inner = 4.375 * Math.pow(2, l - 1) * 4, w = Math.max(2, s * 0.35); o += rect(cx - inner - w, cy - inner - w, inner * 2 + w, w, "fa3", 0) + rect(cx - inner - w, cy - inner - w, w, inner * 2 + w, "fa3", 0); }
  }
  o += circle(cx, cy, 5, "fa2") + text(cx, cy + 22, "camera", "ink s", "middle");
  o += box(424, 80, 192, 52, "level l spacing 2^l", "fl", "snap to 2 x own spacing") + box(424, 142, 192, 52, "12 blocks per ring", "sl", "m x m, m = (n + 1) / 4") + box(424, 204, 192, 52, "L-strip + blend band", "sl2", "z' = (1 - a) z + a zc");
  o += text(424, 282, "n = 255: 64 x 64 blocks", "mut s") + text(424, 300, "about 4 of 12 blocks drawn", "mut s") + text(424, 318, "after frustum culling", "mut s");
  return svg("Geometry clipmaps", "Nested square grids centred on the camera, each level twice as coarse, built from shared blocks, L-shaped strips and a height blend band near each outer edge.", o);
} };

D["networking.client-side-prediction"] = { alt: "A timeline diagram with a client lane on top and a server lane below. The client sends inputs 1 and 2 to the right and moves its character at once to x = 11 and x = 12. The server's reply 'x = 11, last processed input 1' arrives later, sloping back up to the client lane. At that point the client drops input 1, sets x to 11, replays the unconfirmed input 2 and lands back on x = 12, so the player sees no jump. A side panel lists the loop: number and send every input, apply it locally, keep unconfirmed inputs, on each server reply reset to the server state and replay the rest.", svg: () => {
  let o = title("Client-side prediction + reconciliation", "Act now, then correct from the server's past state and replay");
  const yC = 110, yS = 250, x0 = 40, sc = 1.4; const X = (ms: number) => x0 + ms * sc;
  o += text(24, yC - 18, "client", "ink s") + text(24, yS + 30, "server", "ink s") + line(x0, yC, X(280), yC, "ln", 1.5) + line(x0, yS, X(280), yS, "ln", 1.5);
  o += line(X(0), yC, X(125), yS, "a1", 1.5, "url(#ah1)") + line(X(20), yC, X(145), yS, "a1", 1.5, "url(#ah1)");
  o += text(X(0), yC - 6, "#1", "mut s", "middle") + text(X(20), yC - 6, "#2", "mut s", "middle");
  o += text(X(40), yC - 24, "x 10 -> 11 -> 12 (predicted)", "ink s");
  o += circle(X(125), yS, 4, "fa3") + line(X(125), yS, X(250), yC, "a2", 1.8, "url(#ah2)") + text(256, yS - 24, "x = 11, last = #1", "ink s");
  o += circle(X(250), yC, 6, "fa2") + text(X(250), yC - 14, "reset to 11, replay #2 -> 12", "ink s", "middle");
  o += box(452, 140, 164, 40, "number + send input", "fl") + box(452, 188, 164, 40, "apply locally now", "sl") + box(452, 236, 164, 40, "keep unconfirmed", "fl") + box(452, 284, 164, 40, "reset + replay", "sl2");
  o += text(24, 334, "physics variant (Mirror): replay stored state changes instead of inputs", "mut s");
  return svg("Client-side prediction and server reconciliation", "Inputs are applied locally at once; when the server's older state arrives the client resets to it and replays unconfirmed inputs.", o);
} };

D["rendering.visibility-buffer"] = { alt: "Two pipelines compared. Top, a g-buffer path: the geometry pass writes several per-pixel textures (normal, colour, roughness; 16 to 32 bytes per sample) and a lighting pass reads them. Bottom, a visibility buffer path: the geometry pass writes one 4-byte id per pixel, cluster shifted left 7 bits with a 7-bit triangle index, and the shading pass fetches the triangle's three vertices, computes barycentric weights and interpolates before shading. A small pixel grid shows each pixel tinted by its triangle.", svg: () => {
  let o = title("Visibility buffer", "Store which triangle each pixel sees; rebuild the rest when shading");
  o += text(24, 86, "g-buffer", "ink s") + box(24, 96, 120, 48, "geometry pass", "fl") + line(146, 120, 172, 120, "sk", 1.5, "url(#ah)");
  ["normal", "colour", "rough"].forEach((s, i) => { o += rect(176 + i * 50, 96, 46, 48, "sl3", 6) + text(199 + i * 50, 124, s, "ink s", "middle"); });
  o += line(328, 120, 354, 120, "sk", 1.5, "url(#ah)") + box(358, 96, 104, 48, "lighting", "fl") + text(176, 160, "16 to 32 bytes per sample", "mut s");
  o += text(24, 196, "visibility buffer", "ink s") + box(24, 206, 120, 48, "geometry pass", "fl") + line(146, 230, 172, 230, "sk", 1.5, "url(#ah)");
  o += rect(176, 206, 46, 48, "sl2", 6) + text(199, 234, "id", "ink s", "middle") + line(224, 230, 250, 230, "sk", 1.5, "url(#ah)") + box(254, 206, 208, 48, "fetch 3 verts, barycentrics", "sl", "interpolate, then shade");
  o += text(176, 274, "4 bytes: (cluster << 7) | triangle", "mut s") + text(176, 290, "atomic max of (depth << 32) | ids", "mut s");
  const gx = 486, gy = 96, s = 13; const tris: [number, number][][] = [[[0, 0], [9, 0], [0, 9]], [[9, 0], [9, 9], [0, 9]], [[3, 2], [8.6, 5], [4, 8.6]]];
  const inT = (p: [number, number], t: [number, number][]) => { const [a, b, c] = t; const d = (p1: [number, number], p2: [number, number], p3: [number, number]) => (p1[0] - p3[0]) * (p2[1] - p3[1]) - (p2[0] - p3[0]) * (p1[1] - p3[1]); const d1 = d(p, a, b), d2 = d(p, b, c), d3 = d(p, c, a); return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0)); };
  const cls = ["sl", "sl3", "fa2"]; for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) { const p: [number, number] = [i + 0.5, j + 0.5]; let k = 0; for (let t = 0; t < 3; t++) if (inT(p, tris[t])) k = t; o += rect(gx + i * s, gy + j * s, s - 1, s - 1, cls[k], 1); }
  o += poly(tris[2].map((p) => [gx + p[0] * s, gy + p[1] * s] as [number, number]), "a2", 1.5) + text(gx, gy + 9 * s + 18, "pixel = triangle id", "mut s");
  o += text(24, 334, "trade: much less memory traffic, more recomputation per pixel; transparency drawn separately", "mut s");
  return svg("Visibility buffer", "A g-buffer path writes fat per-pixel attributes; a visibility buffer path writes a small triangle id and rebuilds attributes during shading.", o);
} };
