import { define, backdrop, tag, pal, camera, project, camRay, v3, drawTris, boxTris, glowLine, dot, clamp, hex, V3 } from "../../../packages/visuals/src/kit.ts";
// A translate gizmo run for real. The screen factor comes from the projected length of the camera's right vector, so the arms keep the same pixel
// size while the camera dollies (the far cube shows it). The "mouse" is a point that wobbles around the x axis; its ray is cast onto the drag plane
// built from the axis and the camera direction, the grab offset is removed, the move is projected on the axis, and the total is snapped with a tension.
const STEP = 1, TENS = 0.25;
const snap = (v: number) => { const m = v % STEP; const r = Math.abs(m) / STEP; if (r < TENS) return v - m; if (r > 1 - TENS) return v - m + STEP * (v < 0 ? -1 : 1); return v; };
const cross = v3.cross, dotp = v3.dot;
export default define<any>({ domain: "tooling", seed: 6, params: { snapStep: STEP, snapTension: TENS, gizmoClipSize: 0.1 }, illustrative: true, animated: true, seconds: 10, stillAt: 0.3,
  alt: "A grid floor seen in perspective with two cubes. The near cube has a red x arrow and a green y arrow and is dragged back and forth along x by a small cursor that wobbles up and down; the cube jumps between grid lines rather than following exactly, shown by a faint ghost cube at the raw position. A far cube has the same pixel-sized arrows even though the cube is small. Labels report the raw and snapped positions.",
  setup() { return {}; },
  draw(g, _S) { backdrop(g, "tooling", false); const { ctx } = g; const t = g.still ? 0.3 : g.t; const dolly = 9 + 1.6 * Math.sin(t * Math.PI * 2);
    const eye: V3 = [0.8, 3.1, dolly], cam = camera(eye, [0, 0.5, -1], 46, 320, 190, 360);
    const gp = (p: V3) => project(cam, p);
    // floor grid
    for (let x = -6; x <= 6; x++) { const a = gp([x, 0, 6]), b = gp([x, 0, -12]); if (a[2] > 0.1 && b[2] > 0.1) glowLine(ctx, [[a[0], a[1]], [b[0], b[1]]], x === 0 ? "rgba(255,255,255,0.22)" : "rgba(255,255,255,0.08)", 1, 0); }
    for (let z = -12; z <= 6; z += 2) { const a = gp([-6, 0, z]), b = gp([6, 0, z]); if (a[2] > 0.1 && b[2] > 0.1) glowLine(ctx, [[a[0], a[1]], [b[0], b[1]]], "rgba(255,255,255,0.08)", 1, 0); }
    const gizmo = (pos: V3, label: string, px?: { dragX?: number }) => { const c = gp(pos); const r = gp(v3.add(pos, [1, 0, 0])); const rightLen = Math.hypot(r[0] - c[0], r[1] - c[1]) / 180; // camera-right approximated by world x: the camera looks along -z
      const sf = 0.2 / rightLen / 1; const sfw = sf; const arm = sfw; const colours = ["#ff5f5f", "#5fd38d", "#5fa8ff"]; const axes: V3[] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
      axes.forEach((a, i) => { const e = gp(v3.add(pos, v3.mul(a, arm))); glowLine(ctx, [[c[0], c[1]], [e[0], e[1]]], colours[i], 2.4, 5); dot(ctx, e[0], e[1], 4, colours[i], 6); }); return { c, sf: sfw }; };
    // far cube with its own gizmo
    const far: V3 = [-2.5, 0.5, -8]; const farTris = boxTris([far[0] - 0.5, 0, far[2] - 0.5], [far[0] + 0.5, 1, far[2] + 0.5], hex("#8b9bb0"), "rgba(255,255,255,0.3)"); drawTris(g, cam, farTris, { ambient: 0.6 }); const fg = gizmo([far[0], 0.5, far[2]], "far");
    // near cube: simulated drag along x
    const grabAt = 0.55; const startX = 0; const mouseWorldX = startX + grabAt + 2.8 * Math.sin(t * Math.PI * 2); const wob = 0.35 * Math.sin(t * Math.PI * 14);
    const model0: V3 = [startX, 0.5, 2]; const mouseWorld: V3 = [mouseWorldX, 0.5 + wob, 2]; const mp = gp(mouseWorld); const ray = camRay(cam, mp[0], mp[1]);
    // drag plane: contains the x axis, faces the camera
    const toCam = v3.norm(v3.sub(model0, eye)); let n: V3 = [1, 0, 0]; const ortho = cross(n, toCam); n = v3.norm(cross(n, ortho));
    const hit = (o: V3, d: V3) => { const den = dotp(n, d); if (Math.abs(den) < 1e-5) return null; const tt = dotp(n, v3.sub(model0, o)) / den; return v3.add(o, v3.mul(d, Math.abs(tt))); };
    // grab offset measured with the ray that starts the drag (mouse exactly on the axis at grab point)
    const g0 = gp([startX + grabAt, 0.5, 2]); const gray = camRay(cam, g0[0], g0[1]); const gh = hit(eye, gray)!; const c0 = gp(model0); const sf0 = (() => { const r = gp(v3.add(model0, [1, 0, 0])); return 0.2 / (Math.hypot(r[0] - c0[0], r[1] - c0[1]) / 180); })();
    const rel = v3.mul(v3.sub(gh, model0), 1 / sf0); const hh = hit(eye, ray)!; const newOrigin = v3.sub(hh, v3.mul(rel, sf0)); const delta = v3.sub(newOrigin, model0); const raw = dotp([1, 0, 0], delta); const snapped = snap(raw);
    const rawPos: V3 = [startX + raw, 0.5, 2], snapPos: V3 = [startX + snapped, 0.5, 2];
    // ruler ticks on the floor at the snap step
    for (let x = -5; x <= 5; x += STEP) { const p = gp([x, 0, 2]); dot(ctx, p[0], p[1], 1.8, "rgba(255,255,255,0.45)"); }
    drawTris(g, cam, boxTris([rawPos[0] - 0.5, 0, rawPos[2] - 0.5], [rawPos[0] + 0.5, 1, rawPos[2] + 0.5], hex("#ffc857"), "rgba(255,200,87,0.6)", 0.18), { ambient: 0.6 });
    drawTris(g, cam, boxTris([snapPos[0] - 0.5, 0, snapPos[2] - 0.5], [snapPos[0] + 0.5, 1, snapPos[2] + 0.5], hex("#c9d6e6"), "rgba(255,255,255,0.35)"), { ambient: 0.6 });
    gizmo(snapPos, "near"); dot(ctx, mp[0], mp[1], 5, "#fff", 10); ctx.strokeStyle = "rgba(255,255,255,0.6)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(mp[0], mp[1], 9, 0, 6.3); ctx.stroke();
    tag(g, "mouse ray hits the drag plane, offset removed, projected on x, then snapped", 320, 24, { size: 9.5, align: "center", maxW: 440 });
    tag(g, "raw " + raw.toFixed(2) + "   snapped " + snapped.toFixed(2) + "   (step " + STEP + ", tension " + TENS + ")", 320, 336, { size: 10, align: "center", maxW: 360 }); tag(g, "far cube: same arrow size on screen", fg.c[0] + 20, fg.c[1] - 40, { size: 8.5, align: "center", maxW: 190 }); tag(g, "ghost = raw drag", 120, 300, { size: 8.5, align: "center", maxW: 110 }); } });
