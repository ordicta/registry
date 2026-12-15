/*---
id: shader.gpu-frustum-culling
title: GPU frustum culling
summary: A top-down view where objects outside the camera's view are marked and skipped.
techniques: [frustum-culling, compute, gpu-driven-rendering]
related: [rendering.frustum-culling, rendering.two-pass-occlusion-culling, rendering.gpu-driven-indirect-draws]
animated: true
licence: MIT
credit:
  author: Ordicta
  source: original
note: |
  Before drawing, a renderer can test every object against the camera's view volume, the frustum, and skip those outside it. On the GPU this test runs in a compute shader, one thread per object, and a prefix sum then packs the visible objects into a compact list for indirect drawing. This preview shows a top-down view: the camera is at the bottom, its frustum opens upwards and slowly turns, and scattered objects are tested against the four side planes. Objects inside are drawn bright green, objects outside are dim grey, and objects near the edge that partly overlap are yellow.
---*/
float4 shade(float2 fragCoord, float2 res, float time) {
    float2 p = (2.0 * fragCoord - res) / res.y;
    float3 col = float3(0.05, 0.06, 0.09);
    float2 cam = float2(0.0, -0.85);
    float ang = 1.5708 + 0.5 * sin(time * 0.3);
    float2 fwd = float2(cos(ang), sin(ang));
    float2 side = float2(-fwd.y, fwd.x);
    float halfFov = 0.5;
    float2 rel = p - cam;
    float along = dot(rel, fwd); float across = dot(rel, side);
    bool inside = along > 0.1 && along < 1.9 && abs(across) < along * tan(halfFov);
    if (inside) col = float3(0.09, 0.12, 0.16);
    float2 lp = normalize(float2(-tan(halfFov), 1.0)); float2 rp = normalize(float2(tan(halfFov), 1.0));
    float2 g = abs(frac(p * 6.0) - 0.5);
    col += 0.025 * smoothstep(0.04, 0.0, min(g.x, g.y));
    float dl = abs(across + along * tan(halfFov)) * cos(halfFov);
    float dr = abs(across - along * tan(halfFov)) * cos(halfFov);
    if (along > 0.0 && (dl < 0.006 || dr < 0.006)) col = float3(0.9, 0.9, 0.95);
    if (along > 0.1 && abs(along - 0.1) < 0.006 && abs(across) < 0.1 * tan(halfFov)) col = float3(0.9, 0.9, 0.95);
    if (along > 0.0 && abs(along - 1.9) < 0.006 && abs(across) < 1.9 * tan(halfFov)) col = float3(0.9, 0.9, 0.95);
    float2 cell = floor(p * 7.0); float2 f = frac(p * 7.0) - 0.5;
    float2 jit = (hash22(cell) - 0.5) * 0.5;
    float2 oc = (cell + 0.5 + jit) / 7.0;
    float radius = 0.035 + 0.02 * hash21(cell + 3.0);
    float2 orel = oc - cam;
    float oa = dot(orel, fwd), ox = dot(orel, side);
    float sdl = -(ox + oa * tan(halfFov)) * cos(halfFov);
    float sdr = (ox - oa * tan(halfFov)) * cos(halfFov);
    float snear = 0.1 - oa; float sfar = oa - 1.9;
    float worst = max(max(sdl, sdr), max(snear, sfar));
    float3 oc3 = worst < -radius ? float3(0.3, 0.9, 0.4) : (worst < radius ? float3(0.95, 0.8, 0.25) : float3(0.28, 0.28, 0.32));
    float dist = length(p - oc);
    if (length(oc - cam) > 0.08) col = lerp(col, oc3, smoothstep(radius, radius - 0.006, dist));
    if (length(p - cam) < 0.045) col = float3(0.95, 0.4, 0.3);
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
