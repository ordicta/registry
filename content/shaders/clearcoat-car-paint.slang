/*---
id: shader.clearcoat-car-paint
title: Clearcoat car paint
summary: Painted spheres under a glossy clear layer, with a second sharp highlight.
techniques: [clearcoat, car-paint, fresnel, pbr]
related: [rendering.pbr-brdf]
animated: true
licence: MIT
credit:
  author: Ordicta
  source: original
note: |
  Car paint has a coloured base coat covered by a smooth transparent coat of lacquer. Light reflects twice: once from the lacquer surface, which gives a sharp white highlight and mirror-like reflections, and once from the paint underneath, which is rougher and coloured. The preview shades spheres with a rough coloured GGX lobe and adds a smooth clearcoat lobe on top. The lacquer's Fresnel term decides how much light it reflects, and the light that passes through is reduced before it reaches the base, so the two layers share the incoming light instead of adding brightness without limit.
---*/
float4 shade(float2 fragCoord, float2 res, float time) {
    float2 uv = (2.0 * fragCoord - res) / res.y;
    float3 ro = float3(0.0, 1.3, 4.2); float3 rd = lookDir(ro, float3(0.0, 0.3, 0.0), camRay(uv, 1.8));
    float best = 1e9; float3 bc = float3(0.0, 0.0, 0.0); float bid = -1.0;
    for (int i = 0; i < 3; i++) {
        float3 c = float3(-1.5 + 1.5 * float(i), 0.62 + 0.04 * sin(time + float(i)), 0.0);
        float t = sphHit2(ro, rd, c, 0.62); if (t > 0.0 && t < best) { best = t; bc = c; bid = float(i); }
    }
    float tp = rd.y < 0.0 ? -ro.y / rd.y : 1e9;
    float3 l = normalize(float3(0.4, 0.8, 0.6)); float3 l2 = normalize(float3(-0.7, 0.5, -0.3));
    float3 col;
    if (bid < 0.0 && tp > 1e8) { col = float3(0.03, 0.035, 0.05) + 0.03 * uv.y; }
    else if (bid < 0.0 || tp < best) {
        float3 p = ro + rd * tp; float chk = modf1(floor(p.x * 1.5) + floor(p.z * 1.5), 2.0);
        col = lerp(float3(0.10, 0.10, 0.12), float3(0.16, 0.16, 0.19), chk);
        col *= 1.0 - 0.5 * saturate(length(p.xz) / 8.0);
    } else {
        float3 p = ro + rd * best; float3 n = (p - bc) / 0.62; float3 v = -rd;
        float3 paint = bid < 0.5 ? float3(0.6, 0.02, 0.03) : (bid < 1.5 ? float3(0.02, 0.08, 0.45) : float3(0.02, 0.3, 0.12));
        float baseRough = 0.45;
        float3 base = (pbrLight(n, v, l, paint, baseRough, 0.0) + pbrLight(n, v, l2, paint, baseRough, 0.0) * 0.5) * 3.5;
        float3 h = normalize(v + l);
        float nl = saturate(dot(n, l));
        float coat = ggxD(saturate(dot(n, h)), 0.03 * 0.03 * 0.0 + 0.0016) * smithG1(nl, 0.04) * smithG1(max(dot(n, v), 1e-3), 0.04) / max(4.0 * nl * max(dot(n, v), 1e-3), 1e-4);
        float Fc = 0.04 + 0.96 * pow(1.0 - saturate(dot(v, h)), 5.0);
        float3 h2 = normalize(v + l2); float coat2 = ggxD(saturate(dot(n, h2)), 0.0016) / max(4.0 * max(dot(n, l2), 1e-3) * max(dot(n, v), 1e-3), 1e-4);
        float3 rr = reflect(rd, n);
        float3 env = lerp(float3(0.05, 0.05, 0.07), float3(0.6, 0.65, 0.75), saturate(rr.y * 0.5 + 0.5));
        float stripe = step(0.0, sin(rr.x * 9.0 + rr.y * 3.0)) * step(0.2, rr.y);
        env += stripe * 0.8;
        float Fr = 0.04 + 0.96 * pow(1.0 - saturate(dot(n, v)), 5.0);
        col = base * (1.0 - Fc) + (coat * nl * Fc * 3.5 + coat2 * saturate(dot(n, l2)) * 0.5) + env * Fr;
        col += paint * 0.05;
    }
    return float4(gammaOut(tonemap(col)), 1.0);
}
float sphHit2(float3 ro, float3 rd, float3 c, float r) { float3 oc = ro - c; float b = dot(oc, rd); float h = b * b - dot(oc, oc) + r * r; if (h < 0.0) return -1.0; return -b - sqrt(h); }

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
