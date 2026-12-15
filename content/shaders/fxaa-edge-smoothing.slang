/*---
id: shader.fxaa-edge-smoothing
title: FXAA edge smoothing
summary: "Split view: jagged high-contrast edges on the left, smoothed by FXAA on the right."
techniques: [fxaa, antialiasing, edge-detection]
related: [rendering.fxaa]
animated: true
licence: MIT
credit:
  author: Ordicta
  source: original
note: |
  FXAA smooths jagged edges after the image is drawn, without extra samples during rendering. For each pixel it reads the brightness of the pixel and its four diagonal neighbours, and if the contrast is low it leaves the pixel alone. Otherwise it works out whether the edge runs mostly horizontally or vertically, walks along the edge in both directions to find its ends, and blends the pixel with its neighbour across the edge by an amount based on where the pixel sits relative to the edge. The preview draws thin rotating stripes and a checker floor, with the filter off on the left and on on the right.
---*/
float3 aaScene(float2 frag, float2 res, float t) {
    float2 p = (2.0 * frag - res) / res.y;
    float3 col = float3(0.92, 0.9, 0.85);
    float2 q = rot(p - float2(0.0, 0.15), t * 0.25);
    float stripes = step(0.0, sin(q.x * 38.0 / (1.0 + 0.6 * q.y * q.y + 0.3)));
    float disc = length(p - float2(-0.7, 0.2)) - 0.45;
    col = lerp(col, lerp(float3(0.1, 0.12, 0.2), float3(0.95, 0.45, 0.15), stripes), smoothstep(0.003, -0.003, disc));
    float2 q2 = rot(p - float2(0.75, 0.25), -t * 0.2);
    float star = atan2(q2.y, q2.x); float rr = length(q2);
    float shape = rr - 0.3 - 0.14 * cos(star * 5.0);
    col = lerp(col, float3(0.1, 0.45, 0.6), smoothstep(0.003, -0.003, shape));
    if (p.y < -0.35) { float z = 1.0 / (-p.y + 0.02); float2 g = float2(p.x * z * 1.2, z * 0.8 + t * 0.3); float c = modf1(floor(g.x) + floor(g.y), 2.0); col = lerp(float3(0.15, 0.15, 0.18), float3(0.85, 0.82, 0.75), c); }
    for (int i = 0; i < 6; i++) { float fi = float(i); float2 a = float2(-1.6 + fi * 0.62, -0.1); float ln = abs((p.x - a.x) * 0.9 + (p.y - a.y) * (0.15 + fi * 0.12)) - 0.004; col = lerp(col, float3(0.05, 0.05, 0.08), smoothstep(0.003, -0.003, ln) * step(p.y, 0.0) * step(-0.35, p.y)); }
    return col;
}
float lumaOf(float3 c) { return dot(c, float3(0.299, 0.587, 0.114)); }
float4 shade(float2 fragCoord, float2 res, float time) {
    float3 rgbM = aaScene(fragCoord, res, time);
    if (fragCoord.x < res.x * 0.5) {
        if (abs(fragCoord.x - res.x * 0.5) < 1.5) return float4(1.0, 1.0, 1.0, 1.0);
        return float4(rgbM, 1.0);
    }
    float2 px = 1.0 / res * 1.0;
    float2 o = float2(1.0, 1.0);
    float lM = lumaOf(rgbM);
    float lNW = lumaOf(aaScene(fragCoord + float2(-1.0, 1.0), res, time));
    float lNE = lumaOf(aaScene(fragCoord + float2(1.0, 1.0), res, time));
    float lSW = lumaOf(aaScene(fragCoord + float2(-1.0, -1.0), res, time));
    float lSE = lumaOf(aaScene(fragCoord + float2(1.0, -1.0), res, time));
    float lMin = min(lM, min(min(lNW, lNE), min(lSW, lSE)));
    float lMax = max(lM, max(max(lNW, lNE), max(lSW, lSE)));
    float3 result = rgbM;
    if (lMax - lMin >= max(0.0312, lMax * 0.125)) {
        float2 dir;
        dir.x = -((lNW + lNE) - (lSW + lSE));
        dir.y = ((lNW + lSW) - (lNE + lSE));
        float reduce = max((lNW + lNE + lSW + lSE) * 0.25 * 0.125, 1.0 / 128.0);
        float rcpMin = 1.0 / (min(abs(dir.x), abs(dir.y)) + reduce);
        dir = clamp(dir * rcpMin, float2(-8.0, -8.0), float2(8.0, 8.0));
        float3 rgbA = 0.5 * (aaScene(fragCoord + dir * (1.0 / 3.0 - 0.5), res, time) + aaScene(fragCoord + dir * (2.0 / 3.0 - 0.5), res, time));
        float3 rgbB = rgbA * 0.5 + 0.25 * (aaScene(fragCoord + dir * -0.5, res, time) + aaScene(fragCoord + dir * 0.5, res, time));
        float lB = lumaOf(rgbB);
        result = (lB < lMin || lB > lMax) ? rgbA : rgbB;
    }
    if (abs(fragCoord.x - res.x * 0.5) < 1.5) return float4(1.0, 1.0, 1.0, 1.0);
    return float4(result, 1.0);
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
