/*---
id: shader.toon-cel-shading
title: Toon cel shading
summary: A spinning knot shaded in flat bands with a dark ink outline.
techniques: [toon-shading, cel-shading, outlines, sdf-raymarching]
related: [rendering.toon-shading-outlines]
animated: true
licence: MIT
credit:
  author: Ordicta
  source: original
note: |
  A torus knot is described as a signed distance field and found by sphere tracing. Instead of a smooth falloff, the light amount is split into a few flat steps, which gives the banded look of hand-painted animation cels. The specular highlight is also thresholded into a hard white spot, and a rim band lights the edge facing away from the camera. The outline comes from sampling the distance field a little to each side of the hit: where the surface turns away quickly, the pixel is darkened to ink.
---*/
float knotSdf(float3 p, float t) {
    p.xz = rot(p.xz, t * 0.4); p.xy = rot(p.xy, 0.5);
    float2 q = float2(length(p.xz) - 1.0, p.y);
    float a = atan2(p.z, p.x);
    q = rot(q, a * 1.5);
    q = abs(q) - 0.18;
    return (length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.12) * 0.6;
}
float4 shade(float2 fragCoord, float2 res, float time) {
    float2 uv = (2.0 * fragCoord - res) / res.y;
    float3 ro = float3(0.0, 1.3, 3.2); float3 rd = lookDir(ro, float3(0.0, 0.0, 0.0), camRay(uv, 1.9));
    float3 bg = lerp(float3(0.98, 0.93, 0.82), float3(0.85, 0.78, 0.92), uv.y * 0.5 + 0.5);
    float d = 0.0; float hit = 0.0;
    for (int i = 0; i < 100; i++) { float h = knotSdf(ro + rd * d, time); if (h < 0.001) { hit = 1.0; break; } d += h; if (d > 12.0) break; }
    if (hit < 0.5) return float4(bg, 1.0);
    float3 p = ro + rd * d; float2 e = float2(0.002, 0.0);
    float3 n = normalize(float3(knotSdf(p + e.xyy, time) - knotSdf(p - e.xyy, time), knotSdf(p + e.yxy, time) - knotSdf(p - e.yxy, time), knotSdf(p + e.yyx, time) - knotSdf(p - e.yyx, time)));
    float3 l = normalize(float3(-0.5, 0.8, 0.6));
    float ndl = dot(n, l) * 0.5 + 0.5;
    float band = ndl < 0.35 ? 0.35 : (ndl < 0.6 ? 0.65 : (ndl < 0.82 ? 0.88 : 1.0));
    float3 base = float3(0.95, 0.45, 0.2);
    float3 col = base * band;
    float spec = pow(saturate(dot(reflect(-l, n), -rd)), 40.0);
    col = lerp(col, float3(1.0, 0.97, 0.9), step(0.5, spec));
    float rim = (1.0 - saturate(dot(n, -rd))) * step(0.5, ndl);
    col = lerp(col, float3(1.0, 0.85, 0.6), step(0.7, rim) * 0.6);
    float edge = 0.0; float k = 0.012;
    for (int i = 0; i < 4; i++) { float a = float(i) * PI * 0.5; float3 o = float3(cos(a), sin(a), 0.0) * k; edge += knotSdf(p + o, time); }
    float ink = smoothstep(0.004, 0.012, edge - 4.0 * knotSdf(p, time));
    col = lerp(col, float3(0.08, 0.05, 0.1), saturate(ink * 3.0) * step(0.35, dot(n, -rd)) * 0.0 + saturate(ink));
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
