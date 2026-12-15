/*---
id: shader.thin-film-iridescence
title: Thin-film iridescence
summary: Soap bubble colours shifting across a bubble as its film thickness changes.
techniques: [iridescence, thin-film-interference, fresnel]
related: [rendering.pbr-brdf]
animated: true
licence: MIT
credit:
  author: Ordicta
  source: original
note: |
  When light reflects from the front and back of a very thin transparent layer, the two reflections interfere. Some wavelengths add up and others cancel, depending on the film thickness and the viewing angle, which produces the shifting colours of soap bubbles, oil films and beetle shells. This preview traces a ray to a sphere, computes the path difference inside a thin film, and evaluates interference for red, green and blue wavelengths. The thickness varies over the surface with noise and drifts over time, as soap films drain and swirl.
---*/
float4 shade(float2 fragCoord, float2 res, float time) {
    float2 uv = (2.0 * fragCoord - res) / res.y;
    float3 ro = float3(0.0, 0.0, 3.0); float3 rd = normalize(float3(uv, -1.7));
    float3 bg = float3(0.02, 0.02, 0.03) + 0.02 * fbm(uv * 3.0);
    float b = dot(ro, rd); float h = b * b - dot(ro, ro) + 1.3;
    if (h < 0.0) return float4(bg, 1.0);
    float t = -b - sqrt(h); float3 p = ro + rd * t; float3 n = normalize(p);
    float cosT = saturate(dot(n, -rd));
    float thick = 380.0 + 260.0 * fbm3(n * 2.0 + float3(0.0, time * 0.12, time * 0.05)) + 80.0 * sin(n.y * 6.0 - time * 0.4);
    float sinT2 = (1.0 - cosT * cosT) / (1.33 * 1.33);
    float cosIn = sqrt(max(1.0 - sinT2, 0.0));
    float opd = 2.0 * 1.33 * thick * cosIn;
    float3 lambda = float3(650.0, 532.0, 450.0);
    float3 phase = TAU * opd / lambda;
    float3 inter = 0.5 - 0.5 * cos(phase + PI);
    float fres = 0.04 + 0.96 * pow(1.0 - cosT, 3.0);
    float3 env = lerp(float3(0.05, 0.05, 0.08), float3(0.3, 0.35, 0.45), n.y * 0.5 + 0.5);
    float3 col = inter * (0.35 + 1.2 * fres) + env * fres;
    float3 light = normalize(float3(0.5, 0.7, 0.6));
    col += pow(saturate(dot(reflect(-light, n), -rd)), 120.0) * 0.8;
    return float4(gammaOut(tonemap(col)), 1.0);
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
