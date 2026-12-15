/*---
id: shader.halftone-comic
title: Halftone comic shading
summary: A 3D scene printed as coloured dots of different sizes, like comic book art.
techniques: [halftone, npr, stylised, dithering]
related: [rendering.toon-shading-outlines]
animated: true
licence: MIT
credit:
  author: Ordicta
  source: original
note: |
  Halftone printing reproduces shades of grey with dots of different sizes: dark areas have big dots that merge, light areas have small dots. Comics and stylised games use the same idea for shading. This preview renders the studio scene with banded toon lighting, rotates the screen into three dot grids at different angles for the colour channels, as in colour printing, and draws a dot in each grid cell whose radius grows as the channel gets darker. A dark outline from depth edges finishes the comic look.
---*/
float dotGrid(float2 frag, float angle, float scale, float value) {
    float2 p = rot(frag, angle) / scale;
    float2 f = frac(p) - 0.5;
    float r = sqrt(saturate(1.0 - value)) * 0.72;
    return smoothstep(r + 0.06, r - 0.06, length(f));
}
float4 shade(float2 fragCoord, float2 res, float time) {
    float d; float3 c = studioPixel(fragCoord, res, time, d);
    float2 uv = (2.0 * fragCoord - res) / res.y;
    float3 ro = float3(0.0, 2.0, 5.2); float3 rd = lookDir(ro, float3(0.1, 0.5, 0.0), camRay(uv, 1.8));
    Hit h = studioHit(ro, rd, time);
    float3 base = h.id < 0.0 ? float3(0.75, 0.85, 1.0) : studioAlbedo(h.p, h.id);
    float lum = dot(c, float3(0.3, 0.59, 0.11));
    float band = lum < 0.25 ? 0.2 : (lum < 0.5 ? 0.5 : (lum < 0.8 ? 0.78 : 1.0));
    float scale = res.y / 42.0;
    float3 dots;
    dots.r = dotGrid(fragCoord, 0.26, scale, band * (0.6 + 0.4 * base.r));
    dots.g = dotGrid(fragCoord, 1.31, scale, band * (0.6 + 0.4 * base.g));
    dots.b = dotGrid(fragCoord, 0.79, scale, band * (0.6 + 0.4 * base.b));
    float3 paper = float3(0.98, 0.96, 0.9);
    float3 ink = lerp(float3(1.0, 1.0, 1.0), base * 0.8, 0.85);
    float3 col = paper * (1.0 - dots * 0.9) + ink * dots * 0.0;
    col = lerp(paper, base * 0.55, max(dots.r, max(dots.g, dots.b)));
    float d1, d2, d3, d4;
    studioPixel(fragCoord + float2(1.5, 0.0), res, time, d1); studioPixel(fragCoord - float2(1.5, 0.0), res, time, d2);
    studioPixel(fragCoord + float2(0.0, 1.5), res, time, d3); studioPixel(fragCoord - float2(0.0, 1.5), res, time, d4);
    float edge = (abs(d1 - d2) + abs(d3 - d4)) / max(min(d, 30.0), 0.1);
    col = lerp(col, float3(0.05, 0.04, 0.08), smoothstep(0.04, 0.1, edge));
    return float4(col, 1.0);
}

// ---- shared scene helpers appended below (registry shader library) ----
float3x3 lookAt(float3 ro, float3 ta) { float3 f = normalize(ta - ro); float3 r = normalize(cross(float3(0.0, 1.0, 0.0), f)); float3 u = cross(f, r); return float3x3(r, u, f); }
float3 lookDir(float3 ro, float3 ta, float3 c) { float3 f = normalize(ta - ro); float3 r = normalize(cross(float3(0.0, 1.0, 0.0), f)); float3 u = cross(f, r); return normalize(r * c.x + u * c.y + f * c.z); }
float3 camRay(float2 uv, float fov) { return normalize(float3(uv, fov)); }

