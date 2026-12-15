import { run, C, text, btn, type Demo } from "./kit.ts";
// Lens flare after three.js Lensflare (examples/jsm/objects/Lensflare.js, MIT): a 16x16 probe around the light is filled magenta wherever nothing is
// in front of the light, nine samples of it give visibility = mean(r) * (1 - mean(g)) * mean(b), and flare sprites sit at light + (-2 * light) * d in
// normalised screen space. Swaying branches cover the sun; the probe is drawn enlarged in the corner. Drag to move the sun.
type Occ = { x: number; y: number; r: number };
export default (el: HTMLElement, animated: boolean) => {
  const N = 360; let white = false, drag: [number, number] | null = null; const els: [number, number, number][] = [[0, 26, 0], [0.3, 7, 1], [0.5, 12, 2], [0.62, 5, 1], [0.8, 18, 2], [1, 9, 0]];
  let W = 1, H = 1;
  const occluders = (k: number, w: number, h: number): Occ[] => { const s = Math.sin((k / N) * Math.PI * 2); const o: Occ[] = []; for (let i = 0; i < 9; i++) { const t = i / 8; o.push({ x: w * (0.48 + t * 0.5) + s * w * 0.06 * (0.4 + t), y: h * (0.08 + t * 0.32) + Math.sin(i * 1.7) * 6, r: 6 + (i % 3) * 3 }); } return o; };
  const covered = (os: Occ[], x: number, y: number) => os.some((o) => (x - o.x) ** 2 + (y - o.y) ** 2 < o.r * o.r);
  const d: Demo = { frames: N, fps: 30, aspect: 0.62, caption: "A sun behind swaying branches. The enlarged square at the top left is the 16 by 16 pixel probe around the sun: magenta where the sun is visible, the branch colour where it is covered, with the nine sample points. Flare sprites lie on the line from the sun through the centre and fade by red x (1 - green) x blue of the averaged samples. The button switches the branches between black and white, which changes the visibility for the same coverage. Drag to move the sun.",
    render(ctx, w, h, k) { W = w; H = h; const c = C(); const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#1b3a5c"); g.addColorStop(1, "#0b1520"); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      const t = (k / N) * Math.PI * 2; const L: [number, number] = drag ?? [w * (0.62 + 0.18 * Math.cos(t)), h * (0.24 + 0.08 * Math.sin(t * 2))];
      ctx.fillStyle = "#fff6d8"; ctx.beginPath(); ctx.arc(L[0], L[1], 9, 0, Math.PI * 2); ctx.fill();
      const os = occluders(k, w, h); const oc = white ? "#ffffff" : "#000000"; ctx.strokeStyle = oc; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(w, h * 0.42); os.slice().reverse().forEach((o) => ctx.lineTo(o.x, o.y)); ctx.stroke();
      ctx.fillStyle = oc; for (const o of os) { ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = "#05080c"; ctx.fillRect(0, h * 0.82, w, h * 0.18);
      // probe: 16x16 pixels centred on the light (one CSS pixel per probe pixel); covered pixels keep the occluder colour, others become magenta
      const px: [number, number, number][] = []; for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { const x = L[0] - 8 + i + 0.5, y = L[1] - 8 + j + 0.5; const cv = covered(os, x, y); px.push(cv ? (white ? [1, 1, 1] : [0, 0, 0]) : [1, 0, 1]); }
      let r = 0, gg = 0, b = 0; for (const u of [0.1, 0.5, 0.9]) for (const v of [0.1, 0.5, 0.9]) { const p = px[Math.min(15, Math.floor(v * 16)) * 16 + Math.min(15, Math.floor(u * 16))]; r += p[0]; gg += p[1]; b += p[2]; }
      const onScreen = L[0] - 8 >= 0 && L[1] - 8 >= 0 && L[0] + 8 <= w && L[1] + 8 <= h; const vis = onScreen ? (r / 9) * (1 - gg / 9) * (b / 9) : 0;
      const nx = (L[0] / w) * 2 - 1, ny = (L[1] / h) * 2 - 1; ctx.globalCompositeOperation = "lighter";
      els.forEach(([dd, sz, hue]) => { const ex = nx + -2 * nx * dd, ey = ny + -2 * ny * dd; const X = (ex + 1) * 0.5 * w, Y = (ey + 1) * 0.5 * h; const rad = (sz / 400) * h * 3;
        const gr = ctx.createRadialGradient(X, Y, 0, X, Y, rad); const col = ["255,220,160", "140,200,255", "200,150,255"][hue]; gr.addColorStop(0, "rgba(" + col + "," + 0.55 * vis + ")"); gr.addColorStop(1, "rgba(" + col + ",0)"); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(X, Y, rad, 0, Math.PI * 2); ctx.fill(); });
      ctx.globalCompositeOperation = "source-over";
      const zs = Math.max(3, Math.min(5, w / 90)), zx = 8, zy = 22; for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { const p = px[j * 16 + i]; ctx.fillStyle = "rgb(" + p.map((q) => q * 255).join(",") + ")"; ctx.fillRect(zx + i * zs, zy + j * zs, zs, zs); }
      ctx.strokeStyle = c.ink; ctx.strokeRect(zx, zy, 16 * zs, 16 * zs); ctx.fillStyle = "#ffb454"; for (const u of [0.1, 0.5, 0.9]) for (const v of [0.1, 0.5, 0.9]) { ctx.beginPath(); ctx.arc(zx + u * 16 * zs, zy + v * 16 * zs, 2, 0, Math.PI * 2); ctx.fill(); }
      text(ctx, "visibility " + vis.toFixed(3) + "  (r " + (r / 9).toFixed(2) + ", g " + (gg / 9).toFixed(2) + ", b " + (b / 9).toFixed(2) + ")" + (onScreen ? "" : "  probe off screen: no flare"), 8, 14, c.ink, 11); },
    pointer(x, y, kind) { if (kind === "up") return false; drag = [Math.max(0, Math.min(W, x)), Math.max(0, Math.min(H, y))]; return true; },
    extra(bar, refresh) { const b = btn(bar, "Branches: black", () => { white = !white; b.textContent = "Branches: " + (white ? "white" : "black"); refresh(); }); btn(bar, "Reset sun", () => { drag = null; refresh(); }); } };
  return run(el, d, animated);
};
