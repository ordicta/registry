import { define, backdrop, tag, vignette, pixels, camera, camRay, pal, type V3, type RGB } from "../../../packages/visuals/src/kit.ts";
// Every pixel casts a ray and runs Moller-Trumbore (glm intersectRayTriangle: p = d x e2, det = e1.p, u then v tested
// before the one division) against all 80 triangles of a subdivided icosahedron, keeping the nearest t > 0. The hit's
// barycentric (u, v, 1 - u - v) colours the surface, so each triangle shows its own corner-to-corner blend, and a
// simple light gives the shape. A ground plane made of two triangles catches the same rays.
interface S { tris: [V3, V3, V3][] }
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V3): V3 => { const l = Math.hypot(...a); return [a[0] / l, a[1] / l, a[2] / l]; };
function mt(o: V3, d: V3, v0: V3, v1: V3, v2: V3): [number, number, number] | null { const e1 = sub(v1, v0), e2 = sub(v2, v0), p = cross(d, e2), det = dot(e1, p); if (Math.abs(det) < 1e-12) return null; const s = sub(o, v0), u = dot(s, p); if (det > 0 ? u < 0 || u > det : u > 0 || u < det) return null; const q = cross(s, e1), v = dot(d, q); if (det > 0 ? v < 0 || u + v > det : v > 0 || u + v < det) return null; const inv = 1 / det; return [dot(e2, q) * inv, u * inv, v * inv]; }
export default define<S>({ domain: "geometry", seed: 3, params: { triangles: 82, subdivisions: 1 }, illustrative: true, animated: false,
  alt: "A faceted ball made of 80 triangles resting above a dark ground, ray traced one ray per pixel with the Möller–Trumbore test. Every triangle is coloured by the barycentric coordinates of the hit point, so each facet blends from red at one corner through green to blue at the others, and the facets are lit from the upper left. The ground beneath is two large triangles showing the same corner blend.",
  setup: () => { const t = (1 + Math.sqrt(5)) / 2; const V: V3[] = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map((v) => norm(v as V3));
    const F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
    const tris: [V3, V3, V3][] = []; const mid = (a: V3, b: V3) => norm([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
    for (const [a, b, c] of F) { const A = V[a], B = V[b], Cc = V[c], ab = mid(A, B), bc = mid(B, Cc), ca = mid(Cc, A); tris.push([A, ab, ca], [ab, B, bc], [ca, bc, Cc], [ab, bc, ca]); }
    const y = -1.15; tris.push([[-6, y, -6], [6, y, -6], [-6, y, 6]], [[6, y, -6], [6, y, 6], [-6, y, 6]]); return { tris }; },
  draw(g, s) { backdrop(g, "geometry", false); const cam = camera([2.2, 1.5, 3.2], [0, -0.1, 0], 42); const L = norm([-0.6, 0.8, 0.4]); const p = pal("geometry");
    pixels(g, 0, 0, 640, 360, (u, v, out) => { const o = cam.eye, d = camRay(cam, u * 640, v * 360); let best = 1e9, bu = 0, bv = 0, bi = -1; for (let i = 0; i < s.tris.length; i++) { const [a, b, c] = s.tris[i]; const r = mt(o, d, a, b, c); if (r && r[0] > 1e-4 && r[0] < best) { best = r[0]; bu = r[1]; bv = r[2]; bi = i; } }
      if (bi < 0) { out[0] = -1; return; } const [a, b, c] = s.tris[bi]; let n = norm(cross(sub(b, a), sub(c, a))); if (dot(n, d) > 0) n = [-n[0], -n[1], -n[2]]; const lam = Math.max(0, dot(n, L)) * 0.75 + 0.25; const ground = bi >= s.tris.length - 2; const k = ground ? 0.35 : 1; const w = 1 - bu - bv;
      const col: RGB = [w * 0.95 + 0.05, bu * 0.9 + 0.08, bv * 0.95 + 0.1]; out[0] = col[0] * lam * k; out[1] = col[1] * lam * k; out[2] = col[2] * lam * k; }, 0.6);
    vignette(g, 0.3); tag(g, "One Möller–Trumbore ray per pixel against 82 triangles, coloured by barycentric (u, v)", 16, 24, { maxW: 600, color: p.glow }); tag(g, "red = 1 - u - v, green = u, blue = v at the hit point", 320, 340, { align: "center", size: 10, maxW: 560 }); } });