float hash31(float3 p) { p = frac(p * 0.3183099 + 0.1); p *= 17.0; return frac(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float vnoise3(float3 p) {
    float3 i = floor(p), f = frac(p); float3 u = f * f * (3.0 - 2.0 * f);
    float a = lerp(lerp(hash31(i), hash31(i + float3(1, 0, 0)), u.x), lerp(hash31(i + float3(0, 1, 0)), hash31(i + float3(1, 1, 0)), u.x), u.y);
    float b = lerp(lerp(hash31(i + float3(0, 0, 1)), hash31(i + float3(1, 0, 1)), u.x), lerp(hash31(i + float3(0, 1, 1)), hash31(i + float3(1, 1, 1)), u.x), u.y);
    return lerp(a, b, u.z);
}
float fbm3(float3 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * vnoise3(p); p = p * 2.03 + 11.7; a *= 0.5; } return s; }

// A small studio scene: floor at y = 0, a sphere, a box and a torus, all turning slowly.
float sdBox3(float3 p, float3 b) { float3 q = abs(p) - b; return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0); }
float sdTorus3(float3 p, float2 t) { float2 q = float2(length(p.xz) - t.x, p.y); return length(q) - t.y; }
float sceneId(float3 p, float t, out float id) {
    float d = p.y; id = 0.0;
    float3 q = p - float3(-1.1, 0.7, 0.2); float s = length(q) - 0.7; if (s < d) { d = s; id = 1.0; }
    float3 b = p - float3(0.35, 0.55, -0.9); b.xz = rot(b.xz, t * 0.4); float bx = sdBox3(b, float3(0.5, 0.55, 0.5)) - 0.04; if (bx < d) { d = bx; id = 2.0; }
    float3 o = p - float3(1.35, 0.32, 0.55); o.xy = rot(o.xy, 0.9 + 0.3 * sin(t * 0.5)); float tr = sdTorus3(o, float2(0.45, 0.18)); if (tr < d) { d = tr; id = 3.0; }
    return d;
}
float sceneSdf(float3 p, float t) { float id; return sceneId(p, t, id); }
float3 sceneNormal(float3 p, float t) {
    float2 e = float2(0.0015, 0.0);
    return normalize(float3(sceneSdf(p + e.xyy, t) - sceneSdf(p - e.xyy, t), sceneSdf(p + e.yxy, t) - sceneSdf(p - e.yxy, t), sceneSdf(p + e.yyx, t) - sceneSdf(p - e.yyx, t)));
}
// Marches the studio scene. Returns the distance, or -1 on a miss.
float sceneTrace(float3 ro, float3 rd, float t) {
    float d = 0.0;
    for (int i = 0; i < 96; i++) { float h = sceneSdf(ro + rd * d, t); if (h < 0.0008 * d + 0.0004) return d; d += h; if (d > 30.0) break; }
    return -1.0;
}
float sceneShadow(float3 p, float3 l, float t, float k) {
    float res = 1.0, h = 0.02;
    for (int i = 0; i < 40; i++) { float d = sceneSdf(p + l * h, t); res = min(res, k * d / h); h += clamp(d, 0.01, 0.25); if (res < 0.002 || h > 8.0) break; }
    return saturate(res);
}
float3 studioSky(float3 rd) {
    float3 c = lerp(float3(0.55, 0.62, 0.72), float3(0.16, 0.26, 0.48), saturate(rd.y * 1.4));
    if (rd.y < 0.0) c = float3(0.30, 0.29, 0.28);
    return c;
}
float3 floorCheck(float3 p) { float c = modf1(floor(p.x) + floor(p.z), 2.0); return lerp(float3(0.62, 0.60, 0.56), float3(0.30, 0.30, 0.32), c); }
float3 sceneAlbedo(float3 p, float id) {
    if (id < 0.5) return floorCheck(p);
    if (id < 1.5) return float3(0.85, 0.25, 0.18);
    if (id < 2.5) return float3(0.90, 0.72, 0.25);
    return float3(0.20, 0.55, 0.75);
}

// GGX microfacet terms.
float ggxD(float nh, float a) { float a2 = a * a; float d = nh * nh * (a2 - 1.0) + 1.0; return a2 / max(PI * d * d, 1e-6); }
float smithG1(float nx, float a) { float a2 = a * a; return 2.0 * nx / max(nx + sqrt(a2 + (1.0 - a2) * nx * nx), 1e-6); }
float3 fresnelSchlick(float vh, float3 f0) { return f0 + (1.0 - f0) * pow(saturate(1.0 - vh), 5.0); }
float3 pbrLight(float3 n, float3 v, float3 l, float3 albedo, float rough, float metal) {
    float3 h = normalize(v + l); float nl = saturate(dot(n, l)), nv = max(dot(n, v), 1e-3);
    float nh = saturate(dot(n, h)), vh = saturate(dot(v, h)); float a = max(rough * rough, 0.002);
    float3 f0 = lerp(float3(0.04, 0.04, 0.04), albedo, metal);
    float3 F = fresnelSchlick(vh, f0); float D = ggxD(nh, a); float G = smithG1(nl, a) * smithG1(nv, a);
    float3 spec = F * D * G / max(4.0 * nl * nv, 1e-4);
    float3 kd = (1.0 - F) * (1.0 - metal);
    return (kd * albedo / PI + spec) * nl;
}

