import { run, C, text, btn, type Demo } from "./kit.ts";
// Reversed-Z depth (three.js Matrix4.makePerspective with reversedDepth, MIT): near 0.1, far 1000. A wall and a poster
// 1 cm in front of it, both slightly tilted, are drawn wall first with the depth test (Less, or Greater when reversed).
// Each column's stored depth is rounded to float32 (Math.fround) or to 24-bit steps; where the poster's rounded depth
// does not beat the wall's, the wall shows through (z-fighting). The camera moves from 5 m to 900 m and back.
const n = 0.1, f = 1000;
const stdZ = (d: number) => (f * (d - n)) / (d * (f - n)), revZ = (d: number) => (n * (f - d)) / (d * (f - n));
export default (el: HTMLElement, animated: boolean) => {
  const F = 360; let reversed = false, bits24 = false;
  const dist = (k: number) => { const t = 0.5 - 0.5 * Math.cos((k / F) * Math.PI * 2); return 5 * Math.pow(180, t); };
  const q = (z: number) => (bits24 ? Math.round(z * 16777215) : Math.fround(z));
  const d: Demo = { frames: F, fps: 30, aspect: 0.8, caption: "A poster 1 cm in front of a wall, seen from 5 to 900 metres. With a standard depth buffer the wall breaks through the poster in stripes as the distance grows; with reversed Z in a float buffer the poster stays whole", render(ctx, w, h, k) {
      const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const D = dist(k);
      const x0 = 12, y0 = 30, sw = w - 24, sh = h * 0.36, cols = Math.max(60, Math.floor(sw / 2)); let lost = 0;
      for (let i = 0; i < cols; i++) { const tilt = (i / cols - 0.5) * 0.002 * D; const wall = D + 0.01 + tilt, poster = D + tilt;
        const zw = q(reversed ? revZ(wall) : stdZ(wall)), zp = q(reversed ? revZ(poster) : stdZ(poster)); const wins = reversed ? zp > zw : zp < zw; if (!wins) lost++;
        ctx.fillStyle = wins ? c.a2 : c.a1; ctx.fillRect(x0 + (i * sw) / cols, y0, sw / cols + 0.6, sh); }
      text(ctx, "poster (orange) 1 cm in front of wall (blue)", x0, 20, c.ink, 11);
      text(ctx, "distance " + D.toFixed(D < 100 ? 1 : 0) + " m   wall shows through: " + Math.round((100 * lost) / cols) + "% of columns", x0, y0 + sh + 16, lost ? c.a2 : c.mut, 11);
      // depth curve on a log distance axis
      const gx = 34, gy = y0 + sh + 30, gw = w - 52, gh = h - gy - 34; ctx.strokeStyle = c.line; ctx.lineWidth = 1; ctx.strokeRect(gx, gy, gw, gh);
      ctx.beginPath(); for (let i = 0; i <= 80; i++) { const dd = Math.pow(10, -1 + (4 * i) / 80); const z = reversed ? revZ(dd) : stdZ(dd); const X = gx + (i / 80) * gw, Y = gy + gh - z * gh; i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); } ctx.strokeStyle = reversed ? c.a1 : c.a2; ctx.lineWidth = 2; ctx.stroke();
      const mx = gx + ((Math.log10(D) + 1) / 4) * gw, mz = reversed ? revZ(D) : stdZ(D); ctx.fillStyle = c.ink; ctx.beginPath(); ctx.arc(mx, gy + gh - mz * gh, 4, 0, 6.283); ctx.fill();
      text(ctx, "1", gx - 4, gy + 9, c.mut, 10, "right"); text(ctx, "0", gx - 4, gy + gh, c.mut, 10, "right");
      text(ctx, "0.1 m", gx, gy + gh + 13, c.mut, 10); text(ctx, "1000 m", gx + gw, gy + gh + 13, c.mut, 10, "right");
      text(ctx, (reversed ? "reversed: near = 1, far = 0" : "standard: near = 0, far = 1") + (bits24 ? ", 24-bit integer" : ", float32"), gx + gw / 2, gy + gh + 26, c.ink, 11, "center");
    }, extra(bar, refresh) {
      const b1 = btn(bar, "Reversed", () => { reversed = !reversed; b1.textContent = reversed ? "Standard" : "Reversed"; refresh(); });
      const b2 = btn(bar, "24-bit", () => { bits24 = !bits24; b2.textContent = bits24 ? "Float32" : "24-bit"; refresh(); }); } };
  return run(el, d, animated);
};
