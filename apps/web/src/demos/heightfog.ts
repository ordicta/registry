import { run, C, text, slider, type Demo } from "./kit.ts";
// Exponential height fog as in Filament's surface_fog.fs (Apache-2.0): density d x exp(-f x (h - h0)), integrated in
// closed form along each ray. A camera bobs up and down over hilly ground; a fan of rays hits the ground and each is
// drawn with its fog opacity. The strip on the right is what the camera sees: ground colour blended towards the fog
// colour by that opacity. Rising rays and a high camera get less fog; rays into the valley get more.
export function fogOpacity(dens: number, f: number, camH: number, vy: number, dist: number, start = 0, maxOp = 1) {
  const e = -f * camH, dz = dens * Math.exp(e), fh = f * vy; const perM = Math.abs(fh) > 0.00125 ? (dz - dens * Math.exp(e - fh)) / fh : dz;
  return Math.min(1 - Math.exp(-perM * Math.max(dist - start, 0)), maxOp); }
const ground = (x: number) => 6 + 5 * Math.sin(x * 0.045 + 0.6) + 3 * Math.sin(x * 0.13 + 2) - 7 * Math.exp(-((x - 95) ** 2) / 300);
export default (el: HTMLElement, animated: boolean) => {
  const F = 420, RAYS = 40, XMAX = 200, YMAX = 40; let dens = 0.12, fall = 0.35;
  const d: Demo = { frames: F, fps: 30, aspect: 0.66, caption: "Side view of exponential height fog: thick at the fog floor and thinning with height. A camera rises and falls over hilly ground; each ray to the ground is coloured by how much fog it passes through, using the exact integral. The strip on the right shows what the camera sees", render(ctx, w, h, k) {
      const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const sw = Math.max(36, w * 0.12), pw = w - sw - 16, X = (x: number) => 8 + (x / XMAX) * pw, Y = (y: number) => h - 22 - (y / YMAX) * (h - 44);
      for (let y = 0; y < YMAX; y += 1) { const a = Math.min(0.55, dens * Math.exp(-fall * y) * 3); ctx.fillStyle = "rgba(180,200,220," + a.toFixed(3) + ")"; ctx.fillRect(8, Y(y + 1), pw, Y(y) - Y(y + 1) + 0.5); }
      ctx.fillStyle = "#2d4a33"; ctx.beginPath(); ctx.moveTo(X(0), Y(0)); for (let x = 0; x <= XMAX; x += 2) ctx.lineTo(X(x), Y(Math.max(0, ground(x)))); ctx.lineTo(X(XMAX), Y(0)); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = c.mut; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(8, Y(0)); ctx.lineTo(8 + pw, Y(0)); ctx.stroke(); ctx.setLineDash([]); text(ctx, "fog floor", 12, Y(0) - 4, c.mut, 10);
      const camH = 12 + 9 * Math.sin((k / F) * Math.PI * 2), cx = 14; ctx.fillStyle = c.a3; ctx.fillRect(X(cx) - 6, Y(camH) - 5, 12, 10);
      const strip: { op: number; col: [number, number, number] }[] = [];
      for (let r = 0; r < RAYS; r++) { const ang = (-0.55 + (r / (RAYS - 1)) * 0.75), dx = Math.cos(ang), dy = Math.sin(ang); let t = 0, hit = false;
        while (t < 260) { t += 0.8; const px = cx + dx * t, py = camH + dy * t; if (px > XMAX || py > YMAX) break; if (py <= ground(px)) { hit = true; break; } }
        const ex = cx + dx * t, ey = camH + dy * t, op = fogOpacity(dens, fall, camH, ey - camH, t);
        ctx.strokeStyle = hit ? "rgba(255,180,84," + (0.25 + 0.75 * (1 - op)).toFixed(3) + ")" : "rgba(147,161,176,0.25)"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(X(cx), Y(camH)); ctx.lineTo(X(ex), Y(ey)); ctx.stroke();
        const g: [number, number, number] = hit ? [0.18, 0.34 + 0.1 * Math.sin(ex), 0.2] : [0.3, 0.45, 0.75]; strip.push({ op: hit ? op : fogOpacity(dens, fall, camH, ey - camH, t), col: g }); }
      const sx = w - sw - 4, sh = (h - 44) / RAYS; strip.forEach((s, i) => { const fc = [0.72, 0.78, 0.86]; const m = s.col.map((v, j) => v * (1 - s.op) + fc[j] * s.op); ctx.fillStyle = "rgb(" + m.map((v) => Math.round(v * 255)).join(",") + ")"; ctx.fillRect(sx, 22 + (RAYS - 1 - i) * sh, sw, sh + 0.5); });
      text(ctx, "camera view", sx + sw / 2, 16, c.mut, 10, "center");
      const flat = fogOpacity(dens, fall, camH, 0, 100); text(ctx, "camera " + camH.toFixed(1) + " m above the floor; flat 100 m ray opacity " + Math.round(flat * 100) + "%", 8, 14, c.ink, 10);
      text(ctx, "bright rays: little fog, faint rays: thick fog", 8, h - 6, c.mut, 10);
    }, extra(bar, refresh) { slider(bar, "density", 0.02, 0.3, 0.01, dens, (v) => { dens = v; refresh(); }); slider(bar, "falloff", 0.05, 1, 0.05, fall, (v) => { fall = v; refresh(); }); } };
  return run(el, d, animated);
};