// Analytic studio image: ray-sphere and ray-plane hits, so any pixel can be shaded on its own (used by post effects).
struct Hit { float t; float3 p; float3 n; float id; };
float sphHit(float3 ro, float3 rd, float3 c, float r) { float3 oc = ro - c; float b = dot(oc, rd); float h = b * b - dot(oc, oc) + r * r; if (h < 0.0) return -1.0; return -b - sqrt(h); }
Hit studioHit(float3 ro, float3 rd, float t) {
    Hit h; h.t = 1e9; h.id = -1.0; h.p = float3(0.0, 0.0, 0.0); h.n = float3(0.0, 1.0, 0.0);
    if (rd.y < -1e-4) { float tp = -ro.y / rd.y; if (tp > 0.0 && tp < h.t) { h.t = tp; h.id = 0.0; h.n = float3(0.0, 1.0, 0.0); } }
    float3 c1 = float3(-1.1, 0.7, 0.2); float s1 = sphHit(ro, rd, c1, 0.7);
    if (s1 > 0.0 && s1 < h.t) { h.t = s1; h.id = 1.0; h.p = ro + rd * s1; h.n = (h.p - c1) / 0.7; }
    float3 c2 = float3(0.6 + 0.3 * sin(t * 0.6), 0.55, -0.8); float s2 = sphHit(ro, rd, c2, 0.55);
    if (s2 > 0.0 && s2 < h.t) { h.t = s2; h.id = 2.0; h.p = ro + rd * s2; h.n = (h.p - c2) / 0.55; }
    float3 c3 = float3(1.5, 0.4, 0.8); float s3 = sphHit(ro, rd, c3, 0.4);
    if (s3 > 0.0 && s3 < h.t) { h.t = s3; h.id = 3.0; h.p = ro + rd * s3; h.n = (h.p - c3) / 0.4; }
    if (h.id == 0.0) h.p = ro + rd * h.t;
    return h;
}
float sphShadow(float3 p, float3 l, float t) {
    float3 o = p + l * 0.01; float sh = 1.0;
    float3 c1 = float3(-1.1, 0.7, 0.2); if (sphHit(o, l, c1, 0.7) > 0.0) sh = 0.0;
    float3 c2 = float3(0.6 + 0.3 * sin(t * 0.6), 0.55, -0.8); if (sphHit(o, l, c2, 0.55) > 0.0) sh = 0.0;
    float3 c3 = float3(1.5, 0.4, 0.8); if (sphHit(o, l, c3, 0.4) > 0.0) sh = 0.0;
    return sh;
}
float3 studioAlbedo(float3 p, float id) {
    if (id < 0.5) return floorCheck(p);
    if (id < 1.5) return float3(0.85, 0.22, 0.16);
    if (id < 2.5) return float3(0.92, 0.75, 0.22);
    return float3(0.18, 0.55, 0.78);
}
float3 studioColour(float3 ro, float3 rd, float t, out float depth) {
    Hit h = studioHit(ro, rd, t); depth = h.t;
    if (h.id < 0.0) { depth = 1e9; return studioSky(rd) * 1.2; }
    float3 l = normalize(float3(0.5, 0.85, 0.35));
    float sh = sphShadow(h.p + h.n * 0.002, l, t);
    float3 alb = studioAlbedo(h.p, h.id);
    float3 col = alb * (0.18 + 0.82 * saturate(dot(h.n, l)) * sh);
    float3 hv = normalize(l - rd); col += pow(saturate(dot(h.n, hv)), 48.0) * sh * 0.5;
    if (h.id > 2.5) { float3 rr = reflect(rd, h.n); Hit h2 = studioHit(h.p + h.n * 0.002, rr, t); float3 rc = h2.id < 0.0 ? studioSky(rr) : studioAlbedo(h2.p, h2.id) * (0.2 + 0.8 * saturate(dot(h2.n, l))); col = lerp(col, rc, 0.55); }
    return col;
}
float3 studioPixel(float2 frag, float2 res, float t, out float depth) {
    float2 uv = (2.0 * frag - res) / res.y;
    float3 ro = float3(0.0, 2.0, 5.2); float3x3 m = lookAt(ro, float3(0.1, 0.5, 0.0));
    return studioColour(ro, mul(m, camRay(uv, 1.8)), t, depth);
}
