/*---
id: shader.volumetric-fog-shafts
title: Volumetric fog and light shafts
summary: Fog fills a hall and light through tall windows forms visible shafts.
techniques: [volumetric-fog, light-shafts, raymarching, shadow-volumes]
related: [rendering.froxel-volumetric-fog, rendering.exponential-height-fog, rendering.screen-space-god-rays]
animated: true
licence: MIT
credit:
  author: Ordicta
  source: original
note: |
  Fog becomes visible when light scattered by tiny droplets reaches the eye, and shafts appear where light passes through gaps but not through solid walls. This preview raymarches the studio scene, then continues along the view ray in steps through the fog in front of the hit. At each step it checks whether the point can see the light through the windows, using a simple window pattern, and adds the scattered light, reduced by how much fog the view ray has already crossed. The fog density grows towards the floor.
---*/
float hallSdf(float3 p, float t, out float id) {
    float d = p.y; id = 0.0;
    float3 q = p; q.x = modf1(q.x + 1.5, 3.0) - 1.5;
    float pil = sdBox3(q - float3(0.0, 1.5, -1.5), float3(0.25, 1.5, 0.25));
    if (pil < d) { d = pil; id = 1.0; }
    float wall = p.z + 3.0; if (wall < d) { d = wall; id = 2.0; }
    float3 s = p - float3(0.8, 0.45, 1.2); float sp = length(s) - 0.45; if (sp < d) { d = sp; id = 3.0; }
    return d;
}
float windowLight(float3 p, float3 l) {
    float tw = (-3.0 - p.z) / min(l.z, -0.01);
    float3 w = p + l * tw;
    float wx = modf1(w.x + 0.75, 1.5);
    float open = step(wx, 0.8) * step(0.8, w.y) * step(w.y, 2.6);
    return open;
}
float4 shade(float2 fragCoord, float2 res, float time) {
    float2 uv = (2.0 * fragCoord - res) / res.y;
    float3 ro = float3(sin(time * 0.15) * 0.6, 1.2, 5.5); float3 rd = lookDir(ro, float3(0.0, 1.1, 0.0), camRay(uv, 1.6));
    float d = 0.0; float hit = 0.0; float id = -1.0;
    for (int i = 0; i < 90; i++) { float h = hallSdf(ro + rd * d, time, id); if (h < 0.001) { hit = 1.0; break; } d += h; if (d > 20.0) break; }
    float3 l = normalize(float3(-0.35, 0.25, -1.0));
    float3 col = float3(0.02, 0.02, 0.03);
    if (hit > 0.5) {
        float3 p = ro + rd * d; float2 e = float2(0.002, 0.0); float dummy;
        float3 n = normalize(float3(hallSdf(p + e.xyy, time, dummy) - hallSdf(p - e.xyy, time, dummy), hallSdf(p + e.yxy, time, dummy) - hallSdf(p - e.yxy, time, dummy), hallSdf(p + e.yyx, time, dummy) - hallSdf(p - e.yyx, time, dummy)));
        float3 alb = id < 0.5 ? lerp(float3(0.3, 0.28, 0.26), float3(0.4, 0.38, 0.35), modf1(floor(p.x) + floor(p.z), 2.0)) : (id < 1.5 ? float3(0.55, 0.5, 0.45) : (id < 2.5 ? float3(0.35, 0.33, 0.32) : float3(0.6, 0.3, 0.2)));
        float lit = windowLight(p + n * 0.01, l) * saturate(dot(n, l) * 0.5 + 0.5);
        if (id > 1.5 && id < 2.5) { float wx = modf1(p.x + 0.75, 1.5); lit = (wx < 0.8 && p.y > 0.8 && p.y < 2.6) ? 6.0 : 0.1; }
        col = alb * (0.08 + 0.9 * lit);
    } else d = 20.0;
    float3 fog = float3(0.0, 0.0, 0.0); float trans = 1.0;
    const int N = 40;
    float ds = d / float(N); float jit = hash21(fragCoord);
    for (int i = 0; i < N; i++) {
        float3 p = ro + rd * ((float(i) + jit) * ds);
        float dens = 0.35 * exp(-max(p.y, 0.0) * 0.5) * (0.8 + 0.4 * fbm3(p * 0.8 + time * 0.05));
        float li = windowLight(p, l);
        float3 insc = float3(1.0, 0.85, 0.6) * li * 1.4 + float3(0.08, 0.1, 0.14);
        float a = 1.0 - exp(-dens * ds);
        fog += trans * a * insc; trans *= 1.0 - a;
    }
    col = col * trans + fog;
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
