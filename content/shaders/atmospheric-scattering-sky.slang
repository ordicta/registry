/*---
id: shader.atmospheric-scattering-sky
title: Atmospheric scattering sky
summary: A sun moves from noon to dusk, turning the sky blue, orange and red.
techniques: [atmospheric-scattering, rayleigh-scattering, mie-scattering]
related: [atmosphere.precomputed-scattering, atmosphere.preetham-analytic-sky, atmosphere.sky-atmosphere-luts]
animated: true
licence: MIT
credit:
  author: Ordicta
  source: original
note: |
  The sky is blue because air molecules scatter short blue wavelengths much more than red ones, and sunsets are red because sunlight travelling a long way through the atmosphere loses its blue light on the way. This preview marches a view ray through a thin shell of atmosphere around a planet and, at each step, marches a second ray towards the sun to see how much light reaches that point. Rayleigh scattering uses the one-over-wavelength-to-the-fourth rule; Mie scattering from haze adds a bright halo around the sun. The sun slowly rises and sets.
---*/
static const float ATM_R = 6471e3;
static const float PL_R = 6371e3;
float2 raySphere2(float3 ro, float3 rd, float r) {
    float b = dot(ro, rd); float c = dot(ro, ro) - r * r; float h = b * b - c;
    if (h < 0.0) return float2(1e9, -1e9);
    h = sqrt(h); return float2(-b - h, -b + h);
}
float3 atmosphere(float3 ro, float3 rd, float3 sun) {
    float2 at = raySphere2(ro, rd, ATM_R);
    if (at.y < 0.0) return float3(0.0, 0.0, 0.0);
    float2 pl = raySphere2(ro, rd, PL_R);
    float tEnd = at.y; if (pl.x > 0.0) tEnd = min(tEnd, pl.x);
    float tStart = max(at.x, 0.0);
    const int N = 16; const int M = 8;
    float ds = (tEnd - tStart) / float(N);
    float3 br = float3(5.8e-6, 13.5e-6, 33.1e-6); float bm = 21e-6;
    float mu = dot(rd, sun);
    float pr = 3.0 / (16.0 * PI) * (1.0 + mu * mu);
    float g = 0.76; float pm = 3.0 / (8.0 * PI) * ((1.0 - g * g) * (1.0 + mu * mu)) / ((2.0 + g * g) * pow(1.0 + g * g - 2.0 * g * mu, 1.5));
    float3 sumR = float3(0.0, 0.0, 0.0); float3 sumM = float3(0.0, 0.0, 0.0);
    float odR = 0.0, odM = 0.0;
    for (int i = 0; i < N; i++) {
        float3 p = ro + rd * (tStart + (float(i) + 0.5) * ds);
        float h = length(p) - PL_R;
        float hr = exp(-h / 8e3) * ds; float hm = exp(-h / 1.2e3) * ds;
        odR += hr; odM += hm;
        float2 sp = raySphere2(p, sun, ATM_R); float ssl = sp.y / float(M);
        float odRl = 0.0, odMl = 0.0; bool blocked = false;
        for (int j = 0; j < M; j++) {
            float3 q = p + sun * (float(j) + 0.5) * ssl; float hq = length(q) - PL_R;
            if (hq < 0.0) { blocked = true; break; }
            odRl += exp(-hq / 8e3) * ssl; odMl += exp(-hq / 1.2e3) * ssl;
        }
        if (blocked) continue;
        float3 tau = br * (odR + odRl) + bm * 1.1 * (odM + odMl);
        float3 att = exp(-tau);
        sumR += hr * att; sumM += hm * att;
    }
    return 22.0 * (sumR * br * pr + sumM * bm * pm);
}
float4 shade(float2 fragCoord, float2 res, float time) {
    float2 uv = (2.0 * fragCoord - res) / res.y;
    float3 rd = normalize(float3(uv.x, uv.y + 0.32, 1.3));
    float el = 0.55 * sin(time * 0.12) + 0.25;
    float3 sun = normalize(float3(0.35, el, 1.0));
    float3 ro = float3(0.0, PL_R + 2.0, 0.0);
    float3 col;
    if (rd.y < 0.0) {
        float3 g = float3(0.08, 0.09, 0.07) * (1.0 + saturate(sun.y) * 2.0);
        float3 hor = atmosphere(ro, normalize(float3(rd.x, 0.001, rd.z)), sun);
        col = lerp(hor * 0.5, g, saturate(-rd.y * 6.0));
    } else col = atmosphere(ro, rd, sun);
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
