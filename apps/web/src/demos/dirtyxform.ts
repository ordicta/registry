import { run, C, text, slider, type Demo } from "./kit.ts";
// World transforms with dirty flags, following three.js Object3D.updateMatrix / updateMatrixWorld (MIT): setting a local
// transform rebuilds the local matrix and sets the dirty flag; once per frame a depth-first walk from the root recomputes
// world = parent.world x local only where the flag is set or force came from above, clears the flag and forces the
// children. The scene is a small 2D solar system (planets and moons move) next to a town that never moves. With
// "auto local" on (three.js's default) every node rebuilds its local matrix each frame, so everything is recomputed.
type M = [number, number, number, number, number, number]; // a c e / b d f (2D affine)
const mul = (p: M, q: M): M => [p[0] * q[0] + p[2] * q[1], p[1] * q[0] + p[3] * q[1], p[0] * q[2] + p[2] * q[3], p[1] * q[2] + p[3] * q[3], p[0] * q[4] + p[2] * q[5] + p[4], p[1] * q[4] + p[3] * q[5] + p[5]];
const compose = (x: number, y: number, a: number): M => [Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), x, y];
interface N { name: string; x: number; y: number; a: number; local: M; world: M; dirty: boolean; kids: N[]; spin?: number; flash: number; r: number; col: number; }
const node = (name: string, x: number, y: number, r: number, col: number, spin?: number, kids: N[] = []): N => ({ name, x, y, a: 0, local: compose(x, y, 0), world: [1, 0, 0, 1, 0, 0], dirty: true, kids, spin, flash: 0, r, col });
export function updateWorld(n: N, parent: M | null, force: boolean, autoLocal: boolean, count: { n: number }) {
  if (autoLocal) { n.local = compose(n.x, n.y, n.a); n.dirty = true; }
  if (n.dirty || force) { n.world = parent ? mul(parent, n.local) : n.local; n.dirty = false; force = true; count.n++; n.flash = 1; }
  for (const k of n.kids) updateWorld(k, n.world, force, autoLocal, count);
}
export default (el: HTMLElement, animated: boolean) => {
  const F = 720; let autoLocal = 0;
  const orbit = (spin: number, body: N) => node("orbit", 0, 0, 0, 0, spin, [body]); // an invisible pivot that turns, carrying a body at an offset
  const build = () => node("root", 0, 0, 3, 0, undefined, [
    node("sun", -0.32, 0, 10, 2, undefined, [orbit(0.9, node("planet", 0.22, 0, 6, 1, undefined, [orbit(3.1, node("moon", 0.07, 0, 3, 0))])), orbit(1.7, node("planet", 0.13, 0, 5, 1, undefined, [orbit(4.0, node("moon", 0.045, 0, 2.5, 0)), orbit(-2.6, node("moon", 0.065, 0, 2.5, 0))])), orbit(0.35, node("comet", 0.3, 0, 3, 2))]),
    node("town", 0.4, 0.05, 6, 0, undefined, [0, 1, 2, 3].map((i) => node("house", -0.22 + i * 0.15, 0.12 * (i % 2 ? 1 : -1), 4, 1, undefined, [node("door", 0, 0.035, 2, 0), node("roof", 0, -0.035, 2, 2)]))),
  ]);
  let root = build(), lastK = -1, total = 0, recomputed = 0, cum = 0, cumAll = 0;
  const all = (n: N, out: N[] = []) => { out.push(n); n.kids.forEach((k) => all(k, out)); return out; };
  const step = (k: number) => { if (k < lastK || lastK < 0) { root = build(); cum = 0; cumAll = 0; } lastK = k; const t = k / 30;
    for (const n of all(root)) { n.flash *= 0.6; if (n.spin !== undefined) { n.a = t * n.spin; n.local = compose(n.x, n.y, n.a); n.dirty = true; } }
    const cnt = { n: 0 }; updateWorld(root, null, false, !!autoLocal, cnt); total = all(root).length; recomputed = cnt.n; cum += cnt.n; cumAll += total; };
  const d: Demo = { frames: F, fps: 30, aspect: 0.66, caption: "A small scene graph: a sun with orbiting planets and moons on the left, and a town of houses on the right that never moves. Each frame only nodes that moved, or whose parent moved, have their world matrix recomputed; they flash as it happens. The town stays dark. Turning on auto local, which three.js does by default, rebuilds every node's local matrix each frame, so every node is recomputed", render(ctx, w, h, k) {
      if (k !== lastK) step(k); const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const S = Math.min(w, h * 1.4) * 0.8, ox = w / 2, oy = h * 0.46; const cols = [c.a1, c.a2, c.a3];
      const drawN = (n: N, pw: [number, number] | null): void => { if (n.r === 0) { n.kids.forEach((kk) => drawN(kk, pw)); return; } const px = ox + n.world[4] * S, py = oy + n.world[5] * S; if (pw && n.name !== "sun" && n.name !== "town") { ctx.strokeStyle = c.line; ctx.beginPath(); ctx.moveTo(pw[0], pw[1]); ctx.lineTo(px, py); ctx.stroke(); }
        if (n.name !== "root") { ctx.fillStyle = cols[n.col]; ctx.globalAlpha = 0.35 + 0.65 * n.flash; ctx.beginPath(); ctx.arc(px, py, n.r, 0, 7); ctx.fill(); ctx.globalAlpha = 1; if (n.flash > 0.9) { ctx.strokeStyle = c.ink; ctx.beginPath(); ctx.arc(px, py, n.r + 3, 0, 7); ctx.stroke(); } }
        n.kids.forEach((kk) => drawN(kk, n.name === "root" ? null : [px, py])); };
      drawN(root, null);
      text(ctx, "recomputed this frame: " + recomputed + " of " + total + " nodes", 8, 16, c.ink, 11);
      text(ctx, "so far: " + cum + " world multiplies instead of " + cumAll + (autoLocal ? " (auto local: all of them)" : ""), 8, 32, c.mut, 11);
      text(ctx, "flashing = recomputed; dim = skipped (clean, no force from above)", 8, h - 8, c.mut, 10);
    }, extra(bar, refresh) { slider(bar, "auto local", 0, 1, 1, autoLocal, (v) => { autoLocal = v; lastK = -1; refresh(); }); } };
  return run(el, d, animated);
};
